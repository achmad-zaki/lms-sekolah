<?php

use App\Enums\GradeLevel;
use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\TuitionPayment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('students page lists, filters, creates, and updates student status', function () {
    $class = SchoolClass::factory()->create(['semester' => 'genap', 'name' => 'XI IPA 1']);
    $student = Student::factory()->pending()->create([
        'school_class_id' => $class->id,
        'name' => 'Naufal Pratama',
        'student_number' => '202699001',
    ]);

    $this->get(route('students.index', ['search' => 'Naufal', 'status' => 'pending']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students', 1)
            ->where('students.0.name', 'Naufal Pratama')
        );

    $this->post(route('students.store'), [
        'student_number' => '202699002',
        'name' => 'Aisyah Wulandari',
        'email' => 'aisyah@siswa.sekolah.sch.id',
        'school_class_id' => $class->id,
        'status' => StudentStatus::Active->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertRedirect();

    $this->assertDatabaseHas('students', [
        'student_number' => '202699002',
        'name' => 'Aisyah Wulandari',
        'status' => StudentStatus::Active->value,
    ]);

    $this->patch(route('students.status.update', $student), [
        'status' => StudentStatus::Active->value,
    ])->assertRedirect();

    expect($student->fresh()?->status)->toBe(StudentStatus::Active);
});

test('student creation rejects duplicate student number', function () {
    $class = SchoolClass::factory()->create();
    Student::factory()->create([
        'school_class_id' => $class->id,
        'student_number' => '202688888',
    ]);

    $this->post(route('students.store'), [
        'student_number' => '202688888',
        'name' => 'Duplikat Siswa',
        'school_class_id' => $class->id,
        'status' => StudentStatus::Pending->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertSessionHasErrors('student_number');
});

test('classes page lists, filters by grade, and creates new class', function () {
    SchoolClass::factory()->create([
        'grade_level' => GradeLevel::GradeTen,
        'semester' => 'genap',
    ]);
    SchoolClass::factory()->create([
        'grade_level' => GradeLevel::GradeTwelve,
        'semester' => 'genap',
    ]);

    $this->get(route('classes.index', ['grade' => 'X']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('classes/index')
            ->has('classes', 1)
            ->where('classes.0.grade_level', 'X')
        );

    $this->post(route('classes.store'), [
        'code' => 'X-IPA-9',
        'name' => 'X IPA 9',
        'grade_level' => GradeLevel::GradeTen->value,
        'homeroom_teacher' => 'Budi Santoso, S.Pd.',
        'semester' => 'genap',
        'subject_count' => 13,
        'capacity' => 36,
    ])->assertRedirect();

    $this->assertDatabaseHas('school_classes', [
        'code' => 'X-IPA-9',
        'name' => 'X IPA 9',
    ]);
});

test('payments page lists, creates, and marks tuition payment as paid', function () {
    $class = SchoolClass::factory()->create(['semester' => 'genap']);
    $student = Student::factory()->create(['school_class_id' => $class->id]);
    $payment = TuitionPayment::factory()->pending()->create([
        'student_id' => $student->id,
        'semester' => 'genap',
        'amount' => 450000,
    ]);

    $this->get(route('payments.index', ['status' => 'pending']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('payments/index')
            ->has('payments', 1)
            ->where('summary.pending_total', 450000)
        );

    $this->post(route('payments.store'), [
        'student_id' => $student->id,
        'package_name' => 'Uang Praktikum',
        'amount' => 275000,
        'status' => PaymentStatus::Paid->value,
        'due_date' => now()->toDateString(),
        'semester' => 'genap',
    ])->assertRedirect();

    $this->assertDatabaseHas('tuition_payments', [
        'student_id' => $student->id,
        'package_name' => 'Uang Praktikum',
        'status' => PaymentStatus::Paid->value,
    ]);

    $this->patch(route('payments.mark-paid', $payment))->assertRedirect();

    $freshPayment = $payment->fresh();
    expect($freshPayment?->status)->toBe(PaymentStatus::Paid);
    expect($freshPayment?->paid_at)->not->toBeNull();
});
