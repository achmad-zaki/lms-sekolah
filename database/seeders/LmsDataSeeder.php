<?php

namespace Database\Seeders;

use App\Models\Guru;
use App\Models\Kelas;
use App\Models\KelasSiswa;
use App\Models\MataPelajaran;
use App\Models\Semester;
use App\Models\Siswa;
use App\Models\TahunAjaran;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class LmsDataSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new \RuntimeException('Data contoh hanya tersedia untuk lingkungan lokal dan pengujian.');
        }

        User::query()->firstOrCreate(
            ['username' => 'admin'],
            [
                'nama' => 'Admin Sekolah',
                'email' => 'admin@smanusantaraharapan.sch.id',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'is_aktif' => true,
                'wajib_ganti_password' => false,
            ],
        );

        $tahunAjaran = TahunAjaran::query()->firstOrCreate(
            ['nama' => '2025/2026'],
            [
                'tanggal_mulai' => '2025-07-14',
                'tanggal_selesai' => '2026-06-19',
                'is_aktif' => true,
            ],
        );

        $semesterGanjil = Semester::query()->firstOrCreate(
            [
                'tahun_ajaran_id' => $tahunAjaran->id,
                'jenis' => 'ganjil',
            ],
            [
                'tanggal_mulai' => '2025-07-14',
                'tanggal_selesai' => '2025-12-19',
                'is_aktif' => false,
            ],
        );

        $semesterGenap = Semester::query()->firstOrCreate(
            [
                'tahun_ajaran_id' => $tahunAjaran->id,
                'jenis' => 'genap',
            ],
            [
                'tanggal_mulai' => '2026-01-05',
                'tanggal_selesai' => '2026-06-19',
                'is_aktif' => true,
            ],
        );

        $guruData = [
            ['nip' => '198204122009011001', 'nama' => 'Ibu Ratna Dewi, M.Pd', 'jk' => 'P', 'bidang' => 'Matematika'],
            ['nip' => '198507192010011002', 'nama' => 'Pak Hendra Wijaya, S.Si', 'jk' => 'L', 'bidang' => 'Fisika'],
            ['nip' => '198809032012012003', 'nama' => 'Ibu Siti Nurhaliza, S.Pd', 'jk' => 'P', 'bidang' => 'Bahasa Indonesia'],
            ['nip' => '198111252008011004', 'nama' => 'Pak Budi Santoso, M.Si', 'jk' => 'L', 'bidang' => 'Biologi'],
            ['nip' => '199002142014012005', 'nama' => 'Ibu Maya Kusuma, M.Pd', 'jk' => 'P', 'bidang' => 'Ekonomi'],
            ['nip' => '198606302011011006', 'nama' => 'Pak Ahmad Fauzi, S.Pd', 'jk' => 'L', 'bidang' => 'Sejarah'],
        ];

        $defaultGuruPassword = Hash::make('guru123');
        $gurus = [];
        foreach ($guruData as $index => $item) {
            $emailSlug = strtolower(preg_replace('/[^a-z0-9]+/i', '.', trim($item['nama'])) ?? "guru.{$index}");
            $emailSlug = trim($emailSlug, '.');

            $guruUser = User::query()->firstOrCreate(
                ['username' => $item['nip']],
                [
                    'nama' => $item['nama'],
                    'email' => "{$emailSlug}@guru.sekolah.sch.id",
                    'password' => $defaultGuruPassword,
                    'role' => 'guru',
                    'is_aktif' => true,
                    'wajib_ganti_password' => true,
                ],
            );

            $guru = Guru::query()->firstOrCreate(
                ['nip' => $item['nip']],
                [
                    'user_id' => $guruUser->id,
                    'nama_lengkap' => $item['nama'],
                    'jenis_kelamin' => $item['jk'],
                    'bidang_keahlian' => $item['bidang'],
                    'pendidikan_terakhir' => 'S1/S2',
                    'status_kepegawaian' => 'pns',
                    'is_aktif' => true,
                ],
            );

            if ($guru->user_id === null) {
                $guru->update(['user_id' => $guruUser->id]);
            }

            $gurus[] = $guru;
        }

        $genapClasses = [];
        $genapSpecs = [
            ['kode' => 'X-A', 'nama' => 'X-A', 'tingkat' => 'X', 'jurusan' => 'Umum', 'guru_idx' => 0],
            ['kode' => 'X-B', 'nama' => 'X-B', 'tingkat' => 'X', 'jurusan' => 'Umum', 'guru_idx' => 1],
            ['kode' => 'XI-IPA-1', 'nama' => 'XI-IPA-1', 'tingkat' => 'XI', 'jurusan' => 'IPA', 'guru_idx' => 2],
            ['kode' => 'XI-IPS-1', 'nama' => 'XI-IPS-1', 'tingkat' => 'XI', 'jurusan' => 'IPS', 'guru_idx' => 3],
            ['kode' => 'XII-IPA-1', 'nama' => 'XII-IPA-1', 'tingkat' => 'XII', 'jurusan' => 'IPA', 'guru_idx' => 4],
            ['kode' => 'XII-IPS-1', 'nama' => 'XII-IPS-1', 'tingkat' => 'XII', 'jurusan' => 'IPS', 'guru_idx' => 5],
        ];

        foreach ($genapSpecs as $spec) {
            $genapClasses[] = Kelas::query()->firstOrCreate(
                [
                    'tahun_ajaran_id' => $tahunAjaran->id,
                    'semester_id' => $semesterGenap->id,
                    'kode_kelas' => $spec['kode'],
                ],
                [
                    'wali_kelas_id' => $gurus[$spec['guru_idx']]->id,
                    'nama_kelas' => $spec['nama'],
                    'tingkat' => $spec['tingkat'],
                    'jurusan' => $spec['jurusan'],
                    'kapasitas' => 36,
                    'is_aktif' => true,
                ],
            );
        }

        $ganjilClasses = [];
        $ganjilSpecs = [
            ['kode' => 'X-A-GANJIL', 'nama' => 'X-A', 'tingkat' => 'X', 'jurusan' => 'Umum', 'guru_idx' => 0],
            ['kode' => 'XI-IPA-1-GANJIL', 'nama' => 'XI-IPA-1', 'tingkat' => 'XI', 'jurusan' => 'IPA', 'guru_idx' => 2],
        ];

        foreach ($ganjilSpecs as $spec) {
            $ganjilClasses[] = Kelas::query()->firstOrCreate(
                [
                    'tahun_ajaran_id' => $tahunAjaran->id,
                    'semester_id' => $semesterGanjil->id,
                    'kode_kelas' => $spec['kode'],
                ],
                [
                    'wali_kelas_id' => $gurus[$spec['guru_idx']]->id,
                    'nama_kelas' => $spec['nama'],
                    'tingkat' => $spec['tingkat'],
                    'jurusan' => $spec['jurusan'],
                    'kapasitas' => 36,
                    'is_aktif' => true,
                ],
            );
        }

        $names = [
            'Aditya Pratama', 'Aisyah Putri', 'Bagas Saputra', 'Citra Lestari', 'Dimas Anggara',
            'Eka Rahmawati', 'Fajar Nugroho', 'Gita Permata', 'Hafiz Ramadhan', 'Intan Sari',
            'Joko Susilo', 'Kartika Dewi', 'Lukman Hakim', 'Melati Kusuma', 'Nanda Kurniawan',
            'Olivia Maharani', 'Putra Mahendra', 'Qoriatul Aini', 'Rizky Hidayat', 'Salsabila Azzahra',
            'Taufik Ismail', 'Umi Kulsum', 'Vino Bastian', 'Wulan Dari', 'Yoga Prasetyo',
            'Zahra Amalia', 'Arif Wibowo', 'Bella Safira', 'Candra Kirana', 'Dina Mariana',
        ];

        $defaultPassword = Hash::make('siswa123');

        foreach ($names as $index => $nama) {
            $nis = sprintf('2026%05d', $index + 1);
            $email = strtolower(str_replace(' ', '.', $nama)).'@siswa.sekolah.sch.id';
            $status = match (true) {
                $index % 10 === 8 => 'pindah',
                $index % 12 === 11 => 'nonaktif',
                default => 'aktif',
            };

            $user = User::query()->firstOrCreate(
                ['username' => $nis],
                [
                    'nama' => $nama,
                    'email' => $email,
                    'password' => $defaultPassword,
                    'role' => 'siswa',
                    'is_aktif' => $status === 'aktif',
                    'wajib_ganti_password' => true,
                ],
            );

            $siswa = Siswa::query()->firstOrCreate(
                ['nis' => $nis],
                [
                    'user_id' => $user->id,
                    'nama_lengkap' => $nama,
                    'jenis_kelamin' => $index % 2 === 0 ? 'L' : 'P',
                    'tempat_lahir' => 'Jakarta',
                    'tanggal_lahir' => '2008-05-15',
                    'tahun_masuk' => 2025,
                    'status' => $status,
                ],
            );

            $targetClass = $genapClasses[$index % count($genapClasses)];

            KelasSiswa::query()->firstOrCreate(
                [
                    'kelas_id' => $targetClass->id,
                    'siswa_id' => $siswa->id,
                ],
                [
                    'tanggal_masuk' => now()->subDays($index + 1)->toDateString(),
                    'status' => 'aktif',
                ],
            );
        }

        // Seed 4 students in semester ganjil for semester filter testing
        $ganjilNames = [
            'Rangga Saputra', 'Nadia Putri', 'Farhan Maulana', 'Dewi Anggraini',
        ];

        foreach ($ganjilNames as $index => $nama) {
            $nis = sprintf('2025%05d', $index + 1);
            $email = strtolower(str_replace(' ', '.', $nama)).'@siswa.sekolah.sch.id';

            $user = User::query()->firstOrCreate(
                ['username' => $nis],
                [
                    'nama' => $nama,
                    'email' => $email,
                    'password' => $defaultPassword,
                    'role' => 'siswa',
                    'is_aktif' => true,
                    'wajib_ganti_password' => true,
                ],
            );

            $siswa = Siswa::query()->firstOrCreate(
                ['nis' => $nis],
                [
                    'user_id' => $user->id,
                    'nama_lengkap' => $nama,
                    'jenis_kelamin' => $index % 2 === 0 ? 'L' : 'P',
                    'tempat_lahir' => 'Bandung',
                    'tanggal_lahir' => '2008-08-20',
                    'tahun_masuk' => 2025,
                    'status' => 'aktif',
                ],
            );

            $targetClass = $ganjilClasses[$index % count($ganjilClasses)];

            KelasSiswa::query()->firstOrCreate(
                [
                    'kelas_id' => $targetClass->id,
                    'siswa_id' => $siswa->id,
                ],
                [
                    'tanggal_masuk' => '2025-07-14',
                    'status' => 'aktif',
                ],
            );
        }

        $subjects = [
            ['kode' => 'MTK-01', 'nama' => 'Matematika Wajib', 'kelompok' => 'umum', 'kkm' => 75, 'deskripsi' => 'Matematika dasar untuk seluruh tingkat kelas.'],
            ['kode' => 'BIN-01', 'nama' => 'Bahasa Indonesia', 'kelompok' => 'umum', 'kkm' => 75, 'deskripsi' => 'Kemampuan berbahasa, sastra, dan literasi Indonesia.'],
            ['kode' => 'BIG-01', 'nama' => 'Bahasa Inggris', 'kelompok' => 'umum', 'kkm' => 75, 'deskripsi' => 'Komunikasi bahasa Inggris lisan dan tulisan.'],
            ['kode' => 'FIS-01', 'nama' => 'Fisika', 'kelompok' => 'peminatan', 'kkm' => 78, 'deskripsi' => 'Peminatan MIPA konsep mekanika, gelombang, dan listrik.'],
            ['kode' => 'BIO-01', 'nama' => 'Biologi', 'kelompok' => 'peminatan', 'kkm' => 78, 'deskripsi' => 'Peminatan MIPA struktur makhluk hidup dan ekosistem.'],
            ['kode' => 'EKO-01', 'nama' => 'Ekonomi', 'kelompok' => 'peminatan', 'kkm' => 76, 'deskripsi' => 'Peminatan IPS prinsip ekonomi mikro, makro, dan akuntansi.'],
            ['kode' => 'SEJ-01', 'nama' => 'Sejarah Indonesia', 'kelompok' => 'umum', 'kkm' => 75, 'deskripsi' => 'Sejarah perjuangan dan peradaban bangsa Indonesia.'],
            ['kode' => 'SBD-01', 'nama' => 'Seni Budaya & Daerah', 'kelompok' => 'muatan_lokal', 'kkm' => 75, 'deskripsi' => 'Muatan lokal seni rupa, musik, dan budaya daerah.'],
        ];

        foreach ($subjects as $subject) {
            MataPelajaran::query()->firstOrCreate(
                ['kode_mapel' => $subject['kode']],
                [
                    'nama_mapel' => $subject['nama'],
                    'kelompok' => $subject['kelompok'],
                    'kkm' => $subject['kkm'],
                    'deskripsi' => $subject['deskripsi'],
                    'is_aktif' => true,
                ],
            );
        }
    }
}
