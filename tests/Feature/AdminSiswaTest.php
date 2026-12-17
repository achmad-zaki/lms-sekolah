<?php

use App\Enums\SiswaStatus;
use App\Models\Absensi;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\SesiAbsensi;
use App\Models\Siswa;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('admin siswa page lists, filters, creates, updates, and deletes student in database', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $schoolClass = Kelas::query()
        ->aktifDiSemesterAktif()
        ->firstOrFail();

    $this->get(route('admin.siswa.index', ['page' => 2, 'per_page' => 25]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students', 5)
            ->where('pagination.current_page', 2)
            ->where('pagination.per_page', 25)
            ->where('pagination.total', 30)
        );

    $this->post(route('admin.siswa.store'), [
        'student_number' => '202699002',
        'name' => 'Aisyah Wulandari',
        'gender' => 'P',
        'email' => 'aisyah.wulandari@siswa.sekolah.sch.id',
        'school_class_id' => $schoolClass->id,
        'status' => SiswaStatus::Aktif->value,
        'enrolled_at' => now()->addDay()->toDateString(),
    ])->assertRedirect()->assertSessionHas('success');

    $createdStudent = Siswa::query()->where('nis', '202699002')->first();
    expect($createdStudent)->not->toBeNull();
    expect($createdStudent?->nama_lengkap)->toBe('Aisyah Wulandari');
    expect($createdStudent?->jenis_kelamin)->toBe('P');
    expect($createdStudent->tanggal_lahir)->toBeNull()->and($createdStudent->tempat_lahir)->toBeNull();
    expect(Hash::check($createdStudent->nis, $createdStudent->user->password))->toBeFalse();
    $oldClass = Kelas::query()->whereHas('semester', fn ($q) => $q->where('is_aktif', false))->firstOrFail();
    $history = $createdStudent->kelasSiswa()->create([
        'kelas_id' => $oldClass->id, 'tanggal_masuk' => '2025-07-01', 'status' => 'aktif',
    ]);

    $this->get(route('admin.siswa.index', ['search' => '202699002']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students', 1)
            ->where('students.0.name', 'Aisyah Wulandari')
        );

    $this->patch(route('admin.siswa.update', $createdStudent->id), [
        'name' => 'Aisyah Diperbarui',
        'school_class_id' => $schoolClass->id,
        'gender' => 'L',
        'status' => SiswaStatus::Pindah->value,
    ])->assertRedirect()->assertSessionHas('success');

    expect($createdStudent->fresh()?->nama_lengkap)->toBe('Aisyah Diperbarui');
    expect($createdStudent->fresh()?->jenis_kelamin)->toBe('L');
    expect($createdStudent->fresh()?->status)->toBe('pindah');
    expect($createdStudent->fresh()->user->is_aktif)->toBeFalse()
        ->and($history->fresh()->kelas_id)->toBe($oldClass->id)
        ->and($history->fresh()->status)->toBe('aktif')
        ->and($createdStudent->kelasSiswa()->where('kelas_id', $schoolClass->id)->value('status'))->toBe('pindah');

    $this->delete(route('admin.siswa.destroy', $createdStudent->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Siswa::query()->whereKey($createdStudent->id)->exists())->toBeFalse();
});

test('inactive student stays out of the class roster and portal until reactivated', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());
    $this->post(route('admin.siswa.store'), [
        'student_number' => 'S2026', 'name' => 'Ayu', 'gender' => 'P',
        'email' => 'ayu@example.org', 'status' => 'nonaktif',
        'school_class_id' => Kelas::query()->aktifDiSemesterAktif()->firstOrFail()->id,
        'enrolled_at' => '2026-01-01',
    ])->assertSessionHas('success');
    $student = Siswa::query()->where('nis', 'S2026')->firstOrFail();
    expect($student->user->is_aktif)->toBeFalse()
        ->and($student->kelasSiswa()->sole()->status)->toBe('keluar');
    $this->patch(route('admin.siswa.update', $student), ['status' => 'aktif'])->assertSessionHas('success');
    expect($student->fresh()->user->is_aktif)->toBeTrue()
        ->and($student->kelasSiswa()->sole()->status)->toBe('aktif');
    $student->kelasSiswa()->create([
        'kelas_id' => Kelas::query()->aktifDiSemesterAktif()->whereKeyNot($student->kelasSiswa()->sole()->kelas_id)->firstOrFail()->id,
        'tanggal_masuk' => '2026-02-01', 'status' => 'aktif',
    ]);
    $this->patch(route('admin.siswa.update', $student), ['status' => 'aktif', 'enrolled_at' => '2026-03-01'])
        ->assertSessionHasErrors('school_class_id');
    $this->patch(route('admin.siswa.update', $student), ['status' => 'nonaktif'])->assertSessionHas('success');
    expect($student->kelasSiswa()->where('status', 'aktif')->exists())->toBeFalse();
    $this->actingAs($student->fresh()->user)->get(route('siswa.dashboard'))->assertForbidden();
});

test('admin siswa validates duplicate username, inactive semester class, and blocks deleting student with academic history', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $inactiveSemesterClass = Kelas::query()
        ->whereHas('semester', fn ($query) => $query->where('is_aktif', false))
        ->firstOrFail();

    User::query()->create([
        'nama' => 'Admin Sekolah',
        'username' => '202699010',
        'email' => 'admin.test@sekolah.sch.id',
        'password' => Hash::make('secret'),
        'role' => 'admin',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);

    $this->post(route('admin.siswa.store'), [
        'student_number' => '202699010',
        'name' => 'Budi Bentrok',
        'gender' => 'L',
        'email' => 'budi.bentrok@siswa.sekolah.sch.id',
        'school_class_id' => $activeClass->id,
        'status' => SiswaStatus::Aktif->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertSessionHasErrors('student_number');

    $this->post(route('admin.siswa.store'), [
        'student_number' => '202699011',
        'name' => 'Citra Semester Lama',
        'gender' => 'P',
        'school_class_id' => $inactiveSemesterClass->id,
        'status' => SiswaStatus::Aktif->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertSessionHasErrors('school_class_id');

    $existingStudent = Siswa::query()->with('user')->firstOrFail();

    $this->post(route('admin.siswa.store'), [
        'student_number' => $existingStudent->nis,
        'name' => 'Duplikat NIS',
        'gender' => 'L',
        'email' => $existingStudent->user?->email,
        'school_class_id' => $activeClass->id,
        'status' => SiswaStatus::Aktif->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertSessionHasErrors(['student_number', 'email']);

    $this->get(route('admin.siswa.index', [
        'status' => SiswaStatus::Pindah->value,
        'class_id' => $activeClass->id,
    ]))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('students/index')
        ->where('filters.status', SiswaStatus::Pindah->value)
        ->where('filters.class_id', $activeClass->id)
    );

    $student = $existingStudent;
    $guru = Guru::query()->firstOrFail();
    $mapel = MataPelajaran::query()->firstOrFail();
    $pengajaran = Pengajaran::query()->create([
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);
    $sesi = SesiAbsensi::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'tanggal' => now()->toDateString(),
        'pertemuan_ke' => 1,
        'is_terbuka' => true,
    ]);
    Absensi::query()->create([
        'sesi_absensi_id' => $sesi->id,
        'siswa_id' => $student->id,
        'status' => 'hadir',
    ]);

    $this->delete(route('admin.siswa.destroy', $student->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Siswa::query()->whereKey($student->id)->exists())->toBeTrue();
});

test('admin can create student without email, reset password, and student can log in', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();

    $response = $this->actingAs($admin)->post(route('admin.siswa.store'), [
        'student_number' => '202688001',
        'name' => 'Bagus Tanpa Email',
        'gender' => 'L',
        'school_class_id' => $activeClass->id,
        'status' => SiswaStatus::Aktif->value,
        'enrolled_at' => now()->toDateString(),
        'password' => 'SiswaAwal123!',
    ]);

    $response->assertRedirect()->assertSessionHas('success')->assertSessionHas('credential');
    $credential = session('credential');
    expect($credential['username'])->toBe('202688001')
        ->and($credential['password'])->toBe('SiswaAwal123!')
        ->and($credential['role'])->toBe('siswa');

    $student = Siswa::query()->with('user')->where('nis', '202688001')->firstOrFail();
    expect($student->user)->not->toBeNull()
        ->and($student->user->email)->toBeNull()
        ->and($student->user->wajib_ganti_password)->toBeTrue();

    $this->post(route('logout'));

    $this->post(route('login.store'), [
        'username' => '202688001',
        'password' => 'SiswaAwal123!',
    ])->assertRedirect(route('password.force'));

    $this->put(route('password.force.update'), [
        'password' => 'SiswaBaru999!',
        'password_confirmation' => 'SiswaBaru999!',
    ])->assertRedirect(route('dashboard'));

    $this->get(route('siswa.dashboard'))->assertOk();

    $this->post(route('logout'));
    $this->actingAs($admin)->post(route('admin.siswa.reset-password', $student->id))
        ->assertRedirect()
        ->assertSessionHas('success')
        ->assertSessionHas('credential');

    $resetCredential = session('credential');
    expect($student->user->fresh()->wajib_ganti_password)->toBeTrue();

    $this->post(route('logout'));
    $this->post(route('login.store'), [
        'username' => $resetCredential['username'],
        'password' => $resetCredential['password'],
    ])->assertRedirect(route('password.force'));
});
