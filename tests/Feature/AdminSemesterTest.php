<?php

use App\Enums\JenisSemester;
use App\Models\Semester;
use App\Models\TahunAjaran;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin semester page lists, filters, creates, updates active semester exclusively, and deletes', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $activeGenap = Semester::query()->where('is_aktif', true)->firstOrFail();

    $newYear = TahunAjaran::query()->create([
        'nama' => '2026/2027',
        'tanggal_mulai' => '2026-07-13',
        'tanggal_selesai' => '2027-06-18',
        'is_aktif' => false,
    ]);

    $this->get(route('admin.semester.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('semesters/index')
            ->has('semesters', 2)
            ->where('summary.total', 2)
        );

    $this->post(route('admin.semester.store'), [
        'tahun_ajaran_id' => $newYear->id,
        'jenis' => JenisSemester::Ganjil->value,
        'tanggal_mulai' => '2026-07-13',
        'tanggal_selesai' => '2026-12-18',
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $createdSemester = Semester::query()
        ->where('tahun_ajaran_id', $newYear->id)
        ->where('jenis', JenisSemester::Ganjil->value)
        ->first();

    expect($createdSemester)->not->toBeNull();
    expect($createdSemester?->is_aktif)->toBeTrue();
    expect($activeGenap->fresh()?->is_aktif)->toBeFalse();

    $this->get(route('admin.semester.index', [
        'tahun_ajaran_id' => $newYear->id,
        'jenis' => JenisSemester::Ganjil->value,
        'status' => 'aktif',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('semesters/index')
            ->has('semesters', 1)
            ->where('semesters.0.tahun_ajaran_nama', '2026/2027')
        );

    $this->patch(route('admin.semester.update', $createdSemester->id), [
        'jenis' => JenisSemester::Genap->value,
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($createdSemester->fresh()?->jenis)->toBe('genap');
    expect($createdSemester->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.semester.destroy', $createdSemester->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Semester::query()->whereKey($createdSemester->id)->exists())->toBeFalse();
});

test('admin semester validates composite unique per academic year, date order, and blocks deleting semester with kelas', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $existingSemester = Semester::query()->where('is_aktif', true)->firstOrFail();

    $this->post(route('admin.semester.store'), [
        'tahun_ajaran_id' => $existingSemester->tahun_ajaran_id,
        'jenis' => $existingSemester->jenis,
        'tanggal_mulai' => '2026-07-13',
        'tanggal_selesai' => '2026-07-01',
        'is_aktif' => false,
    ])->assertSessionHasErrors(['jenis', 'tanggal_selesai']);

    $this->delete(route('admin.semester.destroy', $existingSemester->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Semester::query()->whereKey($existingSemester->id)->exists())->toBeTrue();
});
