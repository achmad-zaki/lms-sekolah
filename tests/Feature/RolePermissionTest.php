<?php

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

function createRoleUser(UserRole $role, bool $active = true): User
{
    return User::query()->create([
        'nama' => "User {$role->label()}",
        'username' => "{$role->value}-".uniqid(),
        'email' => "{$role->value}-".uniqid().'@sekolah.sch.id',
        'password' => Hash::make('password'),
        'role' => $role->value,
        'is_aktif' => $active,
        'wajib_ganti_password' => false,
    ]);
}

test('admin can access admin routes and dashboard but is forbidden from guru and siswa routes', function () {
    $this->seed(LmsDataSeeder::class);
    $admin = createRoleUser(UserRole::Admin);

    $this->actingAs($admin);

    $this->get(route('dashboard', ['enrollment_range' => '12m']))
        ->assertRedirect('/admin/dashboard?enrollment_range=12m');
    $this->get('/admin?semester=ganjil')
        ->assertRedirect('/admin/dashboard?semester=ganjil');
    $this->get(route('admin.siswa.index'))->assertOk();
    $this->get(route('admin.guru.index'))->assertOk();
    $this->get(route('admin.mata-pelajaran.index'))->assertOk();

    $this->get(route('guru.dashboard'))->assertForbidden();
    $this->get(route('siswa.dashboard'))->assertForbidden();
});

test('guru is redirected from dashboard to guru dashboard and is forbidden from admin and siswa routes', function () {
    $this->seed(LmsDataSeeder::class);
    $guru = createRoleUser(UserRole::Guru);

    $this->actingAs($guru);

    $this->get(route('dashboard'))->assertRedirect(route('guru.dashboard'));
    $this->get(route('guru.dashboard'))->assertInertia(fn (Assert $page) => $page
        ->component('portal/index')->where('role', 'guru')->has('classes', 0));

    $this->get(route('admin.dashboard'))->assertForbidden();
    $this->get(route('admin.siswa.index'))->assertForbidden();
    $this->post(route('admin.siswa.store'), [])->assertForbidden();
    $this->get(route('admin.guru.index'))->assertForbidden();
    $this->get(route('admin.mata-pelajaran.index'))->assertForbidden();
    $this->get(route('siswa.dashboard'))->assertForbidden();
});

test('siswa is redirected from dashboard to siswa dashboard and is forbidden from admin and guru routes', function () {
    $this->seed(LmsDataSeeder::class);
    $siswa = createRoleUser(UserRole::Siswa);

    $this->actingAs($siswa);

    $this->get(route('dashboard'))->assertRedirect(route('siswa.dashboard'));
    $this->get(route('siswa.dashboard'))->assertInertia(fn (Assert $page) => $page
        ->component('portal/index')->where('role', 'siswa')->has('classes', 0));

    $this->get(route('admin.siswa.index'))->assertForbidden();
    $this->post(route('admin.siswa.store'), [])->assertForbidden();
    $this->get(route('admin.guru.index'))->assertForbidden();
    $this->get(route('admin.mata-pelajaran.index'))->assertForbidden();
    $this->get(route('guru.dashboard'))->assertForbidden();
});

test('inactive user is forbidden from role protected routes', function () {
    $inactiveAdmin = createRoleUser(UserRole::Admin, active: false);

    $this->actingAs($inactiveAdmin);

    $this->get(route('dashboard'))->assertForbidden();
    $this->get(route('admin.siswa.index'))->assertForbidden();
});
