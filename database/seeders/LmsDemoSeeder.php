<?php

namespace Database\Seeders;

use App\Enums\GradeLevel;
use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use App\Models\AssignmentSubmission;
use App\Models\DailyAttendanceSummary;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\TuitionPayment;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class LmsDemoSeeder extends Seeder
{
    public function run(): void
    {
        $today = CarbonImmutable::today();

        $classDefinitions = [
            ['code' => 'X-IPA-1', 'name' => 'X IPA 1', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Dra. Siti Rahmawati', 'semester' => 'genap', 'subject_count' => 13, 'capacity' => 36],
            ['code' => 'X-IPA-2', 'name' => 'X IPA 2', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Budi Santoso, S.Pd.', 'semester' => 'genap', 'subject_count' => 13, 'capacity' => 36],
            ['code' => 'X-IPS-1', 'name' => 'X IPS 1', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Rina Kartika, M.Pd.', 'semester' => 'genap', 'subject_count' => 12, 'capacity' => 34],
            ['code' => 'XI-IPA-1', 'name' => 'XI IPA 1', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Drs. Hendra Wijaya', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36],
            ['code' => 'XI-IPA-2', 'name' => 'XI IPA 2', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Nurul Hidayah, S.Si.', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36],
            ['code' => 'XI-IPS-1', 'name' => 'XI IPS 1', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Agus Setiawan, S.Pd.', 'semester' => 'genap', 'subject_count' => 12, 'capacity' => 34],
            ['code' => 'XII-IPA-1', 'name' => 'XII IPA 1', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Dewi Lestari, M.Pd.', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36],
            ['code' => 'XII-IPA-2', 'name' => 'XII IPA 2', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Fajar Pratama, S.Pd.', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36],
            ['code' => 'XII-IPS-1', 'name' => 'XII IPS 1', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Lilis Suryani, S.Pd.', 'semester' => 'genap', 'subject_count' => 12, 'capacity' => 34],
            ['code' => 'X-IPA-1-G1', 'name' => 'X IPA 1 (Ganjil)', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Dra. Siti Rahmawati', 'semester' => 'ganjil', 'subject_count' => 12, 'capacity' => 36],
            ['code' => 'XI-IPA-1-G1', 'name' => 'XI IPA 1 (Ganjil)', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Drs. Hendra Wijaya', 'semester' => 'ganjil', 'subject_count' => 13, 'capacity' => 36],
            ['code' => 'XII-IPA-1-G1', 'name' => 'XII IPA 1 (Ganjil)', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Dewi Lestari, M.Pd.', 'semester' => 'ganjil', 'subject_count' => 13, 'capacity' => 36],
        ];

        $classesBySemester = [
            'genap' => [],
            'ganjil' => [],
        ];

        foreach ($classDefinitions as $definition) {
            $schoolClass = SchoolClass::query()->updateOrCreate(
                ['code' => $definition['code']],
                [
                    'name' => $definition['name'],
                    'grade_level' => $definition['grade_level'],
                    'homeroom_teacher' => $definition['homeroom_teacher'],
                    'academic_year' => '2025/2026',
                    'semester' => $definition['semester'],
                    'subject_count' => $definition['subject_count'],
                    'capacity' => $definition['capacity'],
                    'is_active' => true,
                ],
            );

            $classesBySemester[$definition['semester']][] = $schoolClass;
        }

        $firstNames = [
            'Aisyah', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Farhan', 'Gita', 'Hafiz',
            'Intan', 'Joko', 'Kezia', 'Lukman', 'Mutiara', 'Naufal', 'Olivia', 'Putra',
            'Qori', 'Rafi', 'Salsa', 'Tegar', 'Ulfa', 'Vino', 'Wulan', 'Yusuf', 'Zahra',
        ];
        $lastNames = [
            'Pratama', 'Wulandari', 'Nugroho', 'Sari', 'Hidayat', 'Kusuma', 'Saputra',
            'Azzahra', 'Maulana', 'Permata', 'Ramadhan', 'Utami', 'Wibowo', 'Handayani',
        ];

        $monthlyDistribution = [
            11 => 14,
            10 => 16,
            9 => 19,
            8 => 22,
            7 => 18,
            6 => 24,
            5 => 31,
            4 => 42,
            3 => 26,
            2 => 36,
            1 => 21,
            0 => 29,
        ];

        $genapClasses = $classesBySemester['genap'];
        $ganjilClasses = $classesBySemester['ganjil'];
        $studentSequence = 1;
        $createdStudents = [];

        foreach ($monthlyDistribution as $monthsAgo => $count) {
            $monthStart = $today->subMonths($monthsAgo)->startOfMonth();
            $maxDay = $monthsAgo === 0 ? max(1, $today->day) : min(26, $monthStart->daysInMonth);

            for ($i = 0; $i < $count; $i++) {
                $firstName = $firstNames[($studentSequence * 3 + $i) % count($firstNames)];
                $lastName = $lastNames[($studentSequence * 5 + $i) % count($lastNames)];
                $day = ($i % $maxDay) + 1;
                $enrolledDate = $monthStart->day($day);

                $isGanjil = $monthsAgo >= 6 && $i % 3 === 0;
                $pool = $isGanjil ? $ganjilClasses : $genapClasses;
                $schoolClass = $pool[$studentSequence % count($pool)];

                $status = StudentStatus::Active;
                if ($monthsAgo === 0 && $i >= $count - 4 && $i % 2 === 0) {
                    $status = StudentStatus::Pending;
                } elseif ($monthsAgo === 1 && $i === 0) {
                    $status = StudentStatus::Pending;
                }

                $studentNumber = sprintf('2026%05d', $studentSequence);
                $student = Student::query()->updateOrCreate(
                    ['student_number' => $studentNumber],
                    [
                        'name' => "{$firstName} {$lastName}",
                        'email' => strtolower("{$firstName}.{$lastName}.{$studentSequence}@siswa.sekolah.sch.id"),
                        'school_class_id' => $schoolClass->id,
                        'status' => $status,
                        'enrolled_at' => $enrolledDate->toDateString(),
                        'academic_year' => '2025/2026',
                    ],
                );

                $createdStudents[] = $student;
                $studentSequence++;
            }
        }

        if (AssignmentSubmission::query()->count() === 0) {
            $assignmentTitles = [
                'Latihan Aljabar Linear',
                'Laporan Praktikum Fisika Dasar',
                'Ringkasan Sejarah Pergerakan Nasional',
                'Analisis Teks Argumentasi Bahasa Indonesia',
                'Lembar Kerja Biologi Sel',
                'Kuis Ekonomi Mikro',
            ];

            $submissions = [];
            $activeStudents = array_values(array_filter(
                $createdStudents,
                fn (Student $student): bool => $student->status === StudentStatus::Active,
            ));

            for ($dayOffset = 0; $dayOffset < 60; $dayOffset++) {
                $dailyCount = $dayOffset < 30 ? 8 + ($dayOffset % 5) : 6 + ($dayOffset % 4);
                $date = $today->subDays($dayOffset);

                for ($k = 0; $k < $dailyCount; $k++) {
                    $student = $activeStudents[($dayOffset * 7 + $k) % count($activeStudents)];
                    $submissions[] = [
                        'school_class_id' => $student->school_class_id,
                        'student_id' => $student->id,
                        'title' => $assignmentTitles[($dayOffset + $k) % count($assignmentTitles)],
                        'submitted_at' => $date->setTime(8 + ($k % 8), ($k * 13) % 60)->toDateTimeString(),
                        'score' => 76 + (($dayOffset + $k * 3) % 23),
                        'created_at' => now()->toDateTimeString(),
                        'updated_at' => now()->toDateTimeString(),
                    ];
                }
            }

            foreach (array_chunk($submissions, 100) as $chunk) {
                AssignmentSubmission::query()->insert($chunk);
            }
        }

        $attendanceOffsets = [
            GradeLevel::GradeTen->value => [86, 89, 84, 90, 91, 88, 87, 92, 85, 89, 93, 91, 88, 90, 92],
            GradeLevel::GradeEleven->value => [90, 92, 89, 93, 94, 91, 90, 95, 92, 93, 91, 94, 93, 92, 95],
            GradeLevel::GradeTwelve->value => [93, 95, 92, 94, 96, 94, 93, 97, 95, 96, 94, 96, 95, 97, 96],
        ];

        foreach (['genap', 'ganjil'] as $semester) {
            for ($dayOffset = 29; $dayOffset >= 0; $dayOffset--) {
                $date = $today->subDays($dayOffset);
                $index = (29 - $dayOffset) % 15;

                foreach (GradeLevel::cases() as $grade) {
                    $baseRate = $attendanceOffsets[$grade->value][$index];
                    $rateAdjustment = $semester === 'ganjil' ? -2 : 0;
                    $total = 108;
                    $present = (int) round($total * (($baseRate + $rateAdjustment) / 100));
                    $rate = round(($present / $total) * 100, 2);

                    DailyAttendanceSummary::query()->updateOrCreate(
                        [
                            'recorded_date' => $date->toDateString(),
                            'grade_level' => $grade->value,
                            'academic_year' => '2025/2026',
                            'semester' => $semester,
                        ],
                        [
                            'present_count' => $present,
                            'total_count' => $total,
                            'attendance_rate' => $rate,
                        ],
                    );
                }
            }
        }

        if (TuitionPayment::query()->count() === 0) {
            $packages = [
                ['name' => 'SPP Bulanan', 'amount' => 450000],
                ['name' => 'Uang Praktikum', 'amount' => 275000],
                ['name' => 'Kegiatan Semester', 'amount' => 350000],
            ];

            $recentStudents = array_slice(array_reverse($createdStudents), 0, 28);

            foreach ($recentStudents as $idx => $student) {
                $pkg = $packages[$idx % count($packages)];
                $isLastMonth = $idx >= 14;
                $dueDate = $isLastMonth
                    ? $today->subMonth()->day(min(25, 8 + ($idx % 14)))
                    : $today->day(min($today->day, max(1, $today->day - ($idx % 10))));

                $status = PaymentStatus::Paid;
                $paidAt = $dueDate->toDateString();

                if ($idx % 5 === 1) {
                    $status = PaymentStatus::Overdue;
                    $paidAt = null;
                } elseif ($idx % 5 === 3) {
                    $status = PaymentStatus::Pending;
                    $paidAt = null;
                }

                TuitionPayment::query()->create([
                    'student_id' => $student->id,
                    'package_name' => $pkg['name'],
                    'amount' => $pkg['amount'],
                    'status' => $status,
                    'paid_at' => $paidAt,
                    'due_date' => $dueDate->toDateString(),
                    'academic_year' => '2025/2026',
                    'semester' => $idx % 7 === 0 ? 'ganjil' : 'genap',
                ]);
            }
        }
    }
}
