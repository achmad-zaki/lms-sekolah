<?php

use App\Enums\GradeLevel;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\Semester;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin kelas page lists, filters, creates, updates, and deletes class in database', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $activeSemester = Semester::query()->where('is_aktif', true)->firstOrFail();
    $guru = Guru::query()->firstOrFail();

    $this->get(route('admin.kelas.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('classes/index')
            ->has('classes', 8)
            ->where('summary.total', 8)
        );

    $this->post(route('admin.kelas.store'), [
        'tahun_ajaran_id' => $activeSemester->tahun_ajaran_id,
        'semester_id' => $activeSemester->id,
        'wali_kelas_id' => $guru->id,
        'kode_kelas' => 'X-C',
        'nama_kelas' => 'X-C',
        'tingkat' => GradeLevel::GradeTen->value,
        'jurusan' => 'Umum',
        'kapasitas' => 36,
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $createdClass = Kelas::query()
        ->where('semester_id', $activeSemester->id)
        ->where('kode_kelas', 'X-C')
        ->first();

    expect($createdClass)->not->toBeNull();
    expect($createdClass?->nama_kelas)->toBe('X-C');

    $this->get(route('admin.kelas.index', [
        'search' => 'X-C',
        'tingkat' => GradeLevel::GradeTen->value,
        'semester_id' => $activeSemester->id,
        'status' => 'aktif',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('classes/index')
            ->has('classes', 1)
            ->where('classes.0.kode_kelas', 'X-C')
        );

    $this->patch(route('admin.kelas.update', $createdClass->id), [
        'nama_kelas' => 'X-C Unggulan',
        'kapasitas' => 40,
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($createdClass->fresh()?->nama_kelas)->toBe('X-C Unggulan');
    expect($createdClass->fresh()?->kapasitas)->toBe(40);
    expect($createdClass->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.kelas.destroy', $createdClass->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Kelas::query()->whereKey($createdClass->id)->exists())->toBeFalse();
});

test('admin kelas validates duplicate kode per semester and blocks deleting class with students', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $existingClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();

    $this->post(route('admin.kelas.store'), [
        'tahun_ajaran_id' => $existingClass->tahun_ajaran_id,
        'semester_id' => $existingClass->semester_id,
        'kode_kelas' => $existingClass->kode_kelas,
        'nama_kelas' => 'Duplikat Kelas',
        'tingkat' => GradeLevel::GradeTen->value,
        'kapasitas' => 36,
        'is_aktif' => true,
    ])->assertSessionHasErrors('kode_kelas');

    $this->delete(route('admin.kelas.destroy', $existingClass->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Kelas::query()->whereKey($existingClass->id)->exists())->toBeTrue();
});
