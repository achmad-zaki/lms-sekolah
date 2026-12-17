<?php

use App\Enums\TargetPengumuman;
use App\Models\Kelas;
use App\Models\Pengumuman;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin pengumuman CRUD and filtering work end to end', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();

    $this->get(route('admin.pengumuman.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('announcements/index'));

    $this->post(route('admin.pengumuman.store'), [
        'judul' => 'Jadwal UAS Semester Genap',
        'isi' => 'Pelaksanaan ujian dimulai pekan depan.',
        'target_role' => TargetPengumuman::Siswa->value,
        'kelas_id' => $activeClass->id,
        'is_disematkan' => true,
        'tanggal_publikasi' => '2026-12-16 08:00',
    ])->assertRedirect()->assertSessionHas('success');

    $pengumuman = Pengumuman::query()
        ->where('judul', 'Jadwal UAS Semester Genap')
        ->firstOrFail();

    expect($pengumuman->pembuat_id)->toBe($admin->id);
    expect($pengumuman->is_disematkan)->toBeTrue();
    $this->assertDatabaseHas('pengumuman', [
        'id' => $pengumuman->id,
        'tanggal_publikasi' => '2026-12-16 01:00:00',
    ]);

    $this->get(route('admin.pengumuman.index', ['target_role' => TargetPengumuman::Siswa->value]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('announcements/index')
            ->has('announcements', 1)
            ->where('announcements.0.tanggal_publikasi', '2026-12-16 08:00')
        );

    $this->patch(route('admin.pengumuman.update', $pengumuman->id), [
        'judul' => 'Jadwal UAS Revisi',
        'isi' => 'Jadwal diperbarui.',
        'target_role' => TargetPengumuman::Semua->value,
        'kelas_id' => null,
        'is_disematkan' => false,
        'tanggal_publikasi' => '2026-12-17 00:30',
    ])->assertRedirect()->assertSessionHas('success');

    $updated = $pengumuman->fresh();
    expect($updated?->judul)->toBe('Jadwal UAS Revisi');
    expect($updated?->target_role)->toBe(TargetPengumuman::Semua->value);
    expect($updated?->kelas_id)->toBeNull();
    expect($updated?->is_disematkan)->toBeFalse();
    $this->assertDatabaseHas('pengumuman', [
        'id' => $pengumuman->id,
        'tanggal_publikasi' => '2026-12-16 17:30:00',
    ]);

    $this->delete(route('admin.pengumuman.destroy', $pengumuman->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Pengumuman::query()->find($pengumuman->id))->toBeNull();
});

test('non admin cannot access admin pengumuman routes', function () {
    $siswaUser = User::query()->create([
        'nama' => 'Siswa Uji',
        'username' => 'siswa.uji.pengumuman',
        'email' => 'siswa.uji.pengumuman@example.com',
        'password' => bcrypt('password'),
        'role' => 'siswa',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);
    $this->actingAs($siswaUser);

    $this->get(route('admin.pengumuman.index'))->assertForbidden();
});
