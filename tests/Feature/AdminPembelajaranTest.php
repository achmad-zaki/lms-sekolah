<?php

use App\Enums\TipeMateri;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\Kuis;
use App\Models\MataPelajaran;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PengumpulanTugas;
use App\Models\Siswa;
use App\Models\Tugas;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

function createPembelajaranAssignment(): Pengajaran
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

test('admin materi CRUD works end to end', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $assignment = createPembelajaranAssignment();

    $this->get(route('admin.materi.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('materials/index'));

    $this->post(route('admin.materi.store'), [
        'pengajaran_id' => $assignment->id,
        'judul' => 'Bab 1 Pengantar Aljabar',
        'deskripsi' => 'Materi pengantar kelas X.',
        'tipe' => TipeMateri::Dokumen->value,
        'tautan_eksternal' => 'https://example.com/materi',
        'urutan' => 1,
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $materi = Materi::query()->where('judul', 'Bab 1 Pengantar Aljabar')->firstOrFail();

    $this->patch(route('admin.materi.update', $materi->id), [
        'judul' => 'Bab 1 Aljabar Lanjut',
        'is_dipublikasikan' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($materi->fresh()?->judul)->toBe('Bab 1 Aljabar Lanjut');
    expect($materi->fresh()?->is_dipublikasikan)->toBeFalse();

    $this->delete(route('admin.materi.destroy', $materi->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Materi::query()->whereKey($materi->id)->exists())->toBeFalse();
});

test('admin tugas CRUD works and blocks deleting task with student submissions', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $assignment = createPembelajaranAssignment();

    $this->get(route('admin.tugas.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('assignments/index'));

    $this->post(route('admin.tugas.store'), [
        'pengajaran_id' => $assignment->id,
        'judul' => 'Tugas Harian 1',
        'instruksi' => 'Kerjakan soal nomor 1-10.',
        'bobot_nilai' => 30,
        'nilai_maksimal' => 100,
        'batas_pengumpulan' => now()->addDays(5)->toDateString(),
        'izinkan_terlambat' => true,
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $tugas = Tugas::query()->where('judul', 'Tugas Harian 1')->firstOrFail();

    $this->patch(route('admin.tugas.update', $tugas->id), [
        'judul' => 'Tugas Harian 1 Revisi',
        'is_dipublikasikan' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($tugas->fresh()?->judul)->toBe('Tugas Harian 1 Revisi');

    $student = Siswa::query()->firstOrFail();
    PengumpulanTugas::query()->create([
        'tugas_id' => $tugas->id,
        'siswa_id' => $student->id,
        'waktu_pengumpulan' => now(),
        'status' => 'dinilai',
        'nilai' => 90,
        'dinilai_oleh' => $assignment->guru_id,
        'waktu_dinilai' => now(),
    ]);

    $this->patch(route('admin.tugas.update', $tugas), [
        'nilai_maksimal' => 50, 'is_dipublikasikan' => true,
    ])->assertSessionHasErrors('nilai_maksimal');
    expect($tugas->fresh()->nilai_maksimal)->toBe(100);

    $this->delete(route('admin.tugas.destroy', $tugas->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Tugas::query()->whereKey($tugas->id)->exists())->toBeTrue();
});

test('admin kuis CRUD works and blocks deleting quiz with attempts', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $assignment = createPembelajaranAssignment();

    $this->get(route('admin.kuis.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('quizzes/index'));

    $this->post(route('admin.kuis.store'), [
        'pengajaran_id' => $assignment->id,
        'judul' => 'Kuis Bab 1',
        'durasi_menit' => 45,
        'waktu_mulai' => now()->toDateString(),
        'waktu_selesai' => now()->addDays(3)->toDateString(),
        'acak_soal' => true,
        'tampilkan_nilai' => true,
        'maksimal_percobaan' => 2,
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $kuis = Kuis::query()->where('judul', 'Kuis Bab 1')->firstOrFail();

    $this->patch(route('admin.kuis.update', $kuis->id), [
        'judul' => 'Ujian Bab 1',
        'durasi_menit' => 60,
        'is_dipublikasikan' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($kuis->fresh()?->judul)->toBe('Ujian Bab 1');
    expect($kuis->fresh()?->durasi_menit)->toBe(60);

    $student = Siswa::query()->firstOrFail();
    PengerjaanKuis::query()->create([
        'kuis_id' => $kuis->id,
        'siswa_id' => $student->id,
        'percobaan_ke' => 1,
        'waktu_mulai' => now(),
        'waktu_selesai' => now()->addMinutes(20),
        'status' => 'dinilai',
        'nilai_akhir' => 88.5,
    ]);

    $other = $assignment->replicate();
    $other->kelas_id = Kelas::query()->whereKeyNot($assignment->kelas_id)->firstOrFail()->id;
    $other->save();
    $this->patch(route('admin.kuis.update', $kuis), [
        'pengajaran_id' => $other->id, 'is_dipublikasikan' => true,
    ])->assertSessionHasErrors('pengajaran_id');
    expect($kuis->fresh()->pengajaran_id)->toBe($assignment->id);
    $this->delete(route('admin.kuis.destroy', $kuis->id))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Kuis::query()->whereKey($kuis->id)->exists())->toBeTrue();
});

test('admin penilaian monitoring lists both tugas and kuis grades', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $assignment = createPembelajaranAssignment();
    $student = Siswa::query()->firstOrFail();

    $tugas = Tugas::query()->create([
        'pengajaran_id' => $assignment->id,
        'judul' => 'Tugas Evaluasi',
        'bobot_nilai' => 50,
        'nilai_maksimal' => 100,
        'batas_pengumpulan' => now()->addDay(),
        'is_dipublikasikan' => true,
    ]);

    PengumpulanTugas::query()->create([
        'tugas_id' => $tugas->id,
        'siswa_id' => $student->id,
        'waktu_pengumpulan' => now(),
        'status' => 'dinilai',
        'nilai' => 92,
        'dinilai_oleh' => $assignment->guru_id,
        'waktu_dinilai' => now(),
    ]);

    $kuis = Kuis::query()->create([
        'pengajaran_id' => $assignment->id,
        'judul' => 'Kuis Evaluasi',
        'durasi_menit' => 30,
        'is_dipublikasikan' => true,
    ]);

    PengerjaanKuis::query()->create([
        'kuis_id' => $kuis->id,
        'siswa_id' => $student->id,
        'percobaan_ke' => 1,
        'waktu_mulai' => now(),
        'waktu_selesai' => now()->addMinutes(15),
        'status' => 'selesai',
        'nilai_akhir' => null,
    ]);

    $this->get(route('admin.penilaian.index', ['sumber' => 'tugas', 'status' => 'dinilai']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('grades/index')
            ->has('grades', 1)
            ->where('summary.total', 2)
            ->where('summary.graded', 1)
            ->where('summary.ungraded', 1)
            ->where('grades.0.judul', 'Tugas Evaluasi')
        );

    $this->get(route('admin.penilaian.index', ['sumber' => 'kuis', 'status' => 'belum_dinilai']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('grades/index')
            ->has('grades', 1)
            ->where('grades.0.judul', 'Kuis Evaluasi')
        );
});
