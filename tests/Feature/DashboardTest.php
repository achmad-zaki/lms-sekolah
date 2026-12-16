<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $admin = User::query()->create([
        'nama' => 'Admin Sekolah',
        'username' => 'admin-test',
        'email' => 'admin-test@sekolah.sch.id',
        'password' => Hash::make('password'),
        'role' => 'admin',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);

    $this->actingAs($admin);
});

test('dashboard computes kpis, charts, and tables from hardcoded data', function () {
    $this->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('filters.semester', 'genap')
            ->where('kpis.active_students.value', fn (int $value): bool => $value > 0)
            ->where('kpis.active_classes.value', 9)
            ->where('kpis.submissions.value', fn (int $value): bool => $value > 0)
            ->where('kpis.paid_tuition.value', fn (int $value): bool => $value > 0)
            ->has('enrollmentChart', 6)
            ->has('attendanceChart.days', 15)
            ->has('latestRegistrations', 6)
            ->has('latestPayments.0')
        );
});

test('dashboard query filters update enrollment range, attendance days, and payment period', function () {
    $this->get(route('dashboard', [
        'semester' => 'ganjil',
        'enrollment_range' => '12m',
        'attendance_days' => 7,
        'payment_period' => 'all',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('filters.semester', 'ganjil')
            ->where('filters.enrollment_range', '12m')
            ->where('filters.attendance_days', 7)
            ->where('filters.payment_period', 'all')
            ->where('kpis.active_classes.value', 3)
            ->has('enrollmentChart', 12)
            ->has('attendanceChart.days', 7)
            ->has('latestPayments.0')
        );
});
