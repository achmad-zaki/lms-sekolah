<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusAbsensi;
use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanKehadiranRequest;
use App\Http\Requests\StoreSesiAbsensiRequest;
use App\Http\Requests\UpdateSesiAbsensiRequest;
use App\Models\Absensi;
use App\Models\KelasSiswa;
use App\Models\Pengajaran;
use App\Models\SesiAbsensi;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $pengajaranId = $request->integer('pengajaran_id');
        $status = $request->string('status')->toString();

        if (! in_array($status, ['terbuka', 'ditutup'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = SesiAbsensi::query()->count();
        $openCount = SesiAbsensi::query()->where('is_terbuka', true)->count();
        $closedCount = SesiAbsensi::query()->where('is_terbuka', false)->count();

        $paginator = SesiAbsensi::query()
            ->with(['pengajaran.kelas', 'pengajaran.mataPelajaran', 'pengajaran.guru'])
            ->withCount([
                'absensi as total_absensi_count',
                'absensi as hadir_count' => fn (Builder $query): Builder => $query->where('status', StatusAbsensi::Hadir->value),
                'absensi as izin_count' => fn (Builder $query): Builder => $query->where('status', StatusAbsensi::Izin->value),
                'absensi as sakit_count' => fn (Builder $query): Builder => $query->where('status', StatusAbsensi::Sakit->value),
                'absensi as alpa_count' => fn (Builder $query): Builder => $query->where('status', StatusAbsensi::Alpa->value),
            ])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('materi_bahasan', 'like', "%{$search}%")
                        ->orWhereHas('pengajaran.mataPelajaran', fn (Builder $q): Builder => $q->where('nama_mapel', 'like', "%{$search}%"))
                        ->orWhereHas('pengajaran.kelas', fn (Builder $q): Builder => $q->where('nama_kelas', 'like', "%{$search}%"))
                        ->orWhereHas('pengajaran.guru', fn (Builder $q): Builder => $q->where('nama_lengkap', 'like', "%{$search}%"));
                });
            })
            ->when($pengajaranId > 0, fn (Builder $query): Builder => $query->where('pengajaran_id', $pengajaranId))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_terbuka', $status === 'terbuka'))
            ->orderByDesc('tanggal')
            ->orderByDesc('pertemuan_ke')
            ->orderByDesc('id')
            ->paginate($perPage);

        $sessions = $paginator->getCollection()
            ->map(function (SesiAbsensi $sesi): array {
                return [
                    'id' => $sesi->id,
                    'pengajaran_id' => $sesi->pengajaran_id,
                    'kelas_nama' => $sesi->pengajaran->kelas->nama_kelas ?? '-',
                    'mapel_nama' => $sesi->pengajaran->mataPelajaran->nama_mapel ?? '-',
                    'guru_nama' => $sesi->pengajaran->guru->nama_lengkap ?? '-',
                    'tanggal' => CarbonImmutable::parse($sesi->tanggal)->toDateString(),
                    'pertemuan_ke' => $sesi->pertemuan_ke,
                    'materi_bahasan' => $sesi->materi_bahasan,
                    'waktu_buka' => $sesi->waktu_buka !== null
                        ? CarbonImmutable::parse($sesi->waktu_buka)->format('Y-m-d H:i')
                        : null,
                    'waktu_tutup' => $sesi->waktu_tutup !== null
                        ? CarbonImmutable::parse($sesi->waktu_tutup)->format('Y-m-d H:i')
                        : null,
                    'is_terbuka' => $sesi->is_terbuka,
                    'status_label' => $sesi->is_terbuka ? 'Terbuka' : 'Ditutup',
                    'total_absensi_count' => (int) ($sesi->total_absensi_count ?? 0),
                    'hadir_count' => (int) ($sesi->hadir_count ?? 0),
                    'izin_count' => (int) ($sesi->izin_count ?? 0),
                    'sakit_count' => (int) ($sesi->sakit_count ?? 0),
                    'alpa_count' => (int) ($sesi->alpa_count ?? 0),
                ];
            })
            ->all();

        return Inertia::render('attendance/index', [
            'filters' => [
                'search' => $search,
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
                'status' => $status,
            ],
            'summary' => [
                'total' => $totalCount,
                'open' => $openCount,
                'closed' => $closedCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'sessions' => $sessions,
            'assignments' => Pengajaran::opsiAktif(),
        ]);
    }

    public function store(StoreSesiAbsensiRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        SesiAbsensi::query()->create([
            'pengajaran_id' => $validated['pengajaran_id'],
            'tanggal' => $validated['tanggal'],
            'pertemuan_ke' => $validated['pertemuan_ke'],
            'materi_bahasan' => filled($validated['materi_bahasan'] ?? null) ? $validated['materi_bahasan'] : null,
            'waktu_buka' => filled($validated['waktu_buka'] ?? null) ? $validated['waktu_buka'] : null,
            'waktu_tutup' => filled($validated['waktu_tutup'] ?? null) ? $validated['waktu_tutup'] : null,
            'is_terbuka' => (bool) $validated['is_terbuka'],
        ]);

        return back()->with('success', 'Sesi absensi berhasil ditambahkan.');
    }

    public function show(SesiAbsensi $sesiAbsensi): Response
    {
        $sesiAbsensi->load(['pengajaran.kelas', 'pengajaran.mataPelajaran', 'pengajaran.guru']);
        $kelasId = $sesiAbsensi->pengajaran->kelas_id ?? 0;

        $existingBySiswa = Absensi::query()
            ->where('sesi_absensi_id', $sesiAbsensi->id)
            ->get()
            ->keyBy('siswa_id');

        $students = KelasSiswa::query()
            ->with('siswa')
            ->where('kelas_id', $kelasId)
            ->whereDate('tanggal_masuk', '<=', $sesiAbsensi->tanggal)
            ->where('status', 'aktif')
            ->whereHas('siswa', fn (Builder $query): Builder => $query->where('status', 'aktif'))
            ->get()
            ->sortBy(fn (KelasSiswa $ks): string => $ks->siswa->nama_lengkap ?? '')
            ->values()
            ->map(function (KelasSiswa $kelasSiswa) use ($existingBySiswa): array {
                $record = $existingBySiswa->get($kelasSiswa->siswa_id);

                return [
                    'siswa_id' => $kelasSiswa->siswa_id,
                    'nis' => $kelasSiswa->siswa->nis ?? '-',
                    'nama_lengkap' => $kelasSiswa->siswa->nama_lengkap ?? '-',
                    'status' => $record->status ?? StatusAbsensi::Hadir->value,
                    'keterangan' => $record->keterangan ?? '',
                    'sudah_dicatat' => $record !== null,
                    'waktu_catat' => $record?->waktu_catat !== null
                        ? CarbonImmutable::parse($record->waktu_catat)->format('d/m/Y H:i')
                        : null,
                ];
            })
            ->all();

        return Inertia::render('attendance/show', [
            'session' => [
                'id' => $sesiAbsensi->id,
                'pengajaran_id' => $sesiAbsensi->pengajaran_id,
                'kelas_nama' => $sesiAbsensi->pengajaran->kelas->nama_kelas ?? '-',
                'mapel_nama' => $sesiAbsensi->pengajaran->mataPelajaran->nama_mapel ?? '-',
                'guru_nama' => $sesiAbsensi->pengajaran->guru->nama_lengkap ?? '-',
                'tanggal' => CarbonImmutable::parse($sesiAbsensi->tanggal)->toDateString(),
                'pertemuan_ke' => $sesiAbsensi->pertemuan_ke,
                'materi_bahasan' => $sesiAbsensi->materi_bahasan,
                'waktu_buka' => $sesiAbsensi->waktu_buka !== null
                    ? CarbonImmutable::parse($sesiAbsensi->waktu_buka)->format('Y-m-d H:i')
                    : null,
                'waktu_tutup' => $sesiAbsensi->waktu_tutup !== null
                    ? CarbonImmutable::parse($sesiAbsensi->waktu_tutup)->format('Y-m-d H:i')
                    : null,
                'is_terbuka' => $sesiAbsensi->is_terbuka,
                'status_label' => $sesiAbsensi->is_terbuka ? 'Terbuka' : 'Ditutup',
            ],
            'students' => $students,
            'statusOptions' => StatusAbsensi::options(),
        ]);
    }

    public function update(UpdateSesiAbsensiRequest $request, SesiAbsensi $sesiAbsensi): RedirectResponse
    {
        $validated = $request->validated();

        if ((int) $validated['pengajaran_id'] !== $sesiAbsensi->pengajaran_id && $sesiAbsensi->absensi()->exists()) {
            return back()->withErrors(['pengajaran_id' => 'Sesi yang sudah memiliki catatan kehadiran tidak dapat dipindahkan.']);
        }
        $sesiAbsensi->update([
            'pengajaran_id' => $validated['pengajaran_id'],
            'tanggal' => $validated['tanggal'],
            'pertemuan_ke' => $validated['pertemuan_ke'],
            'materi_bahasan' => filled($validated['materi_bahasan'] ?? null) ? $validated['materi_bahasan'] : null,
            'waktu_buka' => filled($validated['waktu_buka'] ?? null) ? $validated['waktu_buka'] : null,
            'waktu_tutup' => filled($validated['waktu_tutup'] ?? null) ? $validated['waktu_tutup'] : null,
            'is_terbuka' => (bool) $validated['is_terbuka'],
        ]);

        return back()->with('success', 'Sesi absensi berhasil diperbarui.');
    }

    public function destroy(SesiAbsensi $sesiAbsensi): RedirectResponse
    {
        if ($sesiAbsensi->absensi()->exists()) {
            return back()->with('error', 'Sesi absensi tidak dapat dihapus karena sudah memiliki catatan kehadiran siswa.');
        }

        $sesiAbsensi->delete();

        return back()->with('success', 'Sesi absensi berhasil dihapus.');
    }

    public function simpanKehadiran(SimpanKehadiranRequest $request, SesiAbsensi $sesiAbsensi): RedirectResponse
    {
        $validated = $request->validated();
        $userId = $request->user()?->id;
        $now = now();

        DB::transaction(function () use ($validated, $sesiAbsensi, $userId, $now): void {
            foreach ($validated['records'] as $record) {
                Absensi::query()->updateOrCreate(
                    [
                        'sesi_absensi_id' => $sesiAbsensi->id,
                        'siswa_id' => $record['siswa_id'],
                    ],
                    [
                        'status' => $record['status'],
                        'keterangan' => filled($record['keterangan'] ?? null) ? $record['keterangan'] : null,
                        'waktu_catat' => $now,
                        'dicatat_oleh' => $userId,
                    ],
                );
            }
        });

        return back()->with('success', 'Kehadiran siswa berhasil disimpan.');
    }
}
