<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PengumpulanTugas;
use App\Models\ProfilSekolah;
use App\Models\Semester;
use App\Models\TahunAjaran;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

class NilaiController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $data = $this->buildGradesData($request, $user);

        return Inertia::render('siswa/nilai', $data);
    }

    public function pdf(Request $request): HttpResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null, 403);

        $data = $this->buildGradesData($request, $user);
        $school = ProfilSekolah::query()->first();

        $pdf = Pdf::loadView('pdf.rapor-nilai-siswa', [
            'school' => $school,
            'siswa' => $user->siswa,
            'subjectAverages' => $data['subjectAverages'],
            'items' => $data['items'],
            'overallAverage' => $data['overallAverage'],
            'printedAt' => now('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
        ])->setPaper('a4', 'portrait');

        $filename = 'rekap-nilai-'.$user->siswa->nis.'.pdf';

        return $pdf->download($filename);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildGradesData(Request $request, User $user): array
    {
        $siswa = $user->siswa;
        $tahunAjaranId = $request->integer('tahun_ajaran_id');
        $semesterId = $request->integer('semester_id');
        $pengajaranId = $request->integer('pengajaran_id');

        $teachingQuery = Pengajaran::query()
            ->where('is_aktif', true)
            ->when($siswa !== null, function (Builder $q) use ($siswa): void {
                $q->whereHas('kelas.kelasSiswa', fn (Builder $m): Builder => $m->where('siswa_id', $siswa->id));
            }, fn (Builder $q): Builder => $q->whereRaw('1 = 0'))
            ->when($tahunAjaranId > 0, fn (Builder $q): Builder => $q->whereHas('kelas', fn (Builder $k): Builder => $k->where('tahun_ajaran_id', $tahunAjaranId)))
            ->when($semesterId > 0, fn (Builder $q): Builder => $q->whereHas('kelas', fn (Builder $k): Builder => $k->where('semester_id', $semesterId)))
            ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->whereKey($pengajaranId))
            ->with([
                'mataPelajaran:id,nama_mapel,kode_mapel',
                'guru:id,nama_lengkap',
                'kelas:id,nama_kelas,semester_id,tahun_ajaran_id',
            ]);

        $teachings = $teachingQuery->get(['id', 'kelas_id', 'mata_pelajaran_id', 'guru_id', 'kkm']);
        $teachingIds = $teachings->pluck('id')->all();

        $items = collect();

        if ($siswa !== null && $teachingIds !== []) {
            $taskSubmissions = PengumpulanTugas::query()
                ->where('siswa_id', $siswa->id)
                ->whereNotNull('nilai')
                ->whereHas('tugas', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds)->where('is_dipublikasikan', true))
                ->with(['tugas:id,pengajaran_id,judul,nilai_maksimal', 'tugas.pengajaran:id,mata_pelajaran_id', 'tugas.pengajaran.mataPelajaran:id,nama_mapel'])
                ->get();

            foreach ($taskSubmissions as $sub) {
                $items->push([
                    'id' => "tugas-{$sub->id}",
                    'pengajaran_id' => $sub->tugas?->pengajaran_id,
                    'jenis' => 'Tugas',
                    'judul' => $sub->tugas?->judul ?? '-',
                    'mapel' => $sub->tugas?->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'nilai' => round((float) $sub->nilai, 1),
                    'nilai_maksimal' => $sub->tugas?->nilai_maksimal ?? 100,
                    'feedback' => $sub->umpan_balik,
                    'tanggal_label' => $sub->waktu_dinilai !== null
                        ? Date::parse($sub->waktu_dinilai)->setTimezone('Asia/Jakarta')->format('d/m/Y')
                        : ($sub->waktu_pengumpulan !== null ? Date::parse($sub->waktu_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y') : '-'),
                    'timestamp' => ($sub->waktu_dinilai ?? $sub->waktu_pengumpulan)?->timestamp ?? 0,
                ]);
            }

            $quizAttempts = PengerjaanKuis::query()
                ->where('siswa_id', $siswa->id)
                ->whereNotNull('nilai_akhir')
                ->whereHas('kuis', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds)->where('tampilkan_nilai', true))
                ->with(['kuis:id,pengajaran_id,judul,kategori', 'kuis.pengajaran:id,mata_pelajaran_id', 'kuis.pengajaran.mataPelajaran:id,nama_mapel'])
                ->get();

            foreach ($quizAttempts as $attempt) {
                $kategoriLabel = ($attempt->kuis?->kategori ?? 'kuis') === 'ujian' ? 'Ujian' : 'Kuis';
                $items->push([
                    'id' => "kuis-{$attempt->id}",
                    'pengajaran_id' => $attempt->kuis?->pengajaran_id,
                    'jenis' => $kategoriLabel,
                    'judul' => $attempt->kuis?->judul ?? '-',
                    'mapel' => $attempt->kuis?->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'nilai' => round((float) $attempt->nilai_akhir, 1),
                    'nilai_maksimal' => 100,
                    'feedback' => null,
                    'tanggal_label' => $attempt->waktu_selesai !== null
                        ? Date::parse($attempt->waktu_selesai)->setTimezone('Asia/Jakarta')->format('d/m/Y')
                        : '-',
                    'timestamp' => $attempt->waktu_selesai?->timestamp ?? 0,
                ]);
            }
        }

        $sortedItems = $items->sortBy('timestamp')->values();
        $trend = $sortedItems->map(fn (array $row): array => [
            'label' => $row['mapel'],
            'judul' => $row['judul'],
            'nilai' => $row['nilai'],
        ])->all();

        /** @var Collection<int, array<string, mixed>> $bySubject */
        $bySubject = $teachings->map(function (Pengajaran $item) use ($sortedItems): array {
            $subjectScores = $sortedItems->where('pengajaran_id', $item->id)->pluck('nilai');
            $avg = $subjectScores->isNotEmpty() ? round((float) $subjectScores->avg(), 1) : null;

            return [
                'pengajaran_id' => $item->id,
                'kode_mapel' => $item->mataPelajaran?->kode_mapel ?? '-',
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
                'guru' => $item->guru?->nama_lengkap ?? '-',
                'kkm' => $item->kkm,
                'jumlah_nilai' => $subjectScores->count(),
                'rata_rata' => $avg,
                'tuntas' => $avg !== null ? $avg >= $item->kkm : null,
            ];
        })->values();

        $allScores = $sortedItems->pluck('nilai');
        $overallAverage = $allScores->isNotEmpty() ? round((float) $allScores->avg(), 1) : null;

        return [
            'filters' => [
                'tahun_ajaran_id' => $tahunAjaranId > 0 ? $tahunAjaranId : null,
                'semester_id' => $semesterId > 0 ? $semesterId : null,
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
            ],
            'academicYears' => TahunAjaran::query()->orderByDesc('is_aktif')->orderByDesc('nama')->get(['id', 'nama']),
            'semesters' => Semester::query()->orderByDesc('is_aktif')->orderBy('jenis')->get(['id', 'tahun_ajaran_id', 'jenis']),
            'subjects' => $teachings->map(fn (Pengajaran $item): array => [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
            ])->values()->all(),
            'overallAverage' => $overallAverage,
            'subjectAverages' => $bySubject->all(),
            'trend' => $trend,
            'items' => $sortedItems->reverse()->values()->map(function (array $row): array {
                unset($row['timestamp']);

                return $row;
            })->all(),
        ];
    }
}
