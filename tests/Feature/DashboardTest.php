<?php

use App\Enums\GradeLevel;
use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use App\Models\AssignmentSubmission;
use App\Models\DailyAttendanceSummary;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\TuitionPayment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('dashboard computes kpis, charts, and tables from database records', function () {
    $class = SchoolClass::factory()->create([
        'name' => 'X IPA 1',
        'grade_level' => GradeLevel::GradeTen,
        'semester' => 'genap',
        'subject_count' => 12,
        'is_active' => true,
    ]);

    $activeStudent = Student::factory()->create([
        'school_class_id' => $class->id,
        'status' => StudentStatus::Active,
        'enrolled_at' => now()->subDays(5)->toDateString(),
    ]);

    Student::factory()->pending()->create([
        'school_class_id' => $class->id,
        'enrolled_at' => now()->subDays(2)->toDateString(),
    ]);

    AssignmentSubmission::factory()->count(3)->create([
        'school_class_id' => $class->id,
        'student_id' => $activeStudent->id,
        'submitted_at' => now()->subDays(3),
    ]);

    DailyAttendanceSummary::factory()->create([
        'recorded_date' => now()->toDateString(),
        'grade_level' => GradeLevel::GradeTen,
        'semester' => 'genap',
        'present_count' => 99,
        'total_count' => 108,
        'attendance_rate' => 91.67,
    ]);

    TuitionPayment::factory()->create([
        'student_id' => $activeStudent->id,
        'amount' => 450000,
        'status' => PaymentStatus::Paid,
        'paid_at' => now()->toDateString(),
        'due_date' => now()->toDateString(),
        'semester' => 'genap',
    ]);

    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('kpis.active_students.value', 1)
            ->where('kpis.active_students.pending_count', 1)
            ->where('kpis.active_classes.value', 1)
            ->where('kpis.active_classes.subject_total', 12)
            ->where('kpis.submissions.value', 3)
            ->where('kpis.paid_tuition.value', 450000)
            ->where('kpis.paid_tuition.paid_count', 1)
            ->has('enrollmentChart', 6)
            ->has('attendanceChart.days', 15)
            ->has('latestRegistrations', 2)
            ->has('latestPayments', 1)
        );
});

test('dashboard query filters update enrollment range, attendance days, and payment period', function () {
    $class = SchoolClass::factory()->create(['semester' => 'ganjil']);
    $student = Student::factory()->create(['school_class_id' => $class->id]);

    TuitionPayment::factory()->create([
        'student_id' => $student->id,
        'semester' => 'ganjil',
        'status' => PaymentStatus::Paid,
        'due_date' => now()->subMonth()->startOfMonth()->addDays(5)->toDateString(),
        'paid_at' => now()->subMonth()->startOfMonth()->addDays(5)->toDateString(),
    ]);

    $this->get(route('dashboard', [
        'semester' => 'ganjil',
        'enrollment_range' => '12m',
        'attendance_days' => 7,
        'payment_period' => 'last_month',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('filters.semester', 'ganjil')
            ->where('filters.enrollment_range', '12m')
            ->where('filters.attendance_days', 7)
            ->where('filters.payment_period', 'last_month')
            ->has('enrollmentChart', 12)
            ->has('attendanceChart.days', 7)
            ->has('latestPayments', 1)
        );
});

test('dashboard renders empty state safely when database has no records', function () {
    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('kpis.active_students.value', 0)
            ->where('kpis.active_students.delta_percent', null)
            ->where('kpis.active_classes.value', 0)
            ->where('kpis.submissions.value', 0)
            ->where('kpis.paid_tuition.value', 0)
            ->has('latestRegistrations', 0)
            ->has('latestPayments', 0)
        );
});
