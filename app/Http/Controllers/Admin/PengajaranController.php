<?php

namespace App\Http\Controllers\Admin;

use App\Enums\JenisSemester;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePengajaranRequest;
use App\Http\Requests\UpdatePengajaranRequest;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PengajaranController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $kelasId = $request->integer('kelas_id');
        $guruId = $request->integer('guru_id');
        $status = $request->string('status')->toString();

        if (! in_array($status, ['aktif', 'nonaktif'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Pengajaran::query()->count();
        $activeCount = Pengajaran::query()->where('is_aktif', true)->count();
        $inactiveCount = Pengajaran::query()->where('is_aktif', false)->count();

        $classes = Kelas::query()
            ->with(['tahunAjaran', 'semester'])
            ->where('is_aktif', true)
            ->orderByRaw("CASE tingkat WHEN 'X' THEN 1 WHEN 'XI' THEN 2 WHEN 'XII' THEN 3 ELSE 4 END")
            ->orderBy('nama_kelas')
            ->get();

        $subjects = MataPelajaran::query()
            ->where('is_aktif', true)
            ->orderBy('nama_mapel')
            ->get(['id', 'kode_mapel', 'nama_mapel', 'kkm']);

        $teachers = Guru::query()
            ->where('is_aktif', true)
            ->orderBy('nama_lengkap')
            ->get(['id', 'nama_lengkap', 'nip']);

        $paginator = Pengajaran::query()
            ->with(['kelas.tahunAjaran', 'kelas.semester', 'mataPelajaran', 'guru'])
            ->withCount(['jadwalPelajaran', 'materi', 'tugas', 'sesiAbsensi', 'kuis'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->whereHas('kelas', fn (Builder $q): Builder => $q->where('nama_kelas', 'like', "%{$search}%"))
                        ->orWhereHas('mataPelajaran', fn (Builder $q): Builder => $q
                            ->where('nama_mapel', 'like', "%{$search}%")
                            ->orWhere('kode_mapel', 'like', "%{$search}%"))
                        ->orWhereHas('guru', fn (Builder $q): Builder => $q->where('nama_lengkap', 'like', "%{$search}%"));
                });
            })
            ->when($kelasId > 0, fn (Builder $query): Builder => $query->where('kelas_id', $kelasId))
            ->when($guruId > 0, fn (Builder $query): Builder => $query->where('guru_id', $guruId))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderByDesc('is_aktif')
            ->orderByDesc('id')
            ->paginate($perPage);

        $assignments = $paginator->getCollection()
            ->map(function (Pengajaran $pengajaran): array {
                $kelas = $pengajaran->kelas;
                $semesterLabel = $kelas?->semester !== null
                    ? JenisSemester::from($kelas->semester->jenis)->label()
                    : '-';
                $tahunAjaranNama = $kelas->tahunAjaran->nama ?? '-';

                return [
                    'id' => $pengajaran->id,
                    'kelas_id' => $pengajaran->kelas_id,
                    'kelas_nama' => $kelas->nama_kelas ?? '-',
                    'periode_label' => "{$tahunAjaranNama} ({$semesterLabel})",
                    'mata_pelajaran_id' => $pengajaran->mata_pelajaran_id,
                    'mapel_kode' => $pengajaran->mataPelajaran->kode_mapel ?? '-',
                    'mapel_nama' => $pengajaran->mataPelajaran->nama_mapel ?? '-',
                    'mapel_kkm' => $pengajaran->mataPelajaran->kkm ?? 75,
                    'guru_id' => $pengajaran->guru_id,
                    'guru_nama' => $pengajaran->guru->nama_lengkap ?? '-',
                    'kkm' => $pengajaran->kkm,
                    'effective_kkm' => $pengajaran->kkm ?? ($pengajaran->mataPelajaran->kkm ?? 75),
                    'is_aktif' => $pengajaran->is_aktif,
                    'status_label' => $pengajaran->is_aktif ? 'Aktif' : 'Nonaktif',
                    'materi_count' => $pengajaran->materi_count,
                    'tugas_count' => $pengajaran->tugas_count,
                    'kuis_count' => $pengajaran->kuis_count,
                ];
            })
            ->all();

        return Inertia::render('teaching-assignments/index', [
            'filters' => [
                'search' => $search,
                'kelas_id' => $kelasId > 0 ? $kelasId : null,
                'guru_id' => $guruId > 0 ? $guruId : null,
                'status' => $status,
            ],
            'summary' => [
                'total' => $totalCount,
                'active' => $activeCount,
                'inactive' => $inactiveCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'assignments' => $assignments,
            'classes' => $classes->map(function (Kelas $kelas): array {
                $semesterLabel = $kelas->semester !== null
                    ? JenisSemester::from($kelas->semester->jenis)->label()
                    : '-';

                return [
                    'id' => $kelas->id,
                    'nama_kelas' => $kelas->nama_kelas,
                    'periode_label' => ($kelas->tahunAjaran->nama ?? '-')." ({$semesterLabel})",
                ];
            })->all(),
            'subjects' => $subjects->map(fn (MataPelajaran $mapel): array => [
                'id' => $mapel->id,
                'kode_mapel' => $mapel->kode_mapel,
                'nama_mapel' => $mapel->nama_mapel,
                'kkm' => $mapel->kkm,
            ])->all(),
            'teachers' => $teachers->map(fn (Guru $guru): array => [
                'id' => $guru->id,
                'nama_lengkap' => $guru->nama_lengkap,
                'nip' => $guru->nip,
            ])->all(),
        ]);
    }

    public function store(StorePengajaranRequest $request): RedirectResponse
    {
        $pengajaran = Pengajaran::query()->create([
            'kelas_id' => $request->integer('kelas_id'),
            'mata_pelajaran_id' => $request->integer('mata_pelajaran_id'),
            'guru_id' => $request->integer('guru_id'),
            'kkm' => $request->filled('kkm') ? $request->integer('kkm') : null,
            'is_aktif' => $request->boolean('is_aktif'),
        ]);

        $pengajaran->load(['kelas', 'mataPelajaran']);

        return back()->with('success', "Penugasan {$pengajaran->mataPelajaran?->nama_mapel} untuk kelas {$pengajaran->kelas?->nama_kelas} berhasil disimpan.");
    }

    public function update(UpdatePengajaranRequest $request, Pengajaran $pengajaran): RedirectResponse
    {
        $updates = [
            'is_aktif' => $request->boolean('is_aktif'),
        ];

        if ($request->filled('kelas_id')) {
            $updates['kelas_id'] = $request->integer('kelas_id');
        }

        if ($request->filled('mata_pelajaran_id')) {
            $updates['mata_pelajaran_id'] = $request->integer('mata_pelajaran_id');
        }

        if ($request->filled('guru_id')) {
            $updates['guru_id'] = $request->integer('guru_id');
        }

        if ($request->exists('kkm')) {
            $updates['kkm'] = $request->filled('kkm') ? $request->integer('kkm') : null;
        }

        $pengajaran->fill($updates);
        if ($pengajaran->isDirty(['kelas_id', 'mata_pelajaran_id', 'guru_id']) && $this->hasDependencies($pengajaran)) {
            return back()->withErrors(['kelas_id' => 'Buat penugasan baru. Penugasan ini sudah digunakan.']);
        }
        $pengajaran->save();

        return back()->with('success', 'Data penugasan mengajar berhasil diperbarui.');
    }

    private function hasDependencies(Pengajaran $pengajaran): bool
    {
        return $pengajaran->jadwalPelajaran()->exists()
            || $pengajaran->materi()->exists()
            || $pengajaran->tugas()->exists()
            || $pengajaran->sesiAbsensi()->exists()
            || $pengajaran->kuis()->exists();
    }

    public function destroy(Pengajaran $pengajaran): RedirectResponse
    {
        if ($this->hasDependencies($pengajaran)) {
            return back()->with('error', 'Penugasan mengajar sudah memiliki jadwal, materi, tugas, absensi, atau kuis dan tidak dapat dihapus.');
        }

        $pengajaran->delete();

        return back()->with('success', 'Data penugasan mengajar berhasil dihapus.');
    }
}
