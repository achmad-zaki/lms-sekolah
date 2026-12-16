<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Kelas;
use App\Models\PengerjaanKuis;
use App\Models\PengumpulanTugas;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PenilaianController extends Controller
{
    public function index(Request $request): Response
    {
        $sumber = $request->string('sumber')->toString();
        if (! in_array($sumber, ['tugas', 'kuis'], true)) {
            $sumber = 'tugas';
        }

        $search = trim($request->string('search')->toString());
        $kelasId = $request->integer('kelas_id');
        $status = $request->string('status')->toString();

        if (! in_array($status, ['dinilai', 'belum_dinilai'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalSubmissions = PengumpulanTugas::query()->count() + PengerjaanKuis::query()->count();
        $gradedCount = PengumpulanTugas::query()->whereNotNull('nilai')->count()
            + PengerjaanKuis::query()->whereNotNull('nilai_akhir')->count();
        $ungradedCount = $totalSubmissions - $gradedCount;

        $classes = Kelas::query()
            ->where('is_aktif', true)
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas']);

        if ($sumber === 'kuis') {
            $paginator = PengerjaanKuis::query()
                ->with(['kuis.pengajaran.kelas', 'kuis.pengajaran.mataPelajaran', 'siswa'])
                ->when($search !== '', function (Builder $query) use ($search): void {
                    $query->where(function (Builder $nested) use ($search): void {
                        $nested->whereHas('siswa', fn (Builder $q): Builder => $q
                            ->where('nama_lengkap', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%"))
                            ->orWhereHas('kuis', fn (Builder $q): Builder => $q->where('judul', 'like', "%{$search}%"));
                    });
                })
                ->when($kelasId > 0, fn (Builder $query): Builder => $query->whereHas('kuis.pengajaran', fn (Builder $q): Builder => $q->where('kelas_id', $kelasId)))
                ->when($status === 'dinilai', fn (Builder $query): Builder => $query->whereNotNull('nilai_akhir'))
                ->when($status === 'belum_dinilai', fn (Builder $query): Builder => $query->whereNull('nilai_akhir'))
                ->orderByDesc('waktu_mulai')
                ->paginate($perPage);

            $grades = $paginator->getCollection()
                ->map(function (PengerjaanKuis $attempt): array {
                    $isGraded = $attempt->nilai_akhir !== null;
                    $timestamp = $attempt->waktu_selesai ?? $attempt->waktu_mulai;

                    return [
                        'id' => $attempt->id,
                        'sumber' => 'kuis',
                        'sumber_label' => 'Kuis & Ujian',
                        'siswa_nama' => $attempt->siswa->nama_lengkap ?? '-',
                        'siswa_nis' => $attempt->siswa->nis ?? '-',
                        'kelas_nama' => $attempt->kuis->pengajaran->kelas->nama_kelas ?? '-',
                        'mapel_nama' => $attempt->kuis->pengajaran->mataPelajaran->nama_mapel ?? '-',
                        'judul' => $attempt->kuis->judul ?? '-',
                        'nilai' => $attempt->nilai_akhir !== null ? (float) $attempt->nilai_akhir : null,
                        'status_key' => $isGraded ? 'dinilai' : 'belum_dinilai',
                        'status_label' => $isGraded ? 'Dinilai' : 'Menunggu Penilaian',
                        'tanggal' => CarbonImmutable::parse($timestamp)->toDateString(),
                        'penilai' => 'Sistem / Guru',
                        'umpan_balik' => "Percobaan ke-{$attempt->percobaan_ke}",
                    ];
                })
                ->all();
        } else {
            $paginator = PengumpulanTugas::query()
                ->with(['tugas.pengajaran.kelas', 'tugas.pengajaran.mataPelajaran', 'siswa', 'penilai'])
                ->when($search !== '', function (Builder $query) use ($search): void {
                    $query->where(function (Builder $nested) use ($search): void {
                        $nested->whereHas('siswa', fn (Builder $q): Builder => $q
                            ->where('nama_lengkap', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%"))
                            ->orWhereHas('tugas', fn (Builder $q): Builder => $q->where('judul', 'like', "%{$search}%"));
                    });
                })
                ->when($kelasId > 0, fn (Builder $query): Builder => $query->whereHas('tugas.pengajaran', fn (Builder $q): Builder => $q->where('kelas_id', $kelasId)))
                ->when($status === 'dinilai', fn (Builder $query): Builder => $query->whereNotNull('nilai'))
                ->when($status === 'belum_dinilai', fn (Builder $query): Builder => $query->whereNull('nilai'))
                ->orderByDesc('waktu_pengumpulan')
                ->paginate($perPage);

            $grades = $paginator->getCollection()
                ->map(function (PengumpulanTugas $submission): array {
                    $isGraded = $submission->nilai !== null;

                    return [
                        'id' => $submission->id,
                        'sumber' => 'tugas',
                        'sumber_label' => 'Tugas',
                        'siswa_nama' => $submission->siswa->nama_lengkap ?? '-',
                        'siswa_nis' => $submission->siswa->nis ?? '-',
                        'kelas_nama' => $submission->tugas->pengajaran->kelas->nama_kelas ?? '-',
                        'mapel_nama' => $submission->tugas->pengajaran->mataPelajaran->nama_mapel ?? '-',
                        'judul' => $submission->tugas->judul ?? '-',
                        'nilai' => $submission->nilai !== null ? (float) $submission->nilai : null,
                        'status_key' => $isGraded ? 'dinilai' : 'belum_dinilai',
                        'status_label' => $isGraded ? 'Dinilai' : 'Menunggu Penilaian',
                        'tanggal' => CarbonImmutable::parse($submission->waktu_pengumpulan)->toDateString(),
                        'penilai' => $submission->penilai->nama_lengkap ?? '-',
                        'umpan_balik' => $submission->umpan_balik,
                    ];
                })
                ->all();
        }

        return Inertia::render('grades/index', [
            'filters' => [
                'sumber' => $sumber,
                'search' => $search,
                'kelas_id' => $kelasId > 0 ? $kelasId : null,
                'status' => $status,
            ],
            'summary' => [
                'total' => $totalSubmissions,
                'graded' => $gradedCount,
                'ungraded' => $ungradedCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'grades' => $grades,
            'classes' => $classes->map(fn (Kelas $kelas): array => [
                'id' => $kelas->id,
                'nama_kelas' => $kelas->nama_kelas,
            ])->all(),
        ]);
    }
}
