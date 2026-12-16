<?php

use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin pengajaran page lists, filters, creates, updates, and deletes teaching assignment in database', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $subject = MataPelajaran::query()->firstOrFail();
    $guru = Guru::query()->firstOrFail();

    $this->get(route('admin.pengajaran.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('teaching-assignments/index')
            ->has('assignments', 0)
            ->where('summary.total', 0)
        );

    $this->post(route('admin.pengajaran.store'), [
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $subject->id,
        'guru_id' => $guru->id,
        'kkm' => 80,
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $assignment = Pengajaran::query()
        ->where('kelas_id', $activeClass->id)
        ->where('mata_pelajaran_id', $subject->id)
        ->first();

    expect($assignment)->not->toBeNull();
    expect($assignment?->kkm)->toBe(80);

    $this->get(route('admin.pengajaran.index', [
        'search' => $subject->kode_mapel,
        'kelas_id' => $activeClass->id,
        'guru_id' => $guru->id,
        'status' => 'aktif',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('teaching-assignments/index')
            ->has('assignments', 1)
            ->where('assignments.0.effective_kkm', 80)
        );

    $otherGuru = Guru::query()->whereKeyNot($guru->id)->firstOrFail();

    $this->patch(route('admin.pengajaran.update', $assignment->id), [
        'guru_id' => $otherGuru->id,
        'kkm' => null,
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($assignment->fresh()?->guru_id)->toBe($otherGuru->id);
    expect($assignment->fresh()?->kkm)->toBeNull();
    expect($assignment->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.pengajaran.destroy', $assignment->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Pengajaran::query()->whereKey($assignment->id)->exists())->toBeFalse();
});

test('admin pengajaran validates duplicate subject per class and blocks deleting assignment with materi', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $subject = MataPelajaran::query()->firstOrFail();
    $guru = Guru::query()->firstOrFail();

    $assignment = Pengajaran::query()->create([
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $subject->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);

    $this->post(route('admin.pengajaran.store'), [
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $subject->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ])->assertSessionHasErrors('mata_pelajaran_id');

    Materi::query()->create([
        'pengajaran_id' => $assignment->id,
        'judul' => 'Bab 1 Pengantar',
        'tipe' => 'teks',
        'is_dipublikasikan' => true,
    ]);

    $this->delete(route('admin.pengajaran.destroy', $assignment->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Pengajaran::query()->whereKey($assignment->id)->exists())->toBeTrue();
});
