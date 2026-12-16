<?php

namespace App\Http\Controllers\Admin;

use App\Enums\GradeLevel;
use App\Enums\JenisSemester;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreKelasRequest;
use App\Http\Requests\UpdateKelasRequest;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\Semester;
use App\Models\TahunAjaran;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KelasController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $tingkat = $request->string('tingkat')->toString();
        $semesterId = $request->integer('semester_id');
        $status = $request->string('status')->toString();

        if (GradeLevel::tryFrom($tingkat) === null) {
            $tingkat = '';
        }

        if (! in_array($status, ['aktif', 'nonaktif'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Kelas::query()->count();
        $activeCount = Kelas::query()->where('is_aktif', true)->count();
        $inactiveCount = Kelas::query()->where('is_aktif', false)->count();

        $academicYears = TahunAjaran::query()
            ->orderByDesc('is_aktif')
            ->orderByDesc('tanggal_mulai')
            ->get(['id', 'nama', 'is_aktif']);

        $semesters = Semester::query()
            ->with('tahunAjaran')
            ->orderByDesc('is_aktif')
            ->orderByDesc('tanggal_mulai')
            ->get();

        $teachers = Guru::query()
            ->where('is_aktif', true)
            ->orderBy('nama_lengkap')
            ->get(['id', 'nama_lengkap', 'nip']);

        $paginator = Kelas::query()
            ->with(['tahunAjaran', 'semester', 'waliKelas'])
            ->withCount(['kelasSiswa', 'pengajaran'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('nama_kelas', 'like', "%{$search}%")
                        ->orWhere('kode_kelas', 'like', "%{$search}%")
                        ->orWhere('jurusan', 'like', "%{$search}%");
                });
            })
            ->when($tingkat !== '', fn (Builder $query): Builder => $query->where('tingkat', $tingkat))
            ->when($semesterId > 0, fn (Builder $query): Builder => $query->where('semester_id', $semesterId))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderByDesc('is_aktif')
            ->orderByRaw("CASE tingkat WHEN 'X' THEN 1 WHEN 'XI' THEN 2 WHEN 'XII' THEN 3 ELSE 4 END")
            ->orderBy('nama_kelas')
            ->paginate($perPage);

        $classes = $paginator->getCollection()
            ->map(function (Kelas $kelas): array {
                $gradeLevel = GradeLevel::from($kelas->tingkat);
                $semesterJenis = $kelas->semester !== null
                    ? JenisSemester::from($kelas->semester->jenis)->label()
                    : '-';

                return [
                    'id' => $kelas->id,
                    'tahun_ajaran_id' => $kelas->tahun_ajaran_id,
                    'tahun_ajaran_nama' => $kelas->tahunAjaran->nama ?? '-',
                    'semester_id' => $kelas->semester_id,
                    'semester_label' => $semesterJenis,
                    'wali_kelas_id' => $kelas->wali_kelas_id,
                    'wali_kelas_nama' => $kelas->waliKelas->nama_lengkap ?? '-',
                    'kode_kelas' => $kelas->kode_kelas,
                    'nama_kelas' => $kelas->nama_kelas,
                    'tingkat' => $gradeLevel->value,
                    'tingkat_label' => $gradeLevel->label(),
                    'jurusan' => $kelas->jurusan,
                    'kapasitas' => $kelas->kapasitas,
                    'is_aktif' => $kelas->is_aktif,
                    'status_label' => $kelas->is_aktif ? 'Aktif' : 'Nonaktif',
                    'siswa_count' => $kelas->kelas_siswa_count,
                    'pengajaran_count' => $kelas->pengajaran_count,
                ];
            })
            ->all();

        return Inertia::render('classes/index', [
            'filters' => [
                'search' => $search,
                'tingkat' => $tingkat,
                'semester_id' => $semesterId > 0 ? $semesterId : null,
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
            'classes' => $classes,
            'academicYears' => $academicYears->map(fn (TahunAjaran $year): array => [
                'id' => $year->id,
                'nama' => $year->nama,
                'is_aktif' => $year->is_aktif,
            ])->all(),
            'semesters' => $semesters->map(fn (Semester $semester): array => [
                'id' => $semester->id,
                'tahun_ajaran_id' => $semester->tahun_ajaran_id,
                'tahun_ajaran_nama' => $semester->tahunAjaran->nama ?? '-',
                'jenis' => $semester->jenis,
                'jenis_label' => JenisSemester::from($semester->jenis)->label(),
                'is_aktif' => $semester->is_aktif,
            ])->all(),
            'teachers' => $teachers->map(fn (Guru $guru): array => [
                'id' => $guru->id,
                'nama_lengkap' => $guru->nama_lengkap,
                'nip' => $guru->nip,
            ])->all(),
        ]);
    }

    public function store(StoreKelasRequest $request): RedirectResponse
    {
        $kelas = Kelas::query()->create([
            'tahun_ajaran_id' => $request->integer('tahun_ajaran_id'),
            'semester_id' => $request->integer('semester_id'),
            'wali_kelas_id' => $request->filled('wali_kelas_id') ? $request->integer('wali_kelas_id') : null,
            'kode_kelas' => strtoupper(trim($request->string('kode_kelas')->toString())),
            'nama_kelas' => trim($request->string('nama_kelas')->toString()),
            'tingkat' => GradeLevel::from($request->string('tingkat')->toString())->value,
            'jurusan' => $request->filled('jurusan') ? trim($request->string('jurusan')->toString()) : null,
            'kapasitas' => $request->integer('kapasitas'),
            'is_aktif' => $request->boolean('is_aktif'),
        ]);

        return back()->with('success', "Kelas {$kelas->nama_kelas} berhasil disimpan.");
    }

    public function update(UpdateKelasRequest $request, Kelas $kelas): RedirectResponse
    {
        $updates = [
            'is_aktif' => $request->boolean('is_aktif'),
        ];

        if ($request->filled('tahun_ajaran_id')) {
            $updates['tahun_ajaran_id'] = $request->integer('tahun_ajaran_id');
        }

        if ($request->filled('semester_id')) {
            $updates['semester_id'] = $request->integer('semester_id');
        }

        if ($request->exists('wali_kelas_id')) {
            $updates['wali_kelas_id'] = $request->filled('wali_kelas_id') ? $request->integer('wali_kelas_id') : null;
        }

        if ($request->filled('kode_kelas')) {
            $updates['kode_kelas'] = strtoupper(trim($request->string('kode_kelas')->toString()));
        }

        if ($request->filled('nama_kelas')) {
            $updates['nama_kelas'] = trim($request->string('nama_kelas')->toString());
        }

        if ($request->filled('tingkat')) {
            $updates['tingkat'] = GradeLevel::from($request->string('tingkat')->toString())->value;
        }

        if ($request->exists('jurusan')) {
            $jurusan = trim($request->string('jurusan')->toString());
            $updates['jurusan'] = $jurusan === '' ? null : $jurusan;
        }

        if ($request->filled('kapasitas')) {
            $updates['kapasitas'] = $request->integer('kapasitas');
        }

        $kelas->fill($updates);
        if ($kelas->isDirty(['semester_id', 'tahun_ajaran_id']) && ($kelas->kelasSiswa()->exists() || $kelas->pengajaran()->exists())) {
            return back()->withErrors(['semester_id' => 'Kelas yang sudah digunakan tidak dapat dipindahkan ke semester lain.']);
        }
        $kelas->save();

        return back()->with('success', "Kelas {$kelas->nama_kelas} berhasil diperbarui.");
    }

    public function destroy(Kelas $kelas): RedirectResponse
    {
        if ($kelas->kelasSiswa()->exists() || $kelas->pengajaran()->exists()) {
            return back()->with('error', 'Kelas sudah memiliki siswa atau pengajaran dan tidak dapat dihapus.');
        }

        $nama = $kelas->nama_kelas;
        $kelas->delete();

        return back()->with('success', "Kelas {$nama} berhasil dihapus.");
    }
}
