<?php

use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\Siswa;
use App\Models\Tugas;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('teacher publishes, student submits, and teacher grades within the same class', function () {
    $this->seed(LmsDataSeeder::class);
    $teacher = User::query()->create([
        'nama' => 'Guru', 'username' => 'guru-portal', 'password' => 'test-secret',
        'role' => 'guru', 'is_aktif' => true, 'wajib_ganti_password' => false,
    ]);
    $guru = Guru::query()->firstOrFail();
    $guru->update(['user_id' => $teacher->id]);
    $kelas = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $subject = MataPelajaran::query()->firstOrFail();
    $teaching = Pengajaran::query()->create([
        'kelas_id' => $kelas->id, 'guru_id' => $guru->id, 'mata_pelajaran_id' => $subject->id,
        'is_aktif' => true,
    ]);
    $student = $kelas->siswa()->where('siswa.status', 'aktif')->firstOrFail();
    $outsider = Siswa::query()->where('status', 'aktif')->whereDoesntHave('kelas', fn ($q) => $q->whereKey($kelas->id))->firstOrFail();
    foreach ([$student, $outsider] as $siswa) {
        $siswa->user->update(['wajib_ganti_password' => false, 'is_aktif' => true]);
    }
    $this->actingAs($teacher)->get(route('guru.dashboard'))->assertInertia(fn (Assert $page) => $page
        ->component('portal/index')->where('classes.0.id', $teaching->id));
    $this->post(route('guru.materi.store', $teaching), ['judul' => 'Materi latihan', 'deskripsi' => 'Cara mengerjakan.'])
        ->assertSessionHas('success');
    $this->post(route('guru.absensi.store'), [
        'pengajaran_id' => $teaching->id, 'tanggal' => today()->toDateString(), 'pertemuan_ke' => 1, 'is_terbuka' => true,
    ])->assertSessionHas('success');
    $session = $teaching->sesiAbsensi()->sole();
    $this->get(route('guru.kelas.show', ['pengajaran' => $teaching, 'session' => $session->id]))
        ->assertInertia(fn (Assert $page) => $page->where('attendanceForm.session', $session->id)->has('attendanceForm.students'));
    $attendance = route('guru.absensi.kehadiran', $session);
    $this->put($attendance, ['records' => [['siswa_id' => $outsider->id, 'status' => 'hadir']]])
        ->assertSessionHasErrors('records.0.siswa_id');
    $this->put($attendance, ['records' => [['siswa_id' => $student->id, 'status' => 'hadir']]])
        ->assertSessionHas('success');
    $this->post(route('guru.tugas.store', $teaching), [
        'judul' => 'Jawaban latihan', 'batas_pengumpulan' => now()->addDay()->toISOString(),
    ])->assertSessionHas('success');
    $task = Tugas::query()->sole();
    $classroom = route('siswa.kelas.show', $teaching);
    $submit = route('siswa.pengumpulan-tugas.store', $task);
    $this->actingAs($outsider->user)->get($classroom)->assertNotFound();
    $this->post($submit, ['catatan_siswa' => 'Tidak boleh'])->assertNotFound();
    $this->actingAs($student->user)->get($classroom)->assertInertia(fn (Assert $page) => $page
        ->component('portal/classroom')->where('classroom.id', $teaching->id)->where('classroom.mataPelajaran.nama_mapel', $subject->nama_mapel)
        ->where('materials.0.judul', 'Materi latihan')
        ->where('attendance.0.status', 'hadir')
        ->where('tasks.0.judul', 'Jawaban latihan')->has('tasks.0.pengumpulan_tugas', 0));
    $this->from($classroom)->post($submit, ['catatan_siswa' => 'Jawaban pertama'])->assertSessionHas('success');
    $this->post($submit, ['catatan_siswa' => 'Tidak boleh tertimpa'])->assertSessionHasErrors('catatan_siswa');
    $answer = $task->pengumpulanTugas()->sole();
    expect($answer->catatan_siswa)->toBe('Jawaban pertama');
    $grade = route('guru.pengumpulan-tugas.update', $answer);
    $this->actingAs($teacher)->patch($grade, ['nilai' => 101])->assertSessionHasErrors('nilai');
    $this->patch($grade, ['nilai' => 86, 'umpan_balik' => 'Baik'])->assertSessionHas('success');
    $this->actingAs($student->user)->get($classroom)->assertInertia(fn (Assert $page) => $page
        ->where('tasks.0.pengumpulan_tugas.0.nilai', '86.00')->where('tasks.0.pengumpulan_tugas.0.umpan_balik', 'Baik'));

    $this->actingAs($teacher)->post(route('guru.kuis.store', $teaching), [
        'judul' => 'Kuis latihan', 'durasi_menit' => 10,
        'questions' => [['pertanyaan' => '2 + 2?', 'choices' => ['2', '3', '4', '5'], 'correct' => 2]],
    ])->assertSessionHas('success');
    $quiz = $teaching->kuis()->sole();
    $start = route('siswa.pengerjaan-kuis.store', $quiz);
    $this->actingAs($student->user)->post($start)->assertRedirect();
    $attempt = $quiz->pengerjaanKuis()->sole();
    $show = route('siswa.pengerjaan-kuis.show', $attempt);
    $submitQuiz = route('siswa.pengerjaan-kuis.update', $attempt);
    $this->post($start)->assertRedirect($show);
    $this->get($show)->assertInertia(fn (Assert $page) => $page
        ->component('portal/quiz')->where('open', true)
        ->missing('questions.0.pilihan_jawaban.2.is_benar'));
    $question = $quiz->soal()->sole();
    $choice = $question->pilihanJawaban()->where('is_benar', true)->sole();
    $this->actingAs($outsider->user)->patch($submitQuiz, ['answers' => [$question->id => $choice->id]])->assertNotFound();
    $this->actingAs($student->user)->patch($submitQuiz, ['answers' => [$question->id => 99999]])->assertSessionHasErrors('answers');
    $this->patch($submitQuiz, ['answers' => [$question->id => $choice->id]])->assertRedirect($show);
    expect($attempt->fresh()->nilai_akhir)->toBe('100.00');
    $this->post($start)->assertSessionHasErrors('quiz');
    $this->patch($submitQuiz, ['answers' => [$question->id => $choice->id]])->assertSessionHasErrors('answers');

    $quiz->update(['maksimal_percobaan' => 2]);
    $this->post($start)->assertRedirect();
    $secondAttempt = $quiz->pengerjaanKuis()->where('percobaan_ke', 2)->sole();
    $this->travel(11)->minutes();
    $this->patch(route('siswa.pengerjaan-kuis.update', $secondAttempt), ['answers' => [$question->id => $choice->id]])
        ->assertSessionHasErrors('answers');
    expect($secondAttempt->jawabanKuis()->count())->toBe(0);
});

test('retired payment paths cannot accept submissions', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->sole();
    $this->actingAs($admin)->get('/payments')->assertNotFound();
    $this->post('/payments')->assertNotFound();
});
