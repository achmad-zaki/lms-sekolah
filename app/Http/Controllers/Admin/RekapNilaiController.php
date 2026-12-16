<?php

namespace App\Http\Controllers\Admin;

use App\Exports\RekapNilaiExport;
use App\Http\Controllers\Controller;
use App\Models\Kelas;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PengumpulanTugas;
use App\Models\ProfilSekolah;
use App\Models\Siswa;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class RekapNilaiController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $this->extractFilters($request);

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $averages = $this->computeSummaryAverages($filters['kelas_id'], $filters['pengajaran_id']);
        $paginator = $this->buildStudentGradesQuery(
            $filters['search'],
            $filters['kelas_id'],
            $filters['pengajaran_id'],
        )->paginate($perPage);

        $rows = $paginator->getCollection()
            ->map(fn (Siswa $siswa): array => $this->mapStudentGradeRow($siswa))
            ->values()
            ->all();

        $classes = Kelas::query()
            ->where('is_aktif', true)
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas']);

        return Inertia::render('reports/grades', [
            'filters' => [
                'search' => $filters['search'],
                'kelas_id' => $filters['kelas_id'] > 0 ? $filters['kelas_id'] : null,
                'pengajaran_id' => $filters['pengajaran_id'] > 0 ? $filters['pengajaran_id'] : null,
            ],
            'summary' => [
                'total_students' => $paginator->total(),
                'avg_tugas' => $averages['avg_tugas'],
                'avg_kuis' => $averages['avg_kuis'],
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'rows' => $rows,
            'classes' => $classes,
            'assignments' => Pengajaran::opsiAktif(),
        ]);
    }

    public function export(Request $request): BinaryFileResponse
    {
        $filters = $this->extractFilters($request);
        $averages = $this->computeSummaryAverages($filters['kelas_id'], $filters['pengajaran_id']);

        $rows = array_values($this->buildStudentGradesQuery(
            $filters['search'],
            $filters['kelas_id'],
            $filters['pengajaran_id'],
        )
            ->get()
            ->map(fn (Siswa $siswa): array => $this->mapStudentGradeRow($siswa))
            ->all());

        $parts = ['Tanggal Export: '.now()->format('d/m/Y H:i')];
        if ($filters['kelas_id'] > 0) {
            $kelasNama = Kelas::query()->whereKey($filters['kelas_id'])->value('nama_kelas');
            if (is_string($kelasNama) && $kelasNama !== '') {
                $parts[] = "Kelas: {$kelasNama}";
            }
        }
        if ($filters['search'] !== '') {
            $parts[] = "Pencarian: {$filters['search']}";
        }

        $filename = 'rekap-nilai-'.now()->format('Y-m-d').'.xlsx';

        return Excel::download(
            new RekapNilaiExport(
                $rows,
                implode(' · ', $parts),
                $averages['avg_tugas'],
                $averages['avg_kuis'],
            ),
            $filename,
        );
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $filters = $this->extractFilters($request);
        $averages = $this->computeSummaryAverages($filters['kelas_id'], $filters['pengajaran_id']);

        $rows = array_values($this->buildStudentGradesQuery(
            $filters['search'],
            $filters['kelas_id'],
            $filters['pengajaran_id'],
        )
            ->get()
            ->map(fn (Siswa $siswa): array => $this->mapStudentGradeRow($siswa))
            ->all());

        $parts = ['Tanggal Cetak: '.now()->format('d/m/Y H:i')];
        if ($filters['kelas_id'] > 0) {
            $kelasNama = Kelas::query()->whereKey($filters['kelas_id'])->value('nama_kelas');
            if (is_string($kelasNama) && $kelasNama !== '') {
                $parts[] = "Kelas: {$kelasNama}";
            }
        }
        if ($filters['search'] !== '') {
            $parts[] = "Pencarian: {$filters['search']}";
        }

        $profil = ProfilSekolah::query()->first();
        $filename = 'rekap-nilai-'.now()->format('Y-m-d').'.pdf';

        return Pdf::loadView('pdf.rekap-nilai', [
            'schoolName' => $profil->nama_sekolah ?? 'LMS Sekolah',
            'schoolAddress' => $profil->alamat ?? '',
            'subtitle' => implode(' · ', $parts),
            'averages' => $averages,
            'rows' => $rows,
        ])
            ->setPaper('a4', 'portrait')
            ->download($filename);
    }

    /**
     * @return array{search: string, kelas_id: int, pengajaran_id: int}
     */
    private function extractFilters(Request $request): array
    {
        return [
            'search' => trim($request->string('search')->toString()),
            'kelas_id' => $request->integer('kelas_id'),
            'pengajaran_id' => $request->integer('pengajaran_id'),
        ];
    }

    /**
     * @return array{avg_tugas: float|null, avg_kuis: float|null}
     */
    private function computeSummaryAverages(int $kelasId, int $pengajaranId): array
    {
        $avgTugasRaw = PengumpulanTugas::query()
            ->whereNotNull('nilai')
            ->when($kelasId > 0, fn (Builder $q): Builder => $q->whereHas(
                'tugas.pengajaran',
                fn (Builder $nested): Builder => $nested->where('kelas_id', $kelasId),
            ))
            ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->whereHas(
                'tugas',
                fn (Builder $nested): Builder => $nested->where('pengajaran_id', $pengajaranId),
            ))
            ->avg('nilai');

        $avgKuisRaw = PengerjaanKuis::query()
            ->whereNotNull('nilai_akhir')
            ->when($kelasId > 0, fn (Builder $q): Builder => $q->whereHas(
                'kuis.pengajaran',
                fn (Builder $nested): Builder => $nested->where('kelas_id', $kelasId),
            ))
            ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->whereHas(
                'kuis',
                fn (Builder $nested): Builder => $nested->where('pengajaran_id', $pengajaranId),
            ))
            ->avg('nilai_akhir');

        return [
            'avg_tugas' => $avgTugasRaw !== null ? round((float) $avgTugasRaw, 1) : null,
            'avg_kuis' => $avgKuisRaw !== null ? round((float) $avgKuisRaw, 1) : null,
        ];
    }

    /**
     * @return Builder<Siswa>
     */
    private function buildStudentGradesQuery(string $search, int $kelasId, int $pengajaranId): Builder
    {
        $applyTugasScope = function (Builder $query) use ($kelasId, $pengajaranId): void {
            $query->whereNotNull('nilai')
                ->when($kelasId > 0, fn (Builder $q): Builder => $q->whereHas(
                    'tugas.pengajaran',
                    fn (Builder $nested): Builder => $nested->where('kelas_id', $kelasId),
                ))
                ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->whereHas(
                    'tugas',
                    fn (Builder $nested): Builder => $nested->where('pengajaran_id', $pengajaranId),
                ));
        };

        $applyKuisScope = function (Builder $query) use ($kelasId, $pengajaranId): void {
            $query->whereNotNull('nilai_akhir')
                ->when($kelasId > 0, fn (Builder $q): Builder => $q->whereHas(
                    'kuis.pengajaran',
                    fn (Builder $nested): Builder => $nested->where('kelas_id', $kelasId),
                ))
                ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->whereHas(
                    'kuis',
                    fn (Builder $nested): Builder => $nested->where('pengajaran_id', $pengajaranId),
                ));
        };

        return Siswa::query()
            ->with(['kelasSiswa' => fn ($q) => $q->where('status', 'aktif')->with('kelas')])
            ->withCount([
                'pengumpulanTugas as tugas_count' => $applyTugasScope,
                'pengerjaanKuis as kuis_count' => $applyKuisScope,
            ])
            ->withAvg([
                'pengumpulanTugas as tugas_avg' => $applyTugasScope,
            ], 'nilai')
            ->withAvg([
                'pengerjaanKuis as kuis_avg' => $applyKuisScope,
            ], 'nilai_akhir')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('nama_lengkap', 'like', "%{$search}%")
                        ->orWhere('nis', 'like', "%{$search}%");
                });
            })
            ->when($kelasId > 0, fn (Builder $query): Builder => $query->whereHas(
                'kelasSiswa',
                fn (Builder $q): Builder => $q->where('kelas_id', $kelasId)->where('status', 'aktif'),
            ))
            ->orderBy('nama_lengkap');
    }

    /**
     * @return array{
     *     siswa_id: int,
     *     nis: string,
     *     nama_lengkap: string,
     *     kelas_nama: string,
     *     tugas_count: int,
     *     rata_tugas: float|null,
     *     kuis_count: int,
     *     rata_kuis: float|null,
     *     rata_keseluruhan: float|null,
     * }
     */
    private function mapStudentGradeRow(Siswa $siswa): array
    {
        $tugasCount = (int) ($siswa->tugas_count ?? 0);
        $kuisCount = (int) ($siswa->kuis_count ?? 0);
        $rawTugasAvg = $siswa->getAttribute('tugas_avg');
        $rawKuisAvg = $siswa->getAttribute('kuis_avg');
        $tugasAvg = is_numeric($rawTugasAvg) ? round((float) $rawTugasAvg, 1) : null;
        $kuisAvg = is_numeric($rawKuisAvg) ? round((float) $rawKuisAvg, 1) : null;

        $totalCount = $tugasCount + $kuisCount;
        $overall = null;
        if ($totalCount > 0) {
            $weightedSum = ($tugasAvg ?? 0.0) * $tugasCount + ($kuisAvg ?? 0.0) * $kuisCount;
            $overall = round($weightedSum / $totalCount, 1);
        }

        $activeKelas = $siswa->kelasSiswa->first()?->kelas->nama_kelas ?? '-';

        return [
            'siswa_id' => $siswa->id,
            'nis' => $siswa->nis,
            'nama_lengkap' => $siswa->nama_lengkap,
            'kelas_nama' => $activeKelas,
            'tugas_count' => $tugasCount,
            'rata_tugas' => $tugasAvg,
            'kuis_count' => $kuisCount,
            'rata_kuis' => $kuisAvg,
            'rata_keseluruhan' => $overall,
        ];
    }
}
