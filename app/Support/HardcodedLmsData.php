<?php

namespace App\Support;

use App\Enums\GradeLevel;
use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use Carbon\CarbonImmutable;

class HardcodedLmsData
{
    /**
     * @var array<int, string>
     */
    public const array MONTH_LABELS = [
        1 => 'Jan',
        2 => 'Feb',
        3 => 'Mar',
        4 => 'Apr',
        5 => 'Mei',
        6 => 'Jun',
        7 => 'Jul',
        8 => 'Agu',
        9 => 'Sep',
        10 => 'Okt',
        11 => 'Nov',
        12 => 'Des',
    ];

    /**
     * @return list<array{
     *     id: int,
     *     code: string,
     *     name: string,
     *     grade_level: GradeLevel,
     *     homeroom_teacher: string,
     *     academic_year: string,
     *     semester: string,
     *     subject_count: int,
     *     capacity: int,
     *     is_active: bool
     * }>
     */
    public static function classes(): array
    {
        return [
            ['id' => 1, 'code' => 'X-IPA-1', 'name' => 'X IPA 1', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Dra. Siti Rahmawati', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 13, 'capacity' => 36, 'is_active' => true],
            ['id' => 2, 'code' => 'X-IPA-2', 'name' => 'X IPA 2', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Budi Santoso, S.Pd.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 13, 'capacity' => 36, 'is_active' => true],
            ['id' => 3, 'code' => 'X-IPS-1', 'name' => 'X IPS 1', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Rina Kartika, M.Pd.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 12, 'capacity' => 34, 'is_active' => true],
            ['id' => 4, 'code' => 'XI-IPA-1', 'name' => 'XI IPA 1', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Drs. Hendra Wijaya', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36, 'is_active' => true],
            ['id' => 5, 'code' => 'XI-IPA-2', 'name' => 'XI IPA 2', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Nurul Hidayah, S.Si.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36, 'is_active' => true],
            ['id' => 6, 'code' => 'XI-IPS-1', 'name' => 'XI IPS 1', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Agus Setiawan, S.Pd.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 12, 'capacity' => 34, 'is_active' => true],
            ['id' => 7, 'code' => 'XII-IPA-1', 'name' => 'XII IPA 1', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Dewi Lestari, M.Pd.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36, 'is_active' => true],
            ['id' => 8, 'code' => 'XII-IPA-2', 'name' => 'XII IPA 2', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Fajar Pratama, S.Pd.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 14, 'capacity' => 36, 'is_active' => true],
            ['id' => 9, 'code' => 'XII-IPS-1', 'name' => 'XII IPS 1', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Lilis Suryani, S.Pd.', 'academic_year' => '2025/2026', 'semester' => 'genap', 'subject_count' => 12, 'capacity' => 34, 'is_active' => true],
            ['id' => 10, 'code' => 'X-IPA-1-G1', 'name' => 'X IPA 1 (Ganjil)', 'grade_level' => GradeLevel::GradeTen, 'homeroom_teacher' => 'Dra. Siti Rahmawati', 'academic_year' => '2025/2026', 'semester' => 'ganjil', 'subject_count' => 12, 'capacity' => 36, 'is_active' => true],
            ['id' => 11, 'code' => 'XI-IPA-1-G1', 'name' => 'XI IPA 1 (Ganjil)', 'grade_level' => GradeLevel::GradeEleven, 'homeroom_teacher' => 'Drs. Hendra Wijaya', 'academic_year' => '2025/2026', 'semester' => 'ganjil', 'subject_count' => 13, 'capacity' => 36, 'is_active' => true],
            ['id' => 12, 'code' => 'XII-IPA-1-G1', 'name' => 'XII IPA 1 (Ganjil)', 'grade_level' => GradeLevel::GradeTwelve, 'homeroom_teacher' => 'Dewi Lestari, M.Pd.', 'academic_year' => '2025/2026', 'semester' => 'ganjil', 'subject_count' => 13, 'capacity' => 36, 'is_active' => true],
        ];
    }

    /**
     * @return list<array{
     *     id: int,
     *     student_number: string,
     *     name: string,
     *     email: string,
     *     school_class_id: int,
     *     class_name: string,
     *     homeroom_teacher: string,
     *     semester: string,
     *     status: StudentStatus,
     *     enrolled_at: CarbonImmutable
     * }>
     */
    public static function students(?CarbonImmutable $today = null): array
    {
        $today ??= CarbonImmutable::today();
        $classes = self::classes();

        $genapClasses = array_values(array_filter(
            $classes,
            fn (array $class): bool => $class['semester'] === 'genap',
        ));
        $ganjilClasses = array_values(array_filter(
            $classes,
            fn (array $class): bool => $class['semester'] === 'ganjil',
        ));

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

        $students = [];
        $sequence = 1;

        foreach ($monthlyDistribution as $monthsAgo => $count) {
            $monthStart = $today->subMonths($monthsAgo)->startOfMonth();
            $maxDay = $monthsAgo === 0 ? max(1, $today->day) : min(26, $monthStart->daysInMonth);

            for ($i = 0; $i < $count; $i++) {
                $firstName = $firstNames[($sequence * 3 + $i) % count($firstNames)];
                $lastName = $lastNames[($sequence * 5 + $i) % count($lastNames)];
                $day = ($i % $maxDay) + 1;
                $enrolledDate = $monthStart->day($day);

                $isGanjil = $monthsAgo >= 6 && $i % 3 === 0;
                $pool = $isGanjil ? $ganjilClasses : $genapClasses;
                $schoolClass = $pool[$sequence % count($pool)];

                $status = StudentStatus::Active;
                if ($monthsAgo === 0 && $i >= $count - 4 && $i % 2 === 0) {
                    $status = StudentStatus::Pending;
                } elseif ($monthsAgo === 1 && $i === 0) {
                    $status = StudentStatus::Pending;
                }

                $students[] = [
                    'id' => $sequence,
                    'student_number' => sprintf('2026%05d', $sequence),
                    'name' => "{$firstName} {$lastName}",
                    'email' => strtolower("{$firstName}.{$lastName}.{$sequence}@siswa.sekolah.sch.id"),
                    'school_class_id' => $schoolClass['id'],
                    'class_name' => $schoolClass['name'],
                    'homeroom_teacher' => $schoolClass['homeroom_teacher'],
                    'semester' => $schoolClass['semester'],
                    'status' => $status,
                    'enrolled_at' => $enrolledDate,
                ];

                $sequence++;
            }
        }

        return $students;
    }

    /**
     * @return array{recent: int, previous: int}
     */
    public static function submissionCounts(string $semester, ?CarbonImmutable $today = null): array
    {
        $today ??= CarbonImmutable::today();
        $students = self::students($today);
        $activeStudents = array_values(array_filter(
            $students,
            fn (array $student): bool => $student['status'] === StudentStatus::Active,
        ));

        $recent = 0;
        $previous = 0;

        for ($dayOffset = 0; $dayOffset < 60; $dayOffset++) {
            $dailyCount = $dayOffset < 30 ? 8 + ($dayOffset % 5) : 6 + ($dayOffset % 4);
            $date = $today->subDays($dayOffset);

            for ($k = 0; $k < $dailyCount; $k++) {
                $student = $activeStudents[($dayOffset * 7 + $k) % count($activeStudents)];
                if ($student['semester'] !== $semester) {
                    continue;
                }

                $submittedAt = $date->setTime(8 + ($k % 8), ($k * 13) % 60);
                if ($submittedAt >= $today->subDays(29)->startOfDay()) {
                    $recent++;
                } elseif ($submittedAt >= $today->subDays(59)->startOfDay()) {
                    $previous++;
                }
            }
        }

        return [
            'recent' => $recent,
            'previous' => $previous,
        ];
    }

    /**
     * @return array{
     *     days: list<array{date: string, label: string, full_label: string}>,
     *     series: list<array{key: string, label: string, values: list<float|null>}>
     * }
     */
    public static function attendanceChart(string $semester, int $daysCount, ?CarbonImmutable $today = null): array
    {
        $today ??= CarbonImmutable::today();
        $attendanceOffsets = [
            GradeLevel::GradeTen->value => [86, 89, 84, 90, 91, 88, 87, 92, 85, 89, 93, 91, 88, 90, 92],
            GradeLevel::GradeEleven->value => [90, 92, 89, 93, 94, 91, 90, 95, 92, 93, 91, 94, 93, 92, 95],
            GradeLevel::GradeTwelve->value => [93, 95, 92, 94, 96, 94, 93, 97, 95, 96, 94, 96, 95, 97, 96],
        ];

        $indexed = [];
        for ($dayOffset = 29; $dayOffset >= 0; $dayOffset--) {
            $date = $today->subDays($dayOffset);
            $index = (29 - $dayOffset) % 15;

            foreach (GradeLevel::cases() as $grade) {
                $baseRate = $attendanceOffsets[$grade->value][$index];
                $rateAdjustment = $semester === 'ganjil' ? -2 : 0;
                $total = 108;
                $present = (int) round($total * (($baseRate + $rateAdjustment) / 100));
                $indexed[$grade->value][$date->toDateString()] = round(($present / $total) * 100, 2);
            }
        }

        $days = [];
        for ($i = $daysCount - 1; $i >= 0; $i--) {
            $day = $today->subDays($i);
            $monthName = self::MONTH_LABELS[$day->month] ?? $day->format('M');
            $days[] = [
                'date' => $day->toDateString(),
                'label' => $day->format('j'),
                'full_label' => "{$day->day} {$monthName} {$day->year}",
            ];
        }

        $series = [];
        foreach (GradeLevel::cases() as $grade) {
            $values = [];
            foreach ($days as $day) {
                $values[] = $indexed[$grade->value][$day['date']] ?? null;
            }

            $series[] = [
                'key' => $grade->value,
                'label' => $grade->label(),
                'values' => $values,
            ];
        }

        return [
            'days' => $days,
            'series' => $series,
        ];
    }

    /**
     * @return list<array{
     *     id: int,
     *     student_id: int,
     *     student_name: string,
     *     student_number: string,
     *     class_name: string,
     *     package_name: string,
     *     amount: int,
     *     status: PaymentStatus,
     *     paid_at: CarbonImmutable|null,
     *     due_date: CarbonImmutable,
     *     semester: string
     * }>
     */
    public static function payments(?CarbonImmutable $today = null): array
    {
        $today ??= CarbonImmutable::today();
        $packages = [
            ['name' => 'SPP Bulanan', 'amount' => 450000],
            ['name' => 'Uang Praktikum', 'amount' => 275000],
            ['name' => 'Kegiatan Semester', 'amount' => 350000],
        ];

        $recentStudents = array_slice(array_reverse(self::students($today)), 0, 28);
        $payments = [];

        foreach ($recentStudents as $idx => $student) {
            $pkg = $packages[$idx % count($packages)];
            $isLastMonth = $idx >= 14;
            $dueDate = $isLastMonth
                ? $today->subMonth()->day(min(25, 8 + ($idx % 14)))
                : $today->day(min($today->day, max(1, $today->day - ($idx % 10))));

            $status = PaymentStatus::Paid;
            $paidAt = $dueDate;

            if ($idx % 5 === 1) {
                $status = PaymentStatus::Overdue;
                $paidAt = null;
            } elseif ($idx % 5 === 3) {
                $status = PaymentStatus::Pending;
                $paidAt = null;
            }

            $payments[] = [
                'id' => $idx + 1,
                'student_id' => $student['id'],
                'student_name' => $student['name'],
                'student_number' => $student['student_number'],
                'class_name' => $student['class_name'],
                'package_name' => $pkg['name'],
                'amount' => $pkg['amount'],
                'status' => $status,
                'paid_at' => $paidAt,
                'due_date' => $dueDate,
                'semester' => $idx % 7 === 0 ? 'ganjil' : 'genap',
            ];
        }

        return $payments;
    }
}
