<?php

use App\Enums\HariPelajaran;
use App\Enums\StatusAbsensi;
use App\Models\Absensi;
use App\Models\Guru;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\Kuis;
use App\Models\MataPelajaran;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PengumpulanTugas;
use App\Models\Pengumuman;
use App\Models\SesiAbsensi;
use App\Models\Siswa;
use App\Models\Tugas;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('student dashboard returns accurate profile, metrics, schedule, tasks, quizzes, attendance, and announcements', function () {
    $this->seed(LmsDataSeeder::class);

    $classes = Kelas::query()->aktifDiSemesterAktif()->orderBy('id')->take(2)->get();
    $classA = $classes[0];
    $classB = $classes[1];

    $student = $classA->siswa()->where('siswa.status', 'aktif')->firstOrFail();
    $student->user->update(['wajib_ganti_password' => false, 'is_aktif' => true]);

    $guru = Guru::query()->firstOrFail();
    $mapel = MataPelajaran::query()->firstOrFail();

    $teachingA = Pengajaran::query()->create([
        'kelas_id' => $classA->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);

    $teachingB = Pengajaran::query()->create([
        'kelas_id' => $classB->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);

    JadwalPelajaran::query()->create([
        'pengajaran_id' => $teachingA->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '07:30:00',
        'jam_selesai' => '09:00:00',
        'ruangan' => 'R.101',
    ]);

    JadwalPelajaran::query()->create([
        'pengajaran_id' => $teachingB->id,
        'hari' => HariPelajaran::Selasa->value,
        'jam_mulai' => '10:00:00',
        'jam_selesai' => '11:30:00',
        'ruangan' => 'R.202',
    ]);

    Materi::query()->create([
        'pengajaran_id' => $teachingA->id,
        'judul' => 'Aljabar Linear',
        'urutan' => 1,
        'is_dipublikasikan' => true,
    ]);

    $pendingTask = Tugas::query()->create([
        'pengajaran_id' => $teachingA->id,
        'judul' => 'Latihan Soal 1',
        'batas_pengumpulan' => now()->addDays(2),
        'nilai_maksimal' => 100,
        'is_dipublikasikan' => true,
    ]);

    $gradedTask = Tugas::query()->create([
        'pengajaran_id' => $teachingA->id,
        'judul' => 'Latihan Soal 0',
        'batas_pengumpulan' => now()->subDay(),
        'nilai_maksimal' => 100,
        'is_dipublikasikan' => true,
    ]);

    PengumpulanTugas::query()->create([
        'tugas_id' => $gradedTask->id,
        'siswa_id' => $student->id,
        'catatan_siswa' => 'Sudah selesai',
        'waktu_pengumpulan' => now()->subDays(2),
        'status' => 'dinilai',
        'nilai' => 80,
    ]);

    Tugas::query()->create([
        'pengajaran_id' => $teachingB->id,
        'judul' => 'Tugas Kelas Lain',
        'batas_pengumpulan' => now()->addDay(),
        'nilai_maksimal' => 100,
        'is_dipublikasikan' => true,
    ]);

    $visibleQuiz = Kuis::query()->create([
        'pengajaran_id' => $teachingA->id,
        'judul' => 'Kuis Bab 1',
        'durasi_menit' => 20,
        'waktu_mulai' => now()->subHour(),
        'waktu_selesai' => now()->addDay(),
        'tampilkan_nilai' => true,
        'maksimal_percobaan' => 2,
        'is_dipublikasikan' => true,
    ]);

    PengerjaanKuis::query()->create([
        'kuis_id' => $visibleQuiz->id,
        'siswa_id' => $student->id,
        'percobaan_ke' => 1,
        'waktu_mulai' => now()->subMinutes(20),
        'waktu_selesai' => now()->subMinutes(5),
        'status' => 'dinilai',
        'nilai_akhir' => 90,
    ]);

    $hiddenQuiz = Kuis::query()->create([
        'pengajaran_id' => $teachingA->id,
        'judul' => 'Kuis Rahasia',
        'durasi_menit' => 15,
        'tampilkan_nilai' => false,
        'maksimal_percobaan' => 1,
        'is_dipublikasikan' => true,
    ]);

    PengerjaanKuis::query()->create([
        'kuis_id' => $hiddenQuiz->id,
        'siswa_id' => $student->id,
        'percobaan_ke' => 1,
        'waktu_mulai' => now()->subMinutes(10),
        'waktu_selesai' => now()->subMinutes(2),
        'status' => 'dinilai',
        'nilai_akhir' => 50,
    ]);

    Kuis::query()->create([
        'pengajaran_id' => $teachingB->id,
        'judul' => 'Kuis Kelas Lain',
        'durasi_menit' => 15,
        'is_dipublikasikan' => true,
    ]);

    $session1 = SesiAbsensi::query()->create([
        'pengajaran_id' => $teachingA->id,
        'tanggal' => today()->subDays(2)->toDateString(),
        'pertemuan_ke' => 1,
        'is_terbuka' => false,
    ]);
    $session2 = SesiAbsensi::query()->create([
        'pengajaran_id' => $teachingA->id,
        'tanggal' => today()->toDateString(),
        'pertemuan_ke' => 2,
        'is_terbuka' => true,
    ]);

    Absensi::query()->create([
        'sesi_absensi_id' => $session1->id,
        'siswa_id' => $student->id,
        'status' => StatusAbsensi::Hadir->value,
    ]);
    Absensi::query()->create([
        'sesi_absensi_id' => $session2->id,
        'siswa_id' => $student->id,
        'status' => StatusAbsensi::Izin->value,
    ]);

    $admin = User::query()->where('role', 'admin')->firstOrFail();

    Pengumuman::query()->create([
        'pembuat_id' => $admin->id,
        'kelas_id' => $classA->id,
        'judul' => 'Pengumuman Kelas A',
        'isi' => 'Info khusus kelas A.',
        'target_role' => 'siswa',
        'is_disematkan' => true,
        'tanggal_publikasi' => now()->subHour(),
    ]);

    Pengumuman::query()->create([
        'pembuat_id' => $admin->id,
        'kelas_id' => $classB->id,
        'judul' => 'Pengumuman Kelas B',
        'isi' => 'Tidak boleh terlihat di kelas A.',
        'target_role' => 'siswa',
        'is_disematkan' => false,
        'tanggal_publikasi' => now()->subHour(),
    ]);

    $this->actingAs($student->user)
        ->get(route('siswa.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('portal/index')
            ->where('role', 'siswa')
            ->where('studentDashboard.profile.nis', $student->nis)
            ->where('studentDashboard.profile.kelas_nama', $classA->nama_kelas)
            ->where('studentDashboard.summary.total_subjects', 1)
            ->where('studentDashboard.summary.pending_tasks', 1)
            ->where('studentDashboard.summary.active_quizzes', 1)
            ->where('studentDashboard.summary.attendance_rate', 50)
            ->where('studentDashboard.summary.attendance_counts.hadir', 1)
            ->where('studentDashboard.summary.attendance_counts.izin', 1)
            ->where('studentDashboard.summary.average_grade', 85)
            ->has('studentDashboard.schedule', 1)
            ->where('studentDashboard.schedule.0.ruangan', 'R.101')
            ->has('studentDashboard.upcoming_tasks', 2)
            ->where('studentDashboard.upcoming_tasks.0.id', $pendingTask->id)
            ->has('studentDashboard.upcoming_quizzes', 2)
            ->where('studentDashboard.upcoming_quizzes.0.nilai_akhir', '90')
            ->where('studentDashboard.upcoming_quizzes.1.nilai_akhir', null)
            ->has('studentDashboard.subjects', 1)
            ->where('studentDashboard.subjects.0.materi_count', 1)
            ->where('studentDashboard.subjects.0.pending_tugas_count', 1)
            ->has('studentDashboard.recent_attendance', 2)
            ->has('studentDashboard.announcements', 1)
            ->where('studentDashboard.announcements.0.judul', 'Pengumuman Kelas A')
        );
});

test('student dashboard handles student without active class safely', function () {
    $user = User::query()->create([
        'nama' => 'Siswa Baru',
        'username' => '202699999',
        'password' => 'Secret123!',
        'role' => 'siswa',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);

    Siswa::query()->create([
        'user_id' => $user->id,
        'nis' => '202699999',
        'nama_lengkap' => 'Siswa Baru',
        'jenis_kelamin' => 'L',
        'tahun_masuk' => 2026,
        'status' => 'aktif',
    ]);

    $this->actingAs($user)
        ->get(route('siswa.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('portal/index')
            ->where('studentDashboard.profile.nis', '202699999')
            ->where('studentDashboard.profile.kelas_nama', null)
            ->where('studentDashboard.summary.total_subjects', 0)
            ->where('studentDashboard.summary.attendance_rate', null)
            ->where('studentDashboard.summary.average_grade', null)
            ->has('studentDashboard.subjects', 0)
            ->has('studentDashboard.schedule', 0)
            ->has('studentDashboard.upcoming_tasks', 0)
        );
});
