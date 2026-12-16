<?php

use App\Enums\HariPelajaran;
use App\Models\Guru;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('admin jadwal pelajaran page lists, filters, creates, updates, and deletes schedule', function () {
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

    $this->get(route('admin.jadwal-pelajaran.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('schedules/index')
            ->has('schedules', 0)
            ->where('summary.total', 0)
        );

    $this->post(route('admin.jadwal-pelajaran.store'), [
        'pengajaran_id' => $assignment->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '07:30',
        'jam_selesai' => '09:00',
        'ruangan' => 'R. 101',
    ])->assertRedirect()->assertSessionHas('success');

    $schedule = JadwalPelajaran::query()->where('pengajaran_id', $assignment->id)->first();
    expect($schedule)->not->toBeNull();
    expect($schedule?->ruangan)->toBe('R. 101');

    $this->get(route('admin.jadwal-pelajaran.index', [
        'search' => '101',
        'hari' => HariPelajaran::Senin->value,
        'kelas_id' => $activeClass->id,
        'guru_id' => $guru->id,
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('schedules/index')
            ->has('schedules', 1)
            ->where('schedules.0.jam_mulai', '07:30')
        );

    $this->patch(route('admin.jadwal-pelajaran.update', $schedule->id), [
        'pengajaran_id' => $assignment->id,
        'hari' => HariPelajaran::Selasa->value,
        'jam_mulai' => '09:15',
        'jam_selesai' => '10:45',
        'ruangan' => 'Lab IPA',
    ])->assertRedirect()->assertSessionHas('success');

    expect($schedule->fresh()?->hari)->toBe('selasa');
    expect($schedule->fresh()?->ruangan)->toBe('Lab IPA');

    $this->delete(route('admin.jadwal-pelajaran.destroy', $schedule->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(JadwalPelajaran::query()->whereKey($schedule->id)->exists())->toBeFalse();
});

test('admin jadwal pelajaran rejects invalid time range and overlapping schedules for same class or teacher', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $classes = Kelas::query()->aktifDiSemesterAktif()->take(2)->get();
    $subjects = MataPelajaran::query()->take(2)->get();
    $gurus = Guru::query()->take(2)->get();

    $assignment1 = Pengajaran::query()->create([
        'kelas_id' => $classes[0]->id,
        'mata_pelajaran_id' => $subjects[0]->id,
        'guru_id' => $gurus[0]->id,
        'is_aktif' => true,
    ]);

    $assignmentSameClass = Pengajaran::query()->create([
        'kelas_id' => $classes[0]->id,
        'mata_pelajaran_id' => $subjects[1]->id,
        'guru_id' => $gurus[1]->id,
        'is_aktif' => true,
    ]);

    $assignmentSameTeacher = Pengajaran::query()->create([
        'kelas_id' => $classes[1]->id,
        'mata_pelajaran_id' => $subjects[1]->id,
        'guru_id' => $gurus[0]->id,
        'is_aktif' => true,
    ]);

    JadwalPelajaran::query()->create([
        'pengajaran_id' => $assignment1->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '07:30',
        'jam_selesai' => '09:00',
    ]);

    $this->post(route('admin.jadwal-pelajaran.store'), [
        'pengajaran_id' => $assignmentSameClass->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '10:00',
        'jam_selesai' => '09:00',
    ])->assertSessionHasErrors('jam_selesai');

    $this->post(route('admin.jadwal-pelajaran.store'), [
        'pengajaran_id' => $assignmentSameClass->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '08:00',
        'jam_selesai' => '09:30',
    ])->assertSessionHasErrors('jam_mulai');

    $this->post(route('admin.jadwal-pelajaran.store'), [
        'pengajaran_id' => $assignmentSameTeacher->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '08:30',
        'jam_selesai' => '10:00',
    ])->assertSessionHasErrors('jam_mulai');

    $this->post(route('admin.jadwal-pelajaran.store'), [
        'pengajaran_id' => $assignmentSameClass->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '07:00',
        'jam_selesai' => '07:30',
    ])->assertSessionHas('success');

    $oldClass = Kelas::query()->whereHas('semester', fn ($q) => $q->where('is_aktif', false))->firstOrFail();
    $oldAssignment = $assignmentSameTeacher->replicate();
    $oldAssignment->kelas_id = $oldClass->id;
    $oldAssignment->save();
    $this->post(route('admin.jadwal-pelajaran.store'), [
        'pengajaran_id' => $oldAssignment->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '08:30',
        'jam_selesai' => '10:00',
    ])->assertSessionHas('success');
});
