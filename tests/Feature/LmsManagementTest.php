<?php

use App\Enums\GradeLevel;
use App\Enums\PaymentStatus;
use App\Enums\StudentStatus;
use Inertia\Testing\AssertableInertia as Assert;

test('students page lists, filters, validates creation, and updates status', function () {
    $this->get(route('students.index', ['status' => 'pending']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students.0')
            ->where('students.0.status', 'pending')
        );

    $this->post(route('students.store'), [
        'student_number' => '202699002',
        'name' => 'Aisyah Wulandari',
        'email' => 'aisyah@siswa.sekolah.sch.id',
        'school_class_id' => 1,
        'status' => StudentStatus::Active->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertRedirect()->assertSessionHas('success');

    $this->patch(route('students.status.update', 1), [
        'status' => StudentStatus::Active->value,
    ])->assertRedirect()->assertSessionHas('success');
});

test('student creation rejects duplicate hardcoded student number', function () {
    $this->post(route('students.store'), [
        'student_number' => '202600001',
        'name' => 'Duplikat Siswa',
        'school_class_id' => 1,
        'status' => StudentStatus::Pending->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertSessionHasErrors('student_number');
});

test('classes page lists, filters by grade, and validates new class creation', function () {
    $this->get(route('classes.index', ['grade' => 'X']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('classes/index')
            ->has('classes', 3)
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
    ])->assertRedirect()->assertSessionHas('success');
});

test('payments page lists, validates creation, and marks payment as paid', function () {
    $this->get(route('payments.index', ['status' => 'pending']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('payments/index')
            ->has('payments.0')
            ->where('summary.pending_total', fn (int $total): bool => $total > 0)
        );

    $this->post(route('payments.store'), [
        'student_id' => 1,
        'package_name' => 'Uang Praktikum',
        'amount' => 275000,
        'status' => PaymentStatus::Paid->value,
        'due_date' => now()->toDateString(),
        'semester' => 'genap',
    ])->assertRedirect()->assertSessionHas('success');

    $this->patch(route('payments.mark-paid', 1))
        ->assertRedirect()
        ->assertSessionHas('success');
});
