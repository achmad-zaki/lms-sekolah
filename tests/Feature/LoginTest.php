<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('login page renders auth login component', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
        );
});

test('guests are redirected to login when visiting protected routes', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
    $this->get(route('admin.siswa.index'))->assertRedirect(route('login'));
});

test('users can authenticate using username or email via fortify and logout', function () {
    $admin = User::query()->create([
        'nama' => 'Admin Sekolah',
        'username' => 'admin',
        'email' => 'admin@smanusantaraharapan.sch.id',
        'password' => Hash::make('password'),
        'role' => 'admin',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);

    $this->post(route('login.store'), [
        'username' => 'admin',
        'password' => 'password',
    ])->assertRedirect('/dashboard');

    $this->assertAuthenticatedAs($admin);

    $this->post(route('logout'))->assertRedirect('/');
    $this->assertGuest();

    $this->post(route('login.store'), [
        'username' => 'admin@smanusantaraharapan.sch.id',
        'password' => 'password',
    ])->assertRedirect('/dashboard');

    $this->assertAuthenticatedAs($admin);
});

test('users cannot authenticate with wrong password or inactive account', function () {
    User::query()->create([
        'nama' => 'Guru Nonaktif',
        'username' => 'guru_nonaktif',
        'email' => 'nonaktif@sekolah.sch.id',
        'password' => Hash::make('password'),
        'role' => 'guru',
        'is_aktif' => false,
        'wajib_ganti_password' => false,
    ]);

    $this->post(route('login.store'), [
        'username' => 'guru_nonaktif',
        'password' => 'password',
    ])->assertSessionHasErrors('username');

    $this->assertGuest();
});
