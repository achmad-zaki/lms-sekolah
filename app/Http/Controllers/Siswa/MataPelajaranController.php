<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Kuis;
use App\Models\Pengajaran;
use App\Models\ProgresMateri;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MataPelajaranController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswaId = $user->siswa?->id;

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with([
                'kelas:id,nama_kelas',
                'mataPelajaran:id,nama_mapel,kode_mapel,kelompok',
                'guru:id,nama_lengkap',
            ])
            ->withCount([
                'materi as published_materials_count' => fn (Builder $q): Builder => $q
                    ->where('is_dipublikasikan', true)
                    ->where(fn (Builder $dateQuery): Builder => $dateQuery
                        ->whereNull('tanggal_publikasi')
                        ->orWhere('tanggal_publikasi', '<=', now())),
                'tugas as published_tasks_count' => fn (Builder $q): Builder => $q->where('is_dipublikasikan', true),
                'kuis as published_quizzes_count' => fn (Builder $q): Builder => $q->where('is_dipublikasikan', true),
            ])
            ->orderBy('id')
            ->get(['id', 'kelas_id', 'mata_pelajaran_id', 'guru_id', 'kkm']);

        $teachingIds = $teachings->pluck('id')->all();

        $completedMaterialsByTeaching = $siswaId === null || $teachingIds === []
            ? []
            : ProgresMateri::query()
                ->where('siswa_id', $siswaId)
                ->whereHas('materi', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds))
                ->with('materi:id,pengajaran_id')
                ->get(['id', 'materi_id'])
                ->groupBy(fn (ProgresMateri $pm): int => (int) ($pm->materi?->pengajaran_id ?? 0))
                ->map(fn ($items): int => $items->count())
                ->all();

        $submittedTasksByTeaching = $siswaId === null || $teachingIds === []
            ? []
            : Tugas::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->whereHas('pengumpulanTugas', fn (Builder $q): Builder => $q->where('siswa_id', $siswaId))
                ->get(['id', 'pengajaran_id'])
                ->groupBy('pengajaran_id')
                ->map(fn ($items): int => $items->count())
                ->all();

        $completedQuizzesByTeaching = $siswaId === null || $teachingIds === []
            ? []
            : Kuis::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->whereHas('pengerjaanKuis', fn (Builder $q): Builder => $q
                    ->where('siswa_id', $siswaId)
                    ->whereNotNull('waktu_selesai'))
                ->get(['id', 'pengajaran_id'])
                ->groupBy('pengajaran_id')
                ->map(fn ($items): int => $items->count())
                ->all();

        $subjects = $teachings->map(function (Pengajaran $item) use (
            $completedMaterialsByTeaching,
            $submittedTasksByTeaching,
            $completedQuizzesByTeaching,
        ): array {
            $materiTotal = (int) ($item->published_materials_count ?? 0);
            $tugasTotal = (int) ($item->published_tasks_count ?? 0);
            $kuisTotal = (int) ($item->published_quizzes_count ?? 0);

            $materiDone = $completedMaterialsByTeaching[$item->id] ?? 0;
            $tugasDone = $submittedTasksByTeaching[$item->id] ?? 0;
            $kuisDone = $completedQuizzesByTeaching[$item->id] ?? 0;

            $totalAll = $materiTotal + $tugasTotal + $kuisTotal;
            $doneAll = $materiDone + $tugasDone + $kuisDone;
            $progressPercent = $totalAll > 0 ? (int) round(($doneAll / $totalAll) * 100) : 0;

            return [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
                'kode_mapel' => $item->mataPelajaran?->kode_mapel ?? '-',
                'kelas_nama' => $item->kelas?->nama_kelas ?? '-',
                'guru_nama' => $item->guru?->nama_lengkap ?? '-',
                'kkm' => $item->kkm,
                'materi_count' => $materiTotal,
                'tugas_count' => $tugasTotal,
                'kuis_count' => $kuisTotal,
                'completed_materi' => $materiDone,
                'completed_tugas' => $tugasDone,
                'completed_kuis' => $kuisDone,
                'progress_percent' => $progressPercent,
            ];
        })->values()->all();

        return Inertia::render('siswa/mata-pelajaran', [
            'subjects' => $subjects,
        ]);
    }
}
