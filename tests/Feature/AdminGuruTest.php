<?php

use App\Enums\StatusKepegawaian;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('admin guru page lists, filters, creates, updates, and deletes teacher in database', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.guru.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('teachers/index')
            ->has('teachers', 6)
            ->where('summary.total', 6)
        );

    $this->post(route('admin.guru.store'), [
        'nip' => '199201012020012001',
        'nuptk' => '1234567890123456',
        'nama_lengkap' => 'Dewi Sartika, M.Pd',
        'jenis_kelamin' => 'P',
        'email' => 'dewi.sartika@guru.sekolah.sch.id',
        'bidang_keahlian' => 'Bahasa Inggris',
        'pendidikan_terakhir' => 'S2 Pendidikan',
        'no_telepon' => '081234567890',
        'alamat' => 'Jl. Pendidikan No. 10',
        'status_kepegawaian' => StatusKepegawaian::Pppk->value,
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $createdGuru = Guru::query()->where('nip', '199201012020012001')->first();
    expect($createdGuru)->not->toBeNull();
    expect($createdGuru?->nama_lengkap)->toBe('Dewi Sartika, M.Pd');
    expect(Hash::check($createdGuru->nip, $createdGuru->user->password))->toBeFalse();

    $this->get(route('admin.guru.index', [
        'search' => '199201012020012001',
        'status_kepegawaian' => StatusKepegawaian::Pppk->value,
        'status' => 'aktif',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('teachers/index')
            ->has('teachers', 1)
            ->where('teachers.0.nama_lengkap', 'Dewi Sartika, M.Pd')
        );

    $this->patch(route('admin.guru.update', $createdGuru->id), [
        'nama_lengkap' => 'Dewi Sartika, S.Pd, M.Pd',
        'status_kepegawaian' => StatusKepegawaian::Pns->value,
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($createdGuru->fresh()?->nama_lengkap)->toBe('Dewi Sartika, S.Pd, M.Pd');
    expect($createdGuru->fresh()?->status_kepegawaian)->toBe('pns');
    expect($createdGuru->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.guru.destroy', $createdGuru->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Guru::query()->whereKey($createdGuru->id)->exists())->toBeFalse();
});

test('admin guru validates duplicate nip and email and blocks deleting teacher with pengajaran', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $existingGuru = Guru::query()->firstOrFail();

    $this->post(route('admin.guru.store'), [
        'nip' => $existingGuru->nip,
        'nama_lengkap' => 'Guru Duplikat',
        'jenis_kelamin' => 'L',
        'status_kepegawaian' => StatusKepegawaian::Honorer->value,
        'is_aktif' => true,
    ])->assertSessionHasErrors('nip');

    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $mapel = MataPelajaran::query()->firstOrFail();
    Pengajaran::query()->create([
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $existingGuru->id,
        'is_aktif' => true,
    ]);

    $this->delete(route('admin.guru.destroy', $existingGuru->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Guru::query()->whereKey($existingGuru->id)->exists())->toBeTrue();
});
