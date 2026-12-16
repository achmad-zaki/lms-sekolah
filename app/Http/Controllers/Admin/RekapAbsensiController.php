<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusAbsensi;
use App\Exports\RekapAbsensiExport;
use App\Http\Controllers\Controller;
use App\Models\Absensi;
use App\Models\Kelas;
use App\Models\Pengajaran;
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

class RekapAbsensiController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $this->extractFilters($request);

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $summary = $this->computeSummary($filters['kelas_id'], $filters['pengajaran_id']);
        $paginator = $this->buildStudentAttendanceQuery(
            $filters['search'],
            $filters['kelas_id'],
            $filters['pengajaran_id'],
        )->paginate($perPage);

        $rows = array_values($paginator->getCollection()
            ->map(fn (Siswa $siswa): array => $this->mapStudentAttendanceRow($siswa))
            ->all());

        $classes = Kelas::query()
            ->where('is_aktif', true)
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas']);

        return Inertia::render('reports/attendance', [
            'filters' => [
                'search' => $filters['search'],
                'kelas_id' => $filters['kelas_id'] > 0 ? $filters['kelas_id'] : null,
                'pengajaran_id' => $filters['pengajaran_id'] > 0 ? $filters['pengajaran_id'] : null,
            ],
            'summary' => $summary,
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
        $summary = $this->computeSummary($filters['kelas_id'], $filters['pengajaran_id']);

        $rows = array_values($this->buildStudentAttendanceQuery(
            $filters['search'],
            $filters['kelas_id'],
            $filters['pengajaran_id'],
        )
            ->get()
            ->map(fn (Siswa $siswa): array => $this->mapStudentAttendanceRow($siswa))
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

        $filename = 'rekap-absensi-'.now()->format('Y-m-d').'.xlsx';

        return Excel::download(
            new RekapAbsensiExport(
                $rows,
                implode(' · ', $parts),
                $summary['hadir_total'],
                $summary['total_records'],
                $summary['attendance_rate'],
            ),
            $filename,
        );
    }

    public function exportPdf(Request $request): HttpResponse
    {
        $filters = $this->extractFilters($request);
        $summary = $this->computeSummary($filters['kelas_id'], $filters['pengajaran_id']);

        $rows = array_values($this->buildStudentAttendanceQuery(
            $filters['search'],
            $filters['kelas_id'],
            $filters['pengajaran_id'],
        )
            ->get()
            ->map(fn (Siswa $siswa): array => $this->mapStudentAttendanceRow($siswa))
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
        $filename = 'rekap-absensi-'.now()->format('Y-m-d').'.pdf';

        return Pdf::loadView('pdf.rekap-absensi', [
            'schoolName' => $profil->nama_sekolah ?? 'LMS Sekolah',
            'schoolAddress' => $profil->alamat ?? '',
            'subtitle' => implode(' · ', $parts),
            'summary' => $summary,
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
     * @return array{total_records: int, hadir_total: int, attendance_rate: float}
     */
    private function computeSummary(int $kelasId, int $pengajaranId): array
    {
        $attendanceScope = Absensi::query()
            ->when($kelasId > 0, fn (Builder $query): Builder => $query->whereHas(
                'sesiAbsensi.pengajaran',
                fn (Builder $q): Builder => $q->where('kelas_id', $kelasId),
            ))
            ->when($pengajaranId > 0, fn (Builder $query): Builder => $query->whereHas(
                'sesiAbsensi',
                fn (Builder $q): Builder => $q->where('pengajaran_id', $pengajaranId),
            ));

        $totalRecords = (clone $attendanceScope)->count();
        $hadirTotal = (clone $attendanceScope)->where('status', StatusAbsensi::Hadir->value)->count();
        $attendanceRate = $totalRecords > 0
            ? round(($hadirTotal / $totalRecords) * 100, 1)
            : 0.0;

        return [
            'total_records' => $totalRecords,
            'hadir_total' => $hadirTotal,
            'attendance_rate' => $attendanceRate,
        ];
    }

    /**
     * @return Builder<Siswa>
     */
    private function buildStudentAttendanceQuery(string $search, int $kelasId, int $pengajaranId): Builder
    {
        $applyAbsensiFilter = function (Builder $query) use ($kelasId, $pengajaranId): void {
            $query->when($kelasId > 0, fn (Builder $q): Builder => $q->whereHas(
                'sesiAbsensi.pengajaran',
                fn (Builder $nested): Builder => $nested->where('kelas_id', $kelasId),
            ))->when($pengajaranId > 0, fn (Builder $q): Builder => $q->whereHas(
                'sesiAbsensi',
                fn (Builder $nested): Builder => $nested->where('pengajaran_id', $pengajaranId),
            ));
        };

        return Siswa::query()
            ->with(['kelasSiswa' => fn ($q) => $q->where('status', 'aktif')->with('kelas')])
            ->withCount([
                'absensi as total_count' => $applyAbsensiFilter,
                'absensi as hadir_count' => function (Builder $query) use ($applyAbsensiFilter): void {
                    $applyAbsensiFilter($query);
                    $query->where('status', StatusAbsensi::Hadir->value);
                },
                'absensi as izin_count' => function (Builder $query) use ($applyAbsensiFilter): void {
                    $applyAbsensiFilter($query);
                    $query->where('status', StatusAbsensi::Izin->value);
                },
                'absensi as sakit_count' => function (Builder $query) use ($applyAbsensiFilter): void {
                    $applyAbsensiFilter($query);
                    $query->where('status', StatusAbsensi::Sakit->value);
                },
                'absensi as alpa_count' => function (Builder $query) use ($applyAbsensiFilter): void {
                    $applyAbsensiFilter($query);
                    $query->where('status', StatusAbsensi::Alpa->value);
                },
            ])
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
     *     hadir_count: int,
     *     izin_count: int,
     *     sakit_count: int,
     *     alpa_count: int,
     *     total_count: int,
     *     persentase_hadir: float,
     * }
     */
    private function mapStudentAttendanceRow(Siswa $siswa): array
    {
        $total = (int) ($siswa->total_count ?? 0);
        $hadir = (int) ($siswa->hadir_count ?? 0);
        $activeKelas = $siswa->kelasSiswa->first()?->kelas->nama_kelas ?? '-';

        return [
            'siswa_id' => $siswa->id,
            'nis' => $siswa->nis,
            'nama_lengkap' => $siswa->nama_lengkap,
            'kelas_nama' => $activeKelas,
            'hadir_count' => $hadir,
            'izin_count' => (int) ($siswa->izin_count ?? 0),
            'sakit_count' => (int) ($siswa->sakit_count ?? 0),
            'alpa_count' => (int) ($siswa->alpa_count ?? 0),
            'total_count' => $total,
            'persentase_hadir' => $total > 0 ? round(($hadir / $total) * 100, 1) : 0.0,
        ];
    }
}
