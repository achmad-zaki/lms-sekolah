<?php

use App\Enums\StatusAbsensi;
use App\Exports\RekapAbsensiExport;
use App\Exports\RekapNilaiExport;
use App\Models\Absensi;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\KelasSiswa;
use App\Models\Kuis;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PengumpulanTugas;
use App\Models\SesiAbsensi;
use App\Models\Tugas;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Maatwebsite\Excel\Facades\Excel;

test('admin rekap absensi renders aggregated attendance per student', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $kelas = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $mapel = MataPelajaran::query()->firstOrFail();
    $guru = Guru::query()->firstOrFail();
    $enrolled = KelasSiswa::query()->where('kelas_id', $kelas->id)->where('status', 'aktif')->firstOrFail();

    $pengajaran = Pengajaran::query()->create([
        'kelas_id' => $kelas->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);

    $sesi = SesiAbsensi::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'tanggal' => '2026-12-16',
        'pertemuan_ke' => 1,
        'is_terbuka' => true,
    ]);

    Absensi::query()->create([
        'sesi_absensi_id' => $sesi->id,
        'siswa_id' => $enrolled->siswa_id,
        'status' => StatusAbsensi::Hadir->value,
        'waktu_catat' => now(),
        'dicatat_oleh' => $admin->id,
    ]);

    $this->get(route('admin.rekap-absensi.index', ['kelas_id' => $kelas->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('reports/attendance')
            ->where('summary.total_records', 1)
            ->where('summary.hadir_total', 1)
            ->has('rows')
        );
    $this->get(route('admin.rekap-absensi.index', ['kelas_id' => $kelas->id, 'search' => 'Tidak ada siswa ini']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('summary.total_records', 0)->where('summary.hadir_total', 0)->has('rows', 0));
});

test('admin rekap nilai renders aggregated task and quiz grades per student', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $kelas = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();
    $mapel = MataPelajaran::query()->firstOrFail();
    $guru = Guru::query()->firstOrFail();
    $enrolled = KelasSiswa::query()->where('kelas_id', $kelas->id)->where('status', 'aktif')->firstOrFail();

    $pengajaran = Pengajaran::query()->create([
        'kelas_id' => $kelas->id,
        'mata_pelajaran_id' => $mapel->id,
        'guru_id' => $guru->id,
        'is_aktif' => true,
    ]);

    $tugas = Tugas::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'judul' => 'Tugas Rekap 1',
        'bobot_nilai' => 20,
        'nilai_maksimal' => 100,
        'batas_pengumpulan' => '2026-12-20 23:59:00',
        'izinkan_terlambat' => false,
        'is_dipublikasikan' => true,
    ]);

    PengumpulanTugas::query()->create([
        'tugas_id' => $tugas->id,
        'siswa_id' => $enrolled->siswa_id,
        'status' => 'dinilai',
        'nilai' => 88,
        'waktu_pengumpulan' => now()->subDay(),
        'dinilai_oleh' => $admin->id,
        'dinilai_pada' => now(),
    ]);

    $kuis = Kuis::query()->create([
        'pengajaran_id' => $pengajaran->id,
        'judul' => 'Kuis Rekap 1',
        'durasi_menit' => 30,
        'acak_soal' => false,
        'tampilkan_nilai' => true,
        'maksimal_percobaan' => 1,
        'is_dipublikasikan' => true,
    ]);

    PengerjaanKuis::query()->create([
        'kuis_id' => $kuis->id,
        'siswa_id' => $enrolled->siswa_id,
        'percobaan_ke' => 1,
        'waktu_mulai' => now()->subMinutes(15),
        'waktu_selesai' => now(),
        'status' => 'selesai',
        'nilai_akhir' => 92,
    ]);

    $second = $pengajaran->tugas()->create([
        'judul' => 'Tugas 2', 'nilai_maksimal' => 50, 'bobot_nilai' => 80, 'batas_pengumpulan' => now(),
    ]);
    $second->pengumpulanTugas()->create([
        'siswa_id' => $enrolled->siswa_id, 'nilai' => 50, 'waktu_pengumpulan' => now(), 'status' => 'dinilai',
    ]);
    $this->get(route('admin.rekap-nilai.index', ['kelas_id' => $kelas->id, 'search' => $enrolled->siswa->nis]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('reports/grades')
            ->where('summary.avg_tugas', 97.6)
            ->where('rows.0.rata_tugas', 97.6)
            ->where('rows.0.rata_keseluruhan', 95.7)
            ->where('summary.avg_kuis', 92)
            ->has('rows')
        );
    $this->get(route('admin.rekap-nilai.index', ['kelas_id' => $kelas->id, 'search' => 'Tidak ada siswa ini']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('summary.avg_tugas', null)->where('summary.avg_kuis', null)->has('rows', 0));
});

test('non admin cannot access admin laporan routes', function () {
    $guruUser = User::query()->create([
        'nama' => 'Guru Uji Laporan',
        'username' => 'guru.uji.laporan',
        'email' => 'guru.uji.laporan@example.com',
        'password' => bcrypt('password'),
        'role' => 'guru',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);
    $this->actingAs($guruUser);

    $this->get(route('admin.rekap-absensi.index'))->assertForbidden();
    $this->get(route('admin.rekap-absensi.export'))->assertForbidden();
    $this->get(route('admin.rekap-absensi.pdf'))->assertForbidden();
    $this->get(route('admin.rekap-nilai.index'))->assertForbidden();
    $this->get(route('admin.rekap-nilai.export'))->assertForbidden();
    $this->get(route('admin.rekap-nilai.pdf'))->assertForbidden();
});

test('admin can export rekap nilai as xlsx with filters', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $kelas = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();

    Excel::fake();

    $this->get(route('admin.rekap-nilai.export', ['kelas_id' => $kelas->id]))
        ->assertOk();

    Excel::assertDownloaded('rekap-nilai-'.now()->format('Y-m-d').'.xlsx', function (RekapNilaiExport $export): bool {
        $rows = $export->array();

        return $export->title() === 'Rekap Nilai'
            && count($rows) >= 5
            && $rows[0][0] === 'REKAPITULASI NILAI SISWA'
            && $rows[3][2] === 'Nama Siswa';
    });
});

test('admin rekap nilai export streams valid xlsx download', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $response = $this->get(route('admin.rekap-nilai.export'));

    $response->assertOk();
    expect($response->headers->get('content-disposition'))
        ->toContain('rekap-nilai-'.now()->format('Y-m-d').'.xlsx');
});

test('admin can export rekap absensi as xlsx with filters', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $kelas = Kelas::query()->aktifDiSemesterAktif()->firstOrFail();

    Excel::fake();

    $this->get(route('admin.rekap-absensi.export', ['kelas_id' => $kelas->id]))
        ->assertOk();

    Excel::assertDownloaded('rekap-absensi-'.now()->format('Y-m-d').'.xlsx', function (RekapAbsensiExport $export): bool {
        $rows = $export->array();

        return $export->title() === 'Rekap Absensi'
            && count($rows) >= 5
            && $rows[0][0] === 'REKAPITULASI KEHADIRAN SISWA'
            && $rows[3][2] === 'Nama Siswa';
    });
});

test('admin rekap absensi export streams valid xlsx download', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $response = $this->get(route('admin.rekap-absensi.export'));

    $response->assertOk();
    expect($response->headers->get('content-disposition'))
        ->toContain('rekap-absensi-'.now()->format('Y-m-d').'.xlsx');
});

test('admin can generate rekap absensi pdf', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $response = $this->get(route('admin.rekap-absensi.pdf'));

    $response->assertOk();
    expect($response->headers->get('content-type'))->toContain('application/pdf');
    expect($response->headers->get('content-disposition'))
        ->toContain('rekap-absensi-'.now()->format('Y-m-d').'.pdf');
    expect($response->getContent())->toStartWith('%PDF-');
});

test('admin can generate rekap nilai pdf', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $this->actingAs($admin);

    $response = $this->get(route('admin.rekap-nilai.pdf'));

    $response->assertOk();
    expect($response->headers->get('content-type'))->toContain('application/pdf');
    expect($response->headers->get('content-disposition'))
        ->toContain('rekap-nilai-'.now()->format('Y-m-d').'.pdf');
    expect($response->getContent())->toStartWith('%PDF-');
});
