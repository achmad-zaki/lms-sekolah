<?php

use App\Enums\StatusAbsensi;
use App\Models\Absensi;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\KelasSiswa;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\SesiAbsensi;
use App\Models\Siswa;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

function createAbsensiAssignment(): Pengajaran
{
    $activeClass = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $subject = MataPelajaran::query()->firstOrFail();
    $guru = Guru::query()->firstOrFail();

    return Pengajaran::query()->create([
        'kelas_id' => $activeClass->id,
        'mata_pelajaran_id' => $subject->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);
}

test('admin sesi absensi CRUD and duplicate protection work', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $assignment = createAbsensiAssignment();

    $this->get(route('admin.absensi.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('attendance/index'));

    $this->post(route('admin.absensi.store'), [
        'pengajaran_id' => $assignment->id,
        'tanggal' => '2026-12-16',
        'pertemuan_ke' => 1,
        'materi_bahasan' => 'Pengantar Eksponen',
        'is_terbuka' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $sesi = SesiAbsensi::query()
        ->where('pengajaran_id', $assignment->id)
        ->where('pertemuan_ke', 1)
        ->firstOrFail();

    $this->post(route('admin.absensi.store'), [
        'pengajaran_id' => $assignment->id,
        'tanggal' => '2026-12-16',
        'pertemuan_ke' => 1,
        'materi_bahasan' => 'Duplikat Pertemuan',
        'is_terbuka' => true,
    ])->assertSessionHasErrors('pertemuan_ke');

    $this->patch(route('admin.absensi.update', $sesi->id), [
        'pengajaran_id' => $assignment->id,
        'tanggal' => '2026-12-16',
        'pertemuan_ke' => 2,
        'materi_bahasan' => 'Persamaan Eksponen',
        'is_terbuka' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($sesi->fresh()?->pertemuan_ke)->toBe(2);
    expect($sesi->fresh()?->materi_bahasan)->toBe('Persamaan Eksponen');
    expect($sesi->fresh()?->is_terbuka)->toBeFalse();

    $this->delete(route('admin.absensi.destroy', $sesi->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(SesiAbsensi::query()->find($sesi->id))->toBeNull();
});

test('admin can record student attendance and session with records cannot be deleted', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $assignment = createAbsensiAssignment();
    $enrolledStudent = KelasSiswa::query()
        ->where('kelas_id', $assignment->kelas_id)
        ->where('status', 'aktif')
        ->firstOrFail();

    $otherStudent = Siswa::query()
        ->where('id', '!=', $enrolledStudent->siswa_id)
        ->whereDoesntHave('kelasSiswa', fn ($q) => $q->where('kelas_id', $assignment->kelas_id))
        ->first();

    $sesi = SesiAbsensi::query()->create([
        'pengajaran_id' => $assignment->id,
        'tanggal' => '2026-12-16',
        'pertemuan_ke' => 1,
        'materi_bahasan' => 'Pertemuan Pertama',
        'is_terbuka' => true,
    ]);

    $this->get(route('admin.absensi.show', $sesi->id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('attendance/show')
            ->has('students')
        );

    $this->put(route('admin.absensi.kehadiran', $sesi->id), [
        'records' => [
            [
                'siswa_id' => $enrolledStudent->siswa_id,
                'status' => StatusAbsensi::Izin->value,
                'keterangan' => 'Acara keluarga',
            ],
        ],
    ])->assertRedirect()->assertSessionHas('success');

    $record = Absensi::query()
        ->where('sesi_absensi_id', $sesi->id)
        ->where('siswa_id', $enrolledStudent->siswa_id)
        ->firstOrFail();

    expect($record->status)->toBe(StatusAbsensi::Izin->value);
    $otherClass = Kelas::query()->whereKeyNot($assignment->kelas_id)->firstOrFail();
    $this->patch(route('admin.pengajaran.update', $assignment), [
        'kelas_id' => $otherClass->id, 'is_aktif' => true,
    ])->assertSessionHasErrors('kelas_id');
    $other = $assignment->replicate();
    $other->kelas_id = $otherClass->id;
    $other->save();
    $this->patch(route('admin.absensi.update', $sesi), [
        'pengajaran_id' => $other->id, 'tanggal' => '2026-12-16', 'pertemuan_ke' => 1, 'is_terbuka' => true,
    ])->assertSessionHasErrors('pengajaran_id');
    expect($sesi->fresh()->pengajaran_id)->toBe($assignment->id);
    expect($record->keterangan)->toBe('Acara keluarga');
    expect($record->dicatat_oleh)->toBe($admin->id);

    if ($otherStudent !== null) {
        $this->put(route('admin.absensi.kehadiran', $sesi->id), [
            'records' => [
                [
                    'siswa_id' => $otherStudent->id,
                    'status' => StatusAbsensi::Hadir->value,
                    'keterangan' => null,
                ],
            ],
        ])->assertSessionHasErrors('records.0.siswa_id');
    }

    $this->delete(route('admin.absensi.destroy', $sesi->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(SesiAbsensi::query()->find($sesi->id))->not->toBeNull();
});

test('non admin cannot access admin absensi routes', function () {
    $guruUser = User::query()->create([
        'nama' => 'Guru Uji',
        'username' => 'guru.uji.absensi',
        'email' => 'guru.uji.absensi@example.com',
        'password' => bcrypt('password'),
        'role' => 'guru',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);
    $this->actingAs($guruUser);

    $this->get(route('admin.absensi.index'))->assertForbidden();
});
