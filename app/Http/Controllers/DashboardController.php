<?php

namespace App\Http\Controllers;

use App\Enums\GradeLevel;
use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use App\Models\AssignmentSubmission;
use App\Models\DailyAttendanceSummary;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\TuitionPayment;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const array MONTH_LABELS = [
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
        $semesterClassIds = SchoolClass::query()
            ->where('semester', $semester)
            ->pluck('id');

        $activeStudentsCount = Student::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->where('status', StudentStatus::Active)
            ->count();

        $pendingStudentsCount = Student::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->where('status', StudentStatus::Pending)
            ->count();

        $recentEnrolled = Student::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->whereDate('enrolled_at', '>=', $today->subDays(29)->toDateString())
            ->count();

        $previousEnrolled = Student::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->whereDate('enrolled_at', '>=', $today->subDays(59)->toDateString())
            ->whereDate('enrolled_at', '<=', $today->subDays(30)->toDateString())
            ->count();

        $activeClassesQuery = SchoolClass::query()
            ->where('semester', $semester)
            ->where('is_active', true);

        $activeClassesCount = (clone $activeClassesQuery)->count();
        $totalSubjectsCount = (int) (clone $activeClassesQuery)->sum('subject_count');

        $recentSubmissions = AssignmentSubmission::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->where('submitted_at', '>=', $today->subDays(29)->startOfDay())
            ->count();

        $previousSubmissions = AssignmentSubmission::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->where('submitted_at', '>=', $today->subDays(59)->startOfDay())
            ->where('submitted_at', '<', $today->subDays(29)->startOfDay())
            ->count();

        $paidThisMonthQuery = TuitionPayment::query()
            ->where('semester', $semester)
            ->where('status', PaymentStatus::Paid)
            ->whereDate('paid_at', '>=', $today->startOfMonth()->toDateString());

        $paidThisMonthTotal = (int) (clone $paidThisMonthQuery)->sum('amount');
        $paidThisMonthCount = (clone $paidThisMonthQuery)->count();

        $paidLastMonthTotal = (int) TuitionPayment::query()
            ->where('semester', $semester)
            ->where('status', PaymentStatus::Paid)
            ->whereDate('paid_at', '>=', $today->subMonth()->startOfMonth()->toDateString())
            ->whereDate('paid_at', '<=', $today->subMonth()->endOfMonth()->toDateString())
            ->sum('amount');

        $enrollmentChart = $this->buildEnrollmentChart(
            $semesterClassIds->all(),
            $enrollmentRange === '12m' ? 12 : 6,
            $today,
        );

        $attendanceChart = $this->buildAttendanceChart($semester, $attendanceDays, $today);

        $latestRegistrations = Student::query()
            ->with('schoolClass:id,name,grade_level,homeroom_teacher')
            ->whereIn('school_class_id', $semesterClassIds)
            ->orderByDesc('enrolled_at')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->toBase()
            ->map(fn (Student $student): array => [
                'id' => $student->id,
                'student_number' => $student->student_number,
                'name' => $student->name,
                'email' => $student->email,
                'class_name' => $student->schoolClass->name ?? '-',
                'homeroom_teacher' => $student->schoolClass->homeroom_teacher ?? '-',
                'status' => $student->status->value,
                'status_label' => $student->status->label(),
                'enrolled_at' => $student->enrolled_at->toDateString(),
                'enrolled_label' => $student->enrolled_at->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $paymentsQuery = TuitionPayment::query()
            ->with('student.schoolClass:id,name')
            ->where('semester', $semester);

        if ($paymentPeriod === 'this_month') {
            $paymentsQuery->whereDate('due_date', '>=', $today->startOfMonth()->toDateString());
        } elseif ($paymentPeriod === 'last_month') {
            $paymentsQuery
                ->whereDate('due_date', '>=', $today->subMonth()->startOfMonth()->toDateString())
                ->whereDate('due_date', '<=', $today->subMonth()->endOfMonth()->toDateString());
        }

        $latestPayments = $paymentsQuery
            ->orderByDesc('due_date')
            ->orderByDesc('id')
            ->limit(6)
            ->get()
            ->toBase()
            ->map(fn (TuitionPayment $payment): array => [
                'id' => $payment->id,
                'student_name' => $payment->student->name ?? '-',
                'class_name' => $payment->student->schoolClass->name ?? '-',
                'package_name' => $payment->package_name,
                'amount' => $payment->amount,
                'status' => $payment->status->value,
                'status_label' => $payment->status->label(),
                'date_label' => ($payment->paid_at ?? $payment->due_date)->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $classOptions = SchoolClass::query()
            ->where('semester', $semester)
            ->where('is_active', true)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level'])
            ->toBase()
            ->map(fn (SchoolClass $schoolClass): array => [
                'id' => $schoolClass->id,
                'name' => $schoolClass->name,
                'grade_level' => $schoolClass->grade_level->value,
            ])
            ->values()
            ->all();

        $studentOptions = Student::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->orderBy('name')
            ->limit(60)
            ->get(['id', 'student_number', 'name'])
            ->toBase()
            ->map(fn (Student $student): array => [
                'id' => $student->id,
                'student_number' => $student->student_number,
                'name' => $student->name,
            ])
            ->values()
            ->all();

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
                    'value' => $recentSubmissions,
                    'delta_percent' => $this->percentageDelta($recentSubmissions, $previousSubmissions),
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
     * @param  array<int, int>  $classIds
     * @return list<array{key: string, label: string, full_label: string, count: int, delta_percent: float|null}>
     */
    private function buildEnrollmentChart(array $classIds, int $months, CarbonImmutable $today): array
    {
        $startDate = $today->subMonths($months)->startOfMonth();

        $students = Student::query()
            ->whereIn('school_class_id', $classIds)
            ->whereDate('enrolled_at', '>=', $startDate->toDateString())
            ->get(['enrolled_at']);

        $countsByMonth = [];
        foreach ($students as $student) {
            $monthKey = $student->enrolled_at->format('Y-m');
            $countsByMonth[$monthKey] = ($countsByMonth[$monthKey] ?? 0) + 1;
        }

        $points = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $month = $today->subMonths($i)->startOfMonth();
            $key = $month->format('Y-m');
            $prevKey = $month->subMonth()->format('Y-m');

            $count = $countsByMonth[$key] ?? 0;
            $previousCount = $countsByMonth[$prevKey] ?? 0;
            $monthName = self::MONTH_LABELS[$month->month] ?? $month->format('M');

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

    /**
     * @return array{
     *     days: list<array{date: string, label: string, full_label: string}>,
     *     series: list<array{key: string, label: string, values: list<float|null>}>
     * }
     */
    private function buildAttendanceChart(string $semester, int $daysCount, CarbonImmutable $today): array
    {
        $startDate = $today->subDays($daysCount - 1);

        $rows = DailyAttendanceSummary::query()
            ->where('semester', $semester)
            ->whereDate('recorded_date', '>=', $startDate->toDateString())
            ->orderBy('recorded_date')
            ->get(['recorded_date', 'grade_level', 'attendance_rate']);

        $indexed = [];
        foreach ($rows as $row) {
            $dateKey = $row->recorded_date->toDateString();
            $indexed[$row->grade_level->value][$dateKey] = $row->attendance_rate;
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

    private function percentageDelta(int|float $current, int|float $previous): ?float
    {
        if ($previous <= 0) {
            return null;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
}
