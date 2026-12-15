<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Models\Kelas;
use App\Models\KelasSiswa;
use App\Models\Siswa;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class SiswaController extends Controller
{
    public function index(Request $request): Response
    {
        $semester = $request->string('semester')->toString();
        if (! in_array($semester, ['genap', 'ganjil'], true)) {
            $semester = 'genap';
        }

        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();
        $classId = $request->integer('class_id');

        if (StudentStatus::tryFrom($status) === null) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $classes = Kelas::query()
            ->whereHas('semester', fn (Builder $query): Builder => $query->where('jenis', $semester))
            ->where('is_aktif', true)
            ->orderByRaw("CASE tingkat WHEN 'X' THEN 1 WHEN 'XI' THEN 2 WHEN 'XII' THEN 3 ELSE 4 END")
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas', 'tingkat']);

        $baseQuery = KelasSiswa::query()
            ->whereHas('kelas.semester', fn (Builder $query): Builder => $query->where('jenis', $semester));

        $totalInSemester = (clone $baseQuery)->count();
        $activeCount = (clone $baseQuery)
            ->whereHas('siswa', fn (Builder $query): Builder => $query->where('status', StudentStatus::Active->toDatabaseValue()))
            ->count();
        $pendingCount = (clone $baseQuery)
            ->whereHas('siswa', fn (Builder $query): Builder => $query->where('status', StudentStatus::Pending->toDatabaseValue()))
            ->count();

        $filteredQuery = (clone $baseQuery)
            ->with(['siswa.user', 'kelas.waliKelas'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->whereHas('siswa', function (Builder $siswaQuery) use ($search): void {
                    $siswaQuery->where(function (Builder $nested) use ($search): void {
                        $nested->where('nama_lengkap', 'like', "%{$search}%")
                            ->orWhere('nis', 'like', "%{$search}%");
                    });
                });
            })
            ->when($status !== '', function (Builder $query) use ($status): void {
                $dbStatus = StudentStatus::from($status)->toDatabaseValue();
                $query->whereHas('siswa', fn (Builder $siswaQuery): Builder => $siswaQuery->where('status', $dbStatus));
            })
            ->when($classId > 0, fn (Builder $query): Builder => $query->where('kelas_id', $classId))
            ->orderByDesc('tanggal_masuk')
            ->orderByDesc('id');

        $paginator = $filteredQuery->paginate($perPage);

        $students = $paginator->getCollection()
            ->filter(fn (KelasSiswa $enrollment): bool => $enrollment->siswa !== null)
            ->values()
            ->map(function (KelasSiswa $enrollment): array {
                /** @var Siswa $siswa */
                $siswa = $enrollment->siswa;
                $studentStatus = StudentStatus::fromDatabase($siswa->status);
                $enrolledAt = CarbonImmutable::parse($enrollment->tanggal_masuk ?? $siswa->created_at ?? now());

                return [
                    'id' => $siswa->id,
                    'school_class_id' => $enrollment->kelas_id,
                    'student_number' => $siswa->nis,
                    'name' => $siswa->nama_lengkap,
                    'gender' => $siswa->jenis_kelamin,
                    'gender_label' => $siswa->jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki',
                    'email' => $siswa->user->email ?? '',
                    'class_name' => $enrollment->kelas->nama_kelas ?? '-',
                    'homeroom_teacher' => $enrollment->kelas?->waliKelas->nama_lengkap ?? '-',
                    'status' => $studentStatus->value,
                    'status_label' => $studentStatus->label(),
                    'enrolled_at' => $enrolledAt->toDateString(),
                    'enrolled_label' => $enrolledAt->format('d/m/Y'),
                ];
            })
            ->all();

        return Inertia::render('students/index', [
            'filters' => [
                'semester' => $semester,
                'search' => $search,
                'status' => $status,
                'class_id' => $classId > 0 ? $classId : null,
            ],
            'summary' => [
                'total' => $totalInSemester,
                'active' => $activeCount,
                'pending' => $pendingCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'students' => $students,
            'classes' => $classes->map(fn (Kelas $schoolClass): array => [
                'id' => $schoolClass->id,
                'name' => $schoolClass->nama_kelas,
                'grade_level' => $schoolClass->tingkat,
            ])->all(),
        ]);
    }

    public function create(): void {}

    public function store(StoreStudentRequest $request): RedirectResponse
    {
        $studentNumber = trim($request->string('student_number')->toString());
        $name = trim($request->string('name')->toString());
        $gender = $request->string('gender')->toString();
        $email = $request->filled('email') ? trim($request->string('email')->toString()) : null;
        $schoolClassId = $request->integer('school_class_id');
        $status = StudentStatus::from($request->string('status')->toString());
        $enrolledAt = CarbonImmutable::parse($request->string('enrolled_at')->toString());

        $siswa = DB::transaction(function () use ($studentNumber, $name, $gender, $email, $schoolClassId, $status, $enrolledAt): Siswa {
            $user = null;

            if ($email !== null) {
                $user = User::query()->create([
                    'nama' => $name,
                    'username' => $studentNumber,
                    'email' => $email,
                    'password' => Hash::make($studentNumber),
                    'role' => 'siswa',
                    'is_aktif' => true,
                    'wajib_ganti_password' => true,
                ]);
            }

            $siswa = Siswa::query()->create([
                'user_id' => $user?->id,
                'nis' => $studentNumber,
                'nama_lengkap' => $name,
                'jenis_kelamin' => $gender,
                'tempat_lahir' => '-',
                'tanggal_lahir' => '2008-01-01',
                'tahun_masuk' => $enrolledAt->year,
                'status' => $status->toDatabaseValue(),
            ]);

            KelasSiswa::query()->create([
                'kelas_id' => $schoolClassId,
                'siswa_id' => $siswa->id,
                'tanggal_masuk' => $enrolledAt->toDateString(),
                'status' => 'aktif',
            ]);

            return $siswa;
        });

        return back()->with('success', "Data siswa {$siswa->nama_lengkap} berhasil disimpan.");
    }

    public function show(): void {}

    public function edit(): void {}

    public function update(UpdateStudentRequest $request, Siswa $siswa): RedirectResponse
    {
        DB::transaction(function () use ($request, $siswa): void {
            $updates = [];

            if ($request->filled('student_number')) {
                $updates['nis'] = trim($request->string('student_number')->toString());
            }

            if ($request->filled('name')) {
                $updates['nama_lengkap'] = trim($request->string('name')->toString());
            }

            if ($request->filled('gender')) {
                $updates['jenis_kelamin'] = $request->string('gender')->toString();
            }

            if ($request->filled('status')) {
                $updates['status'] = StudentStatus::from($request->string('status')->toString())->toDatabaseValue();
            }

            if ($request->filled('enrolled_at')) {
                $enrolledAt = CarbonImmutable::parse($request->string('enrolled_at')->toString());
                $updates['tahun_masuk'] = $enrolledAt->year;
            }

            if ($updates !== []) {
                $siswa->update($updates);
            }

            if ($request->exists('email')) {
                $email = $request->filled('email') ? trim($request->string('email')->toString()) : null;
                $user = $siswa->user;

                if ($user !== null) {
                    $user->update([
                        'nama' => $siswa->nama_lengkap,
                        'username' => $siswa->nis,
                        'email' => $email,
                    ]);
                } elseif ($email !== null) {
                    $user = User::query()->create([
                        'nama' => $siswa->nama_lengkap,
                        'username' => $siswa->nis,
                        'email' => $email,
                        'password' => Hash::make($siswa->nis),
                        'role' => 'siswa',
                        'is_aktif' => true,
                        'wajib_ganti_password' => true,
                    ]);
                    $siswa->update(['user_id' => $user->id]);
                }
            }

            if ($request->filled('school_class_id') || $request->filled('enrolled_at')) {
                $enrollment = $siswa->kelasSiswa()->latest('id')->first();
                $enrollmentData = [];

                if ($request->filled('school_class_id')) {
                    $enrollmentData['kelas_id'] = $request->integer('school_class_id');
                }

                if ($request->filled('enrolled_at')) {
                    $enrollmentData['tanggal_masuk'] = CarbonImmutable::parse($request->string('enrolled_at')->toString())->toDateString();
                }

                if ($enrollment !== null) {
                    $enrollment->update($enrollmentData);
                } elseif (isset($enrollmentData['kelas_id'])) {
                    KelasSiswa::query()->create([
                        'kelas_id' => $enrollmentData['kelas_id'],
                        'siswa_id' => $siswa->id,
                        'tanggal_masuk' => $enrollmentData['tanggal_masuk'] ?? now()->toDateString(),
                        'status' => 'aktif',
                    ]);
                }
            }
        });

        return back()->with('success', "Data siswa {$siswa->nama_lengkap} berhasil diperbarui.");
    }

    public function destroy(Siswa $siswa): RedirectResponse
    {
        $name = $siswa->nama_lengkap;

        DB::transaction(function () use ($siswa): void {
            $siswa->kelasSiswa()->delete();
            $user = $siswa->user;
            $siswa->delete();
            $user?->delete();
        });

        return back()->with('success', "Data siswa {$name} berhasil dihapus.");
    }
}
