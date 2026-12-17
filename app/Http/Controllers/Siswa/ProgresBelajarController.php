<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Kuis;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\ProgresMateri;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

class ProgresBelajarController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswaId = $user->siswa?->id;

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with(['mataPelajaran:id,nama_mapel,kode_mapel', 'guru:id,nama_lengkap'])
            ->orderBy('id')
            ->get(['id', 'mata_pelajaran_id', 'guru_id']);

        $teachingIds = $teachings->pluck('id')->all();

        $materials = $teachingIds === []
            ? collect()
            : Materi::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->where(fn (Builder $q): Builder => $q->whereNull('tanggal_publikasi')->orWhere('tanggal_publikasi', '<=', now()))
                ->with(['pengajaran:id,mata_pelajaran_id', 'pengajaran.mataPelajaran:id,nama_mapel'])
                ->get(['id', 'pengajaran_id', 'judul', 'tipe']);

        $completedMaterialRecords = $siswaId === null || $teachingIds === []
            ? collect()
            : ProgresMateri::query()
                ->where('siswa_id', $siswaId)
                ->whereHas('materi', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds))
                ->with(['materi:id,pengajaran_id,judul', 'materi.pengajaran:id,mata_pelajaran_id', 'materi.pengajaran.mataPelajaran:id,nama_mapel'])
                ->orderByDesc('selesai_pada')
                ->get();

        $completedMateriIds = $completedMaterialRecords->pluck('materi_id')->all();

        $tasks = $teachingIds === [] || $siswaId === null
            ? collect()
            : Tugas::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->with([
                    'pengajaran:id,mata_pelajaran_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengumpulanTugas' => fn (HasMany $q): HasMany => $q->where('siswa_id', $siswaId),
                ])
                ->orderBy('batas_pengumpulan')
                ->get(['id', 'pengajaran_id', 'judul', 'batas_pengumpulan']);

        $quizzes = $teachingIds === [] || $siswaId === null
            ? collect()
            : Kuis::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->with([
                    'pengajaran:id,mata_pelajaran_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengerjaanKuis' => fn (HasMany $q): HasMany => $q->where('siswa_id', $siswaId)->whereNotNull('waktu_selesai'),
                ])
                ->get(['id', 'pengajaran_id', 'judul', 'kategori']);

        $totalMateri = $materials->count();
        $doneMateri = $materials->whereIn('id', $completedMateriIds)->count();
        $totalTugas = $tasks->count();
        $doneTugas = $tasks->filter(fn (Tugas $t): bool => $t->pengumpulanTugas->isNotEmpty())->count();
        $totalKuis = $quizzes->count();
        $doneKuis = $quizzes->filter(fn (Kuis $k): bool => $k->pengerjaanKuis->isNotEmpty())->count();

        $totalAll = $totalMateri + $totalTugas + $totalKuis;
        $doneAll = $doneMateri + $doneTugas + $doneKuis;
        $overallPercent = $totalAll > 0 ? (int) round(($doneAll / $totalAll) * 100) : 0;

        $bySubject = $teachings->map(function (Pengajaran $item) use ($materials, $completedMateriIds, $tasks, $quizzes): array {
            $subMateri = $materials->where('pengajaran_id', $item->id);
            $subTugas = $tasks->where('pengajaran_id', $item->id);
            $subKuis = $quizzes->where('pengajaran_id', $item->id);

            $mTotal = $subMateri->count();
            $mDone = $subMateri->whereIn('id', $completedMateriIds)->count();
            $tTotal = $subTugas->count();
            $tDone = $subTugas->filter(fn (Tugas $t): bool => $t->pengumpulanTugas->isNotEmpty())->count();
            $qTotal = $subKuis->count();
            $qDone = $subKuis->filter(fn (Kuis $k): bool => $k->pengerjaanKuis->isNotEmpty())->count();

            $all = $mTotal + $tTotal + $qTotal;
            $done = $mDone + $tDone + $qDone;

            return [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
                'guru' => $item->guru?->nama_lengkap ?? '-',
                'materi_done' => $mDone,
                'materi_total' => $mTotal,
                'tugas_done' => $tDone,
                'tugas_total' => $tTotal,
                'kuis_done' => $qDone,
                'kuis_total' => $qTotal,
                'percent' => $all > 0 ? (int) round(($done / $all) * 100) : 0,
            ];
        })->values()->all();

        $activities = collect();
        foreach ($completedMaterialRecords->take(6) as $pm) {
            $activities->push([
                'id' => "materi-{$pm->id}",
                'jenis' => 'Materi Selesai',
                'judul' => $pm->materi?->judul ?? '-',
                'mapel' => $pm->materi?->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                'waktu_label' => Date::parse($pm->selesai_pada)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                'timestamp' => $pm->selesai_pada?->timestamp ?? 0,
            ]);
        }
        foreach ($tasks as $t) {
            $sub = $t->pengumpulanTugas->first();
            if ($sub !== null) {
                $activities->push([
                    'id' => "tugas-{$sub->id}",
                    'jenis' => 'Tugas Dikumpulkan',
                    'judul' => $t->judul,
                    'mapel' => $t->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'waktu_label' => Date::parse($sub->waktu_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                    'timestamp' => $sub->waktu_pengumpulan?->timestamp ?? 0,
                ]);
            }
        }
        foreach ($quizzes as $k) {
            $attempt = $k->pengerjaanKuis->sortByDesc('waktu_selesai')->first();
            if ($attempt !== null && $attempt->waktu_selesai !== null) {
                $activities->push([
                    'id' => "kuis-{$attempt->id}",
                    'jenis' => ($k->kategori ?? 'kuis') === 'ujian' ? 'Ujian Selesai' : 'Kuis Selesai',
                    'judul' => $k->judul,
                    'mapel' => $k->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'waktu_label' => Date::parse($attempt->waktu_selesai)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                    'timestamp' => $attempt->waktu_selesai?->timestamp ?? 0,
                ]);
            }
        }

        $pendingMaterials = $materials
            ->whereNotIn('id', $completedMateriIds)
            ->take(6)
            ->map(fn (Materi $m): array => [
                'id' => $m->id,
                'pengajaran_id' => $m->pengajaran_id,
                'judul' => $m->judul,
                'mapel' => $m->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
            ])
            ->values()
            ->all();

        $pendingTasks = $tasks
            ->filter(fn (Tugas $t): bool => $t->pengumpulanTugas->isEmpty())
            ->take(6)
            ->map(fn (Tugas $t): array => [
                'id' => $t->id,
                'pengajaran_id' => $t->pengajaran_id,
                'judul' => $t->judul,
                'mapel' => $t->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                'deadline_label' => Date::parse($t->batas_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
            ])
            ->values()
            ->all();

        return Inertia::render('siswa/progres', [
            'summary' => [
                'overall_percent' => $overallPercent,
                'materi_done' => $doneMateri,
                'materi_total' => $totalMateri,
                'tugas_done' => $doneTugas,
                'tugas_total' => $totalTugas,
                'kuis_done' => $doneKuis,
                'kuis_total' => $totalKuis,
            ],
            'bySubject' => $bySubject,
            'activities' => $activities->sortByDesc('timestamp')->take(10)->values()->map(function (array $row): array {
                unset($row['timestamp']);

                return $row;
            })->all(),
            'pendingMaterials' => $pendingMaterials,
            'pendingTasks' => $pendingTasks,
        ]);
    }
}
