<?php

use App\Enums\StudentStatus;
use App\Models\Kelas;
use App\Models\Siswa;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin siswa page lists, filters, creates, updates, and deletes student in database', function () {
    $this->seed(LmsDataSeeder::class);

    $schoolClass = Kelas::query()
        ->whereHas('semester', fn ($query) => $query->where('jenis', 'genap'))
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
        'status' => StudentStatus::Active->value,
        'enrolled_at' => now()->addDay()->toDateString(),
    ])->assertRedirect()->assertSessionHas('success');

    $createdStudent = Siswa::query()->where('nis', '202699002')->first();
    expect($createdStudent)->not->toBeNull();
    expect($createdStudent?->nama_lengkap)->toBe('Aisyah Wulandari');
    expect($createdStudent?->jenis_kelamin)->toBe('P');

    $this->get(route('admin.siswa.index', ['search' => '202699002']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students', 1)
            ->where('students.0.name', 'Aisyah Wulandari')
        );

    $this->patch(route('admin.siswa.update', $createdStudent->id), [
        'name' => 'Aisyah Diperbarui',
        'gender' => 'L',
        'status' => StudentStatus::Pending->value,
    ])->assertRedirect()->assertSessionHas('success');

    expect($createdStudent->fresh()?->nama_lengkap)->toBe('Aisyah Diperbarui');
    expect($createdStudent->fresh()?->jenis_kelamin)->toBe('L');
    expect($createdStudent->fresh()?->status)->toBe('pindah');

    $this->delete(route('admin.siswa.destroy', $createdStudent->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Siswa::query()->whereKey($createdStudent->id)->exists())->toBeFalse();
});
