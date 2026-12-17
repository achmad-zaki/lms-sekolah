<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SiswaStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\ResetUserPasswordRequest;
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
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class SiswaController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();
        $classId = $request->integer('class_id');

        if (SiswaStatus::tryFrom($status) === null) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $classes = Kelas::query()
            ->aktifDiSemesterAktif()
            ->orderByRaw("CASE tingkat WHEN 'X' THEN 1 WHEN 'XI' THEN 2 WHEN 'XII' THEN 3 ELSE 4 END")
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas', 'tingkat']);

        $baseQuery = KelasSiswa::query()
            ->whereHas('kelas.semester', fn (Builder $query): Builder => $query->where('is_aktif', true));

        $totalInSemester = (clone $baseQuery)->count();
        $activeCount = (clone $baseQuery)
            ->whereHas('siswa', fn (Builder $query): Builder => $query->where('status', SiswaStatus::Aktif->value))
            ->count();
        $pendingCount = (clone $baseQuery)
            ->whereHas('siswa', fn (Builder $query): Builder => $query->where('status', SiswaStatus::Pindah->value))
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
                $query->whereHas('siswa', fn (Builder $siswaQuery): Builder => $siswaQuery->where('status', $status));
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
                $studentStatus = SiswaStatus::from($siswa->status);
                $enrolledAt = CarbonImmutable::parse($enrollment->tanggal_masuk ?? $siswa->created_at ?? now());

                return [
                    'id' => $siswa->id,
                    'school_class_id' => $enrollment->kelas_id,
                    'student_number' => $siswa->nis,
                    'username' => $siswa->user?->username ?? $siswa->nis,
                    'has_account' => $siswa->user !== null,
                    'name' => $siswa->nama_lengkap,
                    'gender' => $siswa->jenis_kelamin,
                    'gender_label' => $siswa->jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki',
                    'email' => $siswa->user->email ?? '',
                    'class_name' => $enrollment->kelas->nama_kelas ?? '-',
                    'homeroom_teacher' => $enrollment->kelas?->waliKelas->nama_lengkap ?? '-',
                    'status' => $studentStatus->value,
                    'status_label' => $studentStatus->label(),
                    'enrolled_at' => $enrolledAt->toDateString(),
                ];
            })
            ->all();

        return Inertia::render('students/index', [
            'filters' => [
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

    public function store(StoreStudentRequest $request): RedirectResponse
    {
        $studentNumber = trim($request->string('student_number')->toString());
        $name = trim($request->string('name')->toString());
        $gender = $request->string('gender')->toString();
        $email = $request->filled('email') ? trim($request->string('email')->toString()) : null;
        $schoolClassId = $request->integer('school_class_id');
        $status = SiswaStatus::from($request->string('status')->toString());
        $enrolledAt = CarbonImmutable::parse($request->string('enrolled_at')->toString());
        $rawPassword = $request->filled('password') ? $request->string('password')->toString() : Str::password(12);

        $siswa = DB::transaction(function () use ($studentNumber, $name, $gender, $email, $schoolClassId, $status, $enrolledAt, $rawPassword): Siswa {
            $user = User::query()->create([
                'nama' => $name,
                'username' => $studentNumber,
                'email' => $email,
                'password' => $rawPassword,
                'role' => 'siswa',
                'is_aktif' => $status === SiswaStatus::Aktif,
                'wajib_ganti_password' => true,
            ]);

            $siswa = Siswa::query()->create([
                'user_id' => $user->id,
                'nis' => $studentNumber,
                'nama_lengkap' => $name,
                'jenis_kelamin' => $gender,
                'tahun_masuk' => $enrolledAt->year,
                'status' => $status->value,
            ]);

            KelasSiswa::query()->create([
                'kelas_id' => $schoolClassId,
                'siswa_id' => $siswa->id,
                'tanggal_masuk' => $enrolledAt->toDateString(),
                'status' => $status->enrollmentStatus(),
            ]);

            return $siswa;
        });

        return back()
            ->with('success', "Data siswa {$siswa->nama_lengkap} berhasil disimpan.")
            ->with('credential', [
                'nama' => $siswa->nama_lengkap,
                'username' => $studentNumber,
                'password' => $rawPassword,
                'role' => 'siswa',
            ]);
    }

    public function update(UpdateStudentRequest $request, Siswa $siswa): RedirectResponse
    {
        $createdCredential = null;

        DB::transaction(function () use ($request, $siswa, &$createdCredential): void {
            $siswa = Siswa::query()->lockForUpdate()->findOrFail($siswa->id);
            $status = SiswaStatus::from($request->string('status')->toString());
            $updates = ['status' => $status->value];

            if ($request->filled('student_number')) {
                $updates['nis'] = trim($request->string('student_number')->toString());
            }

            if ($request->filled('name')) {
                $updates['nama_lengkap'] = trim($request->string('name')->toString());
            }

            if ($request->filled('gender')) {
                $updates['jenis_kelamin'] = $request->string('gender')->toString();
            }

            if ($request->filled('enrolled_at')) {
                $enrolledAt = CarbonImmutable::parse($request->string('enrolled_at')->toString());
                $updates['tahun_masuk'] = $enrolledAt->year;
            }

            $siswa->update($updates);

            $user = $siswa->user;
            $account = [
                'nama' => $siswa->nama_lengkap,
                'username' => $siswa->nis,
                'email' => $request->input('email', $user?->email),
                'is_aktif' => $status === SiswaStatus::Aktif && ($user === null || $user->is_aktif || $siswa->wasChanged('status')),
            ];
            if ($user !== null) {
                $user->update($account);
            } else {
                $rawPassword = Str::password(12);
                $user = User::query()->create([
                    ...$account,
                    'password' => $rawPassword,
                    'role' => 'siswa',
                    'wajib_ganti_password' => true,
                ]);
                $siswa->update(['user_id' => $user->id]);
                $createdCredential = [
                    'nama' => $siswa->nama_lengkap,
                    'username' => $user->username,
                    'password' => $rawPassword,
                    'role' => 'siswa',
                ];
            }

            $enrollments = $siswa->kelasSiswa()
                ->whereHas('kelas.semester', fn (Builder $query): Builder => $query->where('is_aktif', true))
                ->get();
            if ($enrollments->count() > 1) {
                if ($status !== SiswaStatus::Aktif && ! $request->hasAny(['school_class_id', 'enrolled_at'])) {
                    $siswa->kelasSiswa()->whereKey($enrollments->modelKeys())->update(['status' => $status->enrollmentStatus()]);

                    return;
                }
                throw ValidationException::withMessages(['school_class_id' => 'Siswa memiliki lebih dari satu kelas pada semester aktif. Periksa keanggotaan kelas.']);
            }
            $enrollment = $enrollments->first();
            if ($enrollment !== null || $request->filled('school_class_id')) {
                $enrollmentData = ['status' => $status->enrollmentStatus()];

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
                        'status' => $status->enrollmentStatus(),
                    ]);
                }
            }
        });

        $redirect = back()->with('success', "Data siswa {$siswa->nama_lengkap} berhasil diperbarui.");

        if ($createdCredential !== null) {
            $redirect->with('credential', $createdCredential);
        }

        return $redirect;
    }

    public function resetPassword(ResetUserPasswordRequest $request, Siswa $siswa): RedirectResponse
    {
        $rawPassword = $request->filled('password') ? $request->string('password')->toString() : Str::password(12);

        $user = DB::transaction(function () use ($siswa, $rawPassword): User {
            $siswa = Siswa::query()->lockForUpdate()->findOrFail($siswa->id);
            $user = $siswa->user;

            if ($user === null) {
                $user = User::query()->create([
                    'nama' => $siswa->nama_lengkap,
                    'username' => $siswa->nis,
                    'email' => null,
                    'password' => $rawPassword,
                    'role' => 'siswa',
                    'is_aktif' => $siswa->status === SiswaStatus::Aktif->value,
                    'wajib_ganti_password' => true,
                ]);
                $siswa->update(['user_id' => $user->id]);

                return $user;
            }

            $user->forceFill([
                'password' => $rawPassword,
                'wajib_ganti_password' => true,
            ])->save();

            return $user;
        });

        return back()
            ->with('success', "Kata sandi akun {$siswa->nama_lengkap} berhasil diatur ulang.")
            ->with('credential', [
                'nama' => $siswa->nama_lengkap,
                'username' => $user->username,
                'password' => $rawPassword,
                'role' => 'siswa',
            ]);
    }

    public function destroy(Siswa $siswa): RedirectResponse
    {
        $hasAcademicHistory = $siswa->absensi()->exists()
            || $siswa->pengumpulanTugas()->exists()
            || $siswa->pengerjaanKuis()->exists();

        if ($hasAcademicHistory) {
            return back()->with('error', 'Siswa memiliki riwayat akademik dan tidak dapat dihapus.');
        }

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
