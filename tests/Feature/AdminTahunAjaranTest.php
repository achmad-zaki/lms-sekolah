<?php

use App\Models\TahunAjaran;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin tahun ajaran page lists, filters, creates, updates active year exclusively, and deletes', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $existingYear = TahunAjaran::query()->where('nama', '2025/2026')->firstOrFail();
    expect($existingYear->is_aktif)->toBeTrue();

    $this->get(route('admin.tahun-ajaran.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('academic-years/index')
            ->has('academicYears', 1)
            ->where('summary.total', 1)
        );

    $this->post(route('admin.tahun-ajaran.store'), [
        'nama' => '2026/2027',
        'tanggal_mulai' => '2026-07-13',
        'tanggal_selesai' => '2027-06-18',
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $newYear = TahunAjaran::query()->where('nama', '2026/2027')->first();
    expect($newYear)->not->toBeNull();
    expect($newYear?->is_aktif)->toBeTrue();
    expect($existingYear->fresh()?->is_aktif)->toBeFalse();

    $this->get(route('admin.tahun-ajaran.index', [
        'search' => '2026/2027',
        'status' => 'aktif',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('academic-years/index')
            ->has('academicYears', 1)
            ->where('academicYears.0.nama', '2026/2027')
        );

    $this->patch(route('admin.tahun-ajaran.update', $newYear->id), [
        'nama' => '2026/2027 Revisi',
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($newYear->fresh()?->nama)->toBe('2026/2027 Revisi');
    expect($newYear->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.tahun-ajaran.destroy', $newYear->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(TahunAjaran::query()->whereKey($newYear->id)->exists())->toBeFalse();
});

test('admin tahun ajaran validates unique name, date order, and blocks deleting year with semester or kelas', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $existingYear = TahunAjaran::query()->where('nama', '2025/2026')->firstOrFail();

    $this->post(route('admin.tahun-ajaran.store'), [
        'nama' => '2025/2026',
        'tanggal_mulai' => '2026-07-13',
        'tanggal_selesai' => '2026-07-01',
        'is_aktif' => false,
    ])->assertSessionHasErrors(['nama', 'tanggal_selesai']);

    $this->delete(route('admin.tahun-ajaran.destroy', $existingYear->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(TahunAjaran::query()->whereKey($existingYear->id)->exists())->toBeTrue();
});
