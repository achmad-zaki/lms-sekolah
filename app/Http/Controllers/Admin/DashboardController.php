<?php

namespace App\Http\Controllers\Admin;

use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Support\HardcodedLmsData;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $semester = $request->string('semester')->toString();
        if (! in_array($semester, ['genap', 'ganjil'], true)) {
            $semester = 'genap';
        }

        $enrollmentRange = $request->string('enrollment_range')->toString();
        if (! in_array($enrollmentRange, ['6m', '12m'], true)) {
            $enrollmentRange = '6m';
        }

        $attendanceDays = (int) $request->input('attendance_days', 15);
        if (! in_array($attendanceDays, [7, 15, 30], true)) {
            $attendanceDays = 15;
        }

        $paymentPeriod = $request->string('payment_period')->toString();
        if (! in_array($paymentPeriod, ['this_month', 'last_month', 'all'], true)) {
            $paymentPeriod = 'this_month';
        }

        $today = CarbonImmutable::today();
        $classes = array_values(array_filter(
            HardcodedLmsData::classes(),
            fn (array $class): bool => $class['semester'] === $semester,
        ));
        $semesterClassIds = array_column($classes, 'id');

        $semesterStudents = array_values(array_filter(
            HardcodedLmsData::students($today),
            fn (array $student): bool => in_array($student['school_class_id'], $semesterClassIds, true),
        ));

        $activeStudentsCount = count(array_filter(
            $semesterStudents,
            fn (array $student): bool => $student['status'] === StudentStatus::Active,
        ));

        $pendingStudentsCount = count(array_filter(
            $semesterStudents,
            fn (array $student): bool => $student['status'] === StudentStatus::Pending,
        ));

        $recentCutoff = $today->subDays(29);
        $previousStart = $today->subDays(59);
        $previousEnd = $today->subDays(30);

        $recentEnrolled = count(array_filter(
            $semesterStudents,
            fn (array $student): bool => $student['enrolled_at']->greaterThanOrEqualTo($recentCutoff),
        ));

        $previousEnrolled = count(array_filter(
            $semesterStudents,
            fn (array $student): bool => $student['enrolled_at']->betweenIncluded($previousStart, $previousEnd),
        ));

        $activeClasses = array_values(array_filter(
            $classes,
            fn (array $class): bool => $class['is_active'],
        ));

        $activeClassesCount = count($activeClasses);
        $totalSubjectsCount = array_sum(array_column($activeClasses, 'subject_count'));

        $submissionCounts = HardcodedLmsData::submissionCounts($semester, $today);

        $semesterPayments = array_values(array_filter(
            HardcodedLmsData::payments($today),
            fn (array $payment): bool => $payment['semester'] === $semester,
        ));

        $thisMonthStart = $today->startOfMonth();
        $lastMonthStart = $today->subMonth()->startOfMonth();
        $lastMonthEnd = $today->subMonth()->endOfMonth();

        $paidThisMonth = array_values(array_filter(
            $semesterPayments,
            fn (array $payment): bool => $payment['status'] === PaymentStatus::Paid
                && $payment['paid_at'] !== null
                && $payment['paid_at']->greaterThanOrEqualTo($thisMonthStart),
        ));

        $paidThisMonthTotal = array_sum(array_column($paidThisMonth, 'amount'));
        $paidThisMonthCount = count($paidThisMonth);

        $paidLastMonthTotal = array_sum(array_column(array_filter(
            $semesterPayments,
            fn (array $payment): bool => $payment['status'] === PaymentStatus::Paid
                && $payment['paid_at'] !== null
                && $payment['paid_at']->betweenIncluded($lastMonthStart, $lastMonthEnd),
        ), 'amount'));

        $enrollmentChart = $this->buildEnrollmentChart(
            $semesterStudents,
            $enrollmentRange === '12m' ? 12 : 6,
            $today,
        );

        $attendanceChart = HardcodedLmsData::attendanceChart($semester, $attendanceDays, $today);

        $sortedStudents = $semesterStudents;
        usort($sortedStudents, function (array $a, array $b): int {
            $dateCompare = $b['enrolled_at']->timestamp <=> $a['enrolled_at']->timestamp;

            return $dateCompare !== 0 ? $dateCompare : ($b['id'] <=> $a['id']);
        });

        $latestRegistrations = array_map(
            fn (array $student): array => [
                'id' => $student['id'],
                'student_number' => $student['student_number'],
                'name' => $student['name'],
                'email' => $student['email'],
                'class_name' => $student['class_name'],
                'homeroom_teacher' => $student['homeroom_teacher'],
                'status' => $student['status']->value,
                'status_label' => $student['status']->label(),
                'enrolled_at' => $student['enrolled_at']->toDateString(),
                'enrolled_label' => $student['enrolled_at']->format('d/m/Y'),
            ],
            array_slice($sortedStudents, 0, 6),
        );

        $filteredPayments = array_values(array_filter(
            $semesterPayments,
            function (array $payment) use ($paymentPeriod, $thisMonthStart, $lastMonthStart, $lastMonthEnd): bool {
                if ($paymentPeriod === 'this_month') {
                    return $payment['due_date']->greaterThanOrEqualTo($thisMonthStart);
                }

                if ($paymentPeriod === 'last_month') {
                    return $payment['due_date']->betweenIncluded($lastMonthStart, $lastMonthEnd);
                }

                return true;
            },
        ));

        usort($filteredPayments, function (array $a, array $b): int {
            $dateCompare = $b['due_date']->timestamp <=> $a['due_date']->timestamp;

            return $dateCompare !== 0 ? $dateCompare : ($b['id'] <=> $a['id']);
        });

        $latestPayments = array_map(
            fn (array $payment): array => [
                'id' => $payment['id'],
                'student_name' => $payment['student_name'],
                'class_name' => $payment['class_name'],
                'package_name' => $payment['package_name'],
                'amount' => $payment['amount'],
                'status' => $payment['status']->value,
                'status_label' => $payment['status']->label(),
                'date_label' => ($payment['paid_at'] ?? $payment['due_date'])->format('d/m/Y'),
            ],
            array_slice($filteredPayments, 0, 6),
        );

        usort($activeClasses, function (array $a, array $b): int {
            $gradeCompare = $a['grade_level']->value <=> $b['grade_level']->value;

            return $gradeCompare !== 0 ? $gradeCompare : ($a['name'] <=> $b['name']);
        });

        $classOptions = array_map(
            fn (array $schoolClass): array => [
                'id' => $schoolClass['id'],
                'name' => $schoolClass['name'],
                'grade_level' => $schoolClass['grade_level']->value,
            ],
            $activeClasses,
        );

        $studentsByName = $semesterStudents;
        usort($studentsByName, fn (array $a, array $b): int => $a['name'] <=> $b['name']);

        $studentOptions = array_map(
            fn (array $student): array => [
                'id' => $student['id'],
                'student_number' => $student['student_number'],
                'name' => $student['name'],
            ],
            array_slice($studentsByName, 0, 60),
        );

        return Inertia::render('dashboard', [
            'filters' => [
                'semester' => $semester,
                'enrollment_range' => $enrollmentRange,
                'attendance_days' => $attendanceDays,
                'payment_period' => $paymentPeriod,
            ],
            'kpis' => [
                'active_students' => [
                    'value' => $activeStudentsCount,
                    'pending_count' => $pendingStudentsCount,
                    'delta_percent' => $this->percentageDelta($recentEnrolled, $previousEnrolled),
                    'comparison_label' => '30 hari terakhir',
                ],
                'active_classes' => [
                    'value' => $activeClassesCount,
                    'subject_total' => $totalSubjectsCount,
                    'comparison_label' => "Semester {$semester}",
                ],
                'submissions' => [
                    'value' => $submissionCounts['recent'],
                    'delta_percent' => $this->percentageDelta($submissionCounts['recent'], $submissionCounts['previous']),
                    'comparison_label' => '30 hari terakhir',
                ],
                'paid_tuition' => [
                    'value' => $paidThisMonthTotal,
                    'paid_count' => $paidThisMonthCount,
                    'delta_percent' => $this->percentageDelta($paidThisMonthTotal, $paidLastMonthTotal),
                    'comparison_label' => 'Bulan berjalan',
                ],
            ],
            'enrollmentChart' => $enrollmentChart,
            'attendanceChart' => $attendanceChart,
            'latestRegistrations' => $latestRegistrations,
            'latestPayments' => $latestPayments,
            'quickEntryOptions' => [
                'classes' => $classOptions,
                'students' => $studentOptions,
            ],
        ]);
    }

    /**
     * @param  list<array{enrolled_at: CarbonImmutable}>  $students
     * @return list<array{key: string, label: string, full_label: string, count: int, delta_percent: float|null}>
     */
    private function buildEnrollmentChart(array $students, int $months, CarbonImmutable $today): array
    {
        $startDate = $today->subMonths($months)->startOfMonth();

        $countsByMonth = [];
        foreach ($students as $student) {
            if ($student['enrolled_at']->lessThan($startDate)) {
                continue;
            }

            $monthKey = $student['enrolled_at']->format('Y-m');
            $countsByMonth[$monthKey] = ($countsByMonth[$monthKey] ?? 0) + 1;
        }

        $points = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $month = $today->subMonths($i)->startOfMonth();
            $key = $month->format('Y-m');
            $prevKey = $month->subMonth()->format('Y-m');

            $count = $countsByMonth[$key] ?? 0;
            $previousCount = $countsByMonth[$prevKey] ?? 0;
            $monthName = HardcodedLmsData::MONTH_LABELS[$month->month] ?? $month->format('M');

            $points[] = [
                'key' => $key,
                'label' => $monthName,
                'full_label' => "{$monthName} {$month->year}",
                'count' => $count,
                'delta_percent' => $this->percentageDelta($count, $previousCount),
            ];
        }

        return $points;
    }

    private function percentageDelta(int|float $current, int|float $previous): ?float
    {
        if ($previous <= 0) {
            return null;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
}
