<?php

use App\Enums\StudentStatus;
use Inertia\Testing\AssertableInertia as Assert;

test('admin siswa page lists, filters, creates, and updates student status', function () {
    $this->get(route('admin.siswa.index', ['page' => 2, 'per_page' => 25]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students', 25)
            ->where('pagination.current_page', 2)
            ->where('pagination.per_page', 25)
            ->where('pagination.total', fn (int $total): bool => $total > 25)
        );

    $this->get(route('admin.siswa.index', ['status' => 'pending']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('students/index')
            ->has('students.0')
            ->where('students.0.status', 'pending')
            ->where('summary.total', fn (int $total): bool => $total > 0)
        );

    $this->post(route('admin.siswa.store'), [
        'student_number' => '202699002',
        'name' => 'Aisyah Wulandari',
        'email' => 'aisyah@siswa.sekolah.sch.id',
        'school_class_id' => 1,
        'status' => StudentStatus::Active->value,
        'enrolled_at' => now()->toDateString(),
    ])->assertRedirect()->assertSessionHas('success');

    $this->patch(route('admin.siswa.update', 1), [
        'status' => StudentStatus::Active->value,
    ])->assertRedirect()->assertSessionHas('success');
});
