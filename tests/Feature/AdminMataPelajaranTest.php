<?php

use App\Enums\KelompokMapel;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin mata pelajaran page lists, filters, creates, updates, and deletes subject in database', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.mata-pelajaran.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('subjects/index')
            ->has('subjects', 8)
            ->where('summary.total', 8)
        );

    $this->post(route('admin.mata-pelajaran.store'), [
        'kode_mapel' => 'INF-01',
        'nama_mapel' => 'Informatika',
        'kelompok' => KelompokMapel::Peminatan->value,
        'kkm' => 80,
        'deskripsi' => 'Algoritma, pemrograman, dan jaringan komputer.',
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $createdSubject = MataPelajaran::query()->where('kode_mapel', 'INF-01')->first();
    expect($createdSubject)->not->toBeNull();
    expect($createdSubject?->nama_mapel)->toBe('Informatika');
    expect($createdSubject?->kkm)->toBe(80);

    $this->get(route('admin.mata-pelajaran.index', [
        'search' => 'INF-01',
        'kelompok' => KelompokMapel::Peminatan->value,
        'status' => 'aktif',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('subjects/index')
            ->has('subjects', 1)
            ->where('subjects.0.nama_mapel', 'Informatika')
        );

    $this->patch(route('admin.mata-pelajaran.update', $createdSubject->id), [
        'nama_mapel' => 'Informatika Lanjut',
        'kkm' => 82,
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($createdSubject->fresh()?->nama_mapel)->toBe('Informatika Lanjut');
    expect($createdSubject->fresh()?->kkm)->toBe(82);
    expect($createdSubject->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.mata-pelajaran.destroy', $createdSubject->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(MataPelajaran::query()->whereKey($createdSubject->id)->exists())->toBeFalse();
});

test('admin mata pelajaran validates duplicate kode, kkm range, and blocks deleting subject with pengajaran', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $existingSubject = MataPelajaran::query()->firstOrFail();

    $this->post(route('admin.mata-pelajaran.store'), [
        'kode_mapel' => $existingSubject->kode_mapel,
        'nama_mapel' => 'Mapel Duplikat',
        'kelompok' => KelompokMapel::Umum->value,
        'kkm' => 150,
        'is_aktif' => true,
    ])->assertSessionHasErrors(['kode_mapel', 'kkm']);

    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $guru = Guru::query()->firstOrFail();

    Pengajaran::query()->create([
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $existingSubject->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);

    $this->delete(route('admin.mata-pelajaran.destroy', $existingSubject->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(MataPelajaran::query()->whereKey($existingSubject->id)->exists())->toBeTrue();
});
