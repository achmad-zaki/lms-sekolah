<?php

use App\Enums\HariPelajaran;
use App\Models\Guru;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\Kuis;
use App\Models\MataPelajaran;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\PengumpulanTugas;
use App\Models\Pengumuman;
use App\Models\SesiAbsensi;
use App\Models\Tugas;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function prepareStudentPortalContext(): array
{
    Storage::fake('public');

    $kelas = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $student = $kelas->siswa()->where('siswa.status', 'aktif')->firstOrFail();
    $student->user->update(['wajib_ganti_password' => false, 'is_aktif' => true]);

    $guru = Guru::query()->firstOrFail();
    $mapel = MataPelajaran::query()->firstOrFail();

    $pengajaran = Pengajaran::query()->create([
        'kelas_id' => $kelas->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $guru->id,
        'kkm' => 75,
        'is_aktif' => true,
    ]);

    return [$student, $pengajaran, $kelas];
}

test('student can access all 12 portal menu pages and interact with learning features', function () {
    $this->seed(LmsDataSeeder::class);
    [$student, $pengajaran, $kelas] = prepareStudentPortalContext();
    $admin = User::query()->where('role', 'admin')->firstOrFail();

    JadwalPelajaran::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'hari' => HariPelajaran::Senin->value,
        'jam_mulai' => '08:00:00',
        'jam_selesai' => '09:30:00',
        'ruangan' => 'Lab 1',
    ]);

    $lampiranPengumuman = UploadedFile::fake()->create('edaran.pdf', 100, 'application/pdf')
        ->store('pengumuman', 'public');
    $pengumuman = Pengumuman::query()->create([
        'pembuat_id' => $admin->id,
        'kelas_id' => $kelas->id,
        'judul' => 'Jadwal Ujian Semester',
        'isi' => 'Harap mempersiapkan diri.',
        'path_lampiran' => $lampiranPengumuman,
        'target_role' => 'siswa',
        'is_disematkan' => true,
        'tanggal_publikasi' => now()->subHour(),
    ]);

    $materi = Materi::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'judul' => 'Pengantar Algoritma',
        'deskripsi' => 'Materi dasar algoritma.',
        'tipe' => 'teks',
        'is_dipublikasikan' => true,
    ]);

    $tugas = Tugas::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'judul' => 'Tugas Flowchart',
        'instruksi' => 'Buat flowchart sederhana.',
        'batas_pengumpulan' => now()->addDays(2),
        'nilai_maksimal' => 100,
        'izinkan_pengumpulan_ulang' => true,
        'is_dipublikasikan' => true,
    ]);

    $this->actingAs($student->user);

    // 1. Dashboard & 2. Jadwal
    $this->get(route('siswa.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('portal/index')
            ->where('studentContext.unread_announcements', 1));
    $this->get(route('siswa.jadwal.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('siswa/jadwal')->has('schedule', 1));

    // 3. Pengumuman: list, mark read, download
    $unreadUrl = route('siswa.pengumuman.index', ['category' => 'belum_dibaca']);
    $this->get($unreadUrl)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('siswa/pengumuman')
            ->where('filters.category', 'belum_dibaca')
            ->where('announcements.0.id', $pengumuman->id)
            ->where('announcements.0.is_read', false));

    $this->post(route('siswa.pengumuman.baca', $pengumuman))->assertRedirect();
    $this->get(route('siswa.pengumuman.index'))
        ->assertInertia(fn (Assert $page) => $page->where('announcements.0.is_read', true));
    $this->get($unreadUrl)
        ->assertInertia(fn (Assert $page) => $page->has('announcements', 0));
    $this->get(route('siswa.dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('studentContext.unread_announcements', 0));
    $this->get(route('siswa.pengumuman.lampiran', $pengumuman))->assertOk();

    // 4. Mata Pelajaran & 5. Materi Pembelajaran (toggle selesai)
    $this->get(route('siswa.mata-pelajaran.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('siswa/mata-pelajaran')->has('subjects', 1));

    $this->get(route('siswa.materi.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('siswa/materi')->where('materials.0.is_completed', false));

    $this->post(route('siswa.materi.toggle-selesai', $materi))->assertRedirect();
    $this->get(route('siswa.materi.index'))
        ->assertInertia(fn (Assert $page) => $page->where('materials.0.is_completed', true));

    // 6. Tugas: upload file + resubmission history
    $this->get(route('siswa.tugas.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('siswa/tugas')->has('tasks', 1));

    $this->post(route('siswa.pengumpulan-tugas.store', $tugas), [
        'catatan_siswa' => 'Jawaban pertama',
        'file_jawaban' => UploadedFile::fake()->create('jawaban-v1.pdf', 120, 'application/pdf'),
    ])->assertRedirect()->assertSessionHas('success');

    $this->post(route('siswa.pengumpulan-tugas.store', $tugas), [
        'catatan_siswa' => 'Jawaban revisi kedua',
    ])->assertRedirect()->assertSessionHas('success');

    $submission = PengumpulanTugas::query()->where('tugas_id', $tugas->id)->where('siswa_id', $student->id)->firstOrFail();
    expect($submission->catatan_siswa)->toBe('Jawaban revisi kedua')
        ->and($submission->riwayat()->count())->toBe(1);

    // 10. Progres Belajar
    $this->get(route('siswa.progres.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('siswa/progres')
            ->where('summary.materi_done', 1)
            ->where('summary.tugas_done', 1)
        );
});

test('student can take mixed-type quiz with autosave/flag, scan QR attendance, submit leave, download grade PDF, and update profile & settings', function () {
    $this->seed(LmsDataSeeder::class);
    [$student, $pengajaran] = prepareStudentPortalContext();

    // 7. Kuis & Ujian (PG + Benar/Salah + Esai + Autosave + Flag)
    $quiz = Kuis::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'judul' => 'Ujian Tengah Semester',
        'kategori' => 'ujian',
        'durasi_menit' => 30,
        'tampilkan_nilai' => true,
        'maksimal_percobaan' => 1,
        'is_dipublikasikan' => true,
    ]);

    $qPg = $quiz->soal()->create(['tipe' => 'pilihan_ganda', 'pertanyaan' => '1+1?', 'bobot' => 1, 'urutan' => 1]);
    $pgCorrect = $qPg->pilihanJawaban()->create(['label' => 'A', 'teks_pilihan' => '2', 'is_benar' => true]);
    $qPg->pilihanJawaban()->create(['label' => 'B', 'teks_pilihan' => '3', 'is_benar' => false]);

    $qBs = $quiz->soal()->create(['tipe' => 'benar_salah', 'pertanyaan' => 'Bumi bulat.', 'bobot' => 1, 'urutan' => 2]);
    $bsCorrect = $qBs->pilihanJawaban()->create(['label' => 'A', 'teks_pilihan' => 'Benar', 'is_benar' => true]);
    $qBs->pilihanJawaban()->create(['label' => 'B', 'teks_pilihan' => 'Salah', 'is_benar' => false]);

    $qEsai = $quiz->soal()->create(['tipe' => 'esai', 'pertanyaan' => 'Jelaskan algoritma.', 'bobot' => 2, 'urutan' => 3]);

    $this->actingAs($student->user);
    $this->get(route('siswa.kuis.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('siswa/kuis')->has('quizzes', 1));

    $this->post(route('siswa.pengerjaan-kuis.store', $quiz))->assertRedirect();
    $attempt = $quiz->pengerjaanKuis()->sole();

    $this->putJson(route('siswa.pengerjaan-kuis.autosave', $attempt), [
        'answers' => [$qPg->id => $pgCorrect->id],
        'essays' => [$qEsai->id => 'Draft jawaban esai'],
        'flagged' => [$qPg->id => true],
    ])->assertOk()->assertJson(['saved' => true]);

    expect($attempt->jawabanKuis()->where('soal_id', $qPg->id)->value('is_ragu'))->toBeTruthy();

    $this->patch(route('siswa.pengerjaan-kuis.update', $attempt), [
        'answers' => [$qPg->id => $pgCorrect->id, $qBs->id => $bsCorrect->id],
        'essays' => [$qEsai->id => 'Algoritma adalah urutan langkah logis.'],
        'flagged' => [$qPg->id => false],
    ])->assertRedirect(route('siswa.pengerjaan-kuis.show', $attempt));

    expect($attempt->fresh()->status)->toBe('selesai');

    // 8. Absensi (Scan QR & Izin/Sakit)
    $sesiQr = SesiAbsensi::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'tanggal' => today()->toDateString(),
        'pertemuan_ke' => 1,
        'is_terbuka' => true,
    ]);
    $sesiIzin = SesiAbsensi::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'tanggal' => today()->toDateString(),
        'pertemuan_ke' => 2,
        'is_terbuka' => true,
    ]);

    $this->get(route('siswa.absensi.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('siswa/absensi')->has('activeSessions', 2));
    $this->post(route('siswa.absensi.scan'), ['kode_qr' => $sesiQr->kode_qr])->assertRedirect()->assertSessionHas('success');
    $this->post(route('siswa.absensi.izin'), [
        'sesi_absensi_id' => $sesiIzin->id,
        'status' => 'sakit',
        'keterangan' => 'Demam tinggi',
        'lampiran' => UploadedFile::fake()->create('surat-dokter.pdf', 80, 'application/pdf'),
    ])->assertRedirect()->assertSessionHas('success');

    // 9. Nilai Akademik & PDF
    $this->get(route('siswa.nilai.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('siswa/nilai'));
    $pdfResponse = $this->get(route('siswa.nilai.pdf'));
    $pdfResponse->assertOk();
    expect($pdfResponse->headers->get('content-type'))->toContain('application/pdf');

    // 11. Profil Saya
    $this->get(route('siswa.profil.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('siswa/profil'));
    $this->post(route('siswa.profil.update'), [
        'email' => 'siswa.baru@sekolah.sch.id',
        'no_telepon' => '081234567899',
        'alamat' => 'Jl. Merdeka No. 5',
        'foto_profil' => UploadedFile::fake()->image('avatar.jpg', 200, 200),
    ])->assertRedirect()->assertSessionHas('success');

    expect($student->user->fresh()->email)->toBe('siswa.baru@sekolah.sch.id')
        ->and($student->user->fresh()->foto_profil)->not->toBeNull();

    // 12. Pengaturan (Preferences, Password)
    $this->get(route('siswa.pengaturan.index'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('siswa/pengaturan'));
    $this->put(route('siswa.pengaturan.preferensi'), [
        'preferences' => [
            'tugas_baru' => true,
            'pengingat_deadline' => false,
            'pengumuman' => true,
            'nilai_baru' => true,
        ],
    ])->assertRedirect()->assertSessionHas('success');
    expect($student->user->fresh()->preferensi_notifikasi['pengingat_deadline'])->toBeFalse();

    $this->put(route('siswa.pengaturan.password'), [
        'current_password' => 'siswa123',
        'password' => 'SiswaAman!2026',
        'password_confirmation' => 'SiswaAman!2026',
    ])->assertRedirect()->assertSessionHas('success');
    expect(Hash::check('SiswaAman!2026', $student->user->fresh()->password))->toBeTrue();
});
