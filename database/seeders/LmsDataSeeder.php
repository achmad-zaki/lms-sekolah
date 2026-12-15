<?php

namespace Database\Seeders;

use App\Models\Guru;
use App\Models\Kelas;
use App\Models\KelasSiswa;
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

        $gurus = [];
        foreach ($guruData as $item) {
            $gurus[] = Guru::query()->firstOrCreate(
                ['nip' => $item['nip']],
                [
                    'nama_lengkap' => $item['nama'],
                    'jenis_kelamin' => $item['jk'],
                    'bidang_keahlian' => $item['bidang'],
                    'pendidikan_terakhir' => 'S1/S2',
                    'status_kepegawaian' => 'pns',
                    'is_aktif' => true,
                ],
            );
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
    }
}
