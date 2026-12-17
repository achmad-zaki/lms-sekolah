<?php

use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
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

test('first login redirects user with wajib_ganti_password to force password page until changed', function () {
    $user = User::query()->create([
        'nama' => 'Guru Baru',
        'username' => 'guru-baru',
        'role' => 'guru',
        'password' => 'Temporary123!',
        'email' => null,
        'is_aktif' => true,
        'wajib_ganti_password' => true,
    ]);

    $this->post(route('login.store'), ['username' => $user->username, 'password' => 'Temporary123!'])
        ->assertRedirect(route('password.force'));

    $this->assertAuthenticatedAs($user);
    $this->get(route('dashboard'))->assertRedirect(route('password.force'));
    $this->get(route('guru.dashboard'))->assertRedirect(route('password.force'));

    $this->get(route('password.force'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/force-password')
            ->where('username', 'guru-baru')
        );

    $this->put(route('password.force.update'), [
        'password' => 'Temporary123!',
        'password_confirmation' => 'Temporary123!',
    ])->assertSessionHasErrors('password');

    $this->put(route('password.force.update'), [
        'password' => 'KataSandiBaru123!',
        'password_confirmation' => 'KataSandiBaru123!',
    ])->assertRedirect(route('dashboard'));

    expect($user->fresh()->wajib_ganti_password)->toBeFalse();
    $this->get(route('guru.dashboard'))->assertOk();
});

test('password reset via single use link sent to registered email clears wajib_ganti_password', function () {
    Notification::fake();
    $user = User::query()->create([
        'nama' => 'Guru Email',
        'username' => 'guru-email',
        'role' => 'guru',
        'password' => 'Temporary123!',
        'email' => 'Guru@example.org',
        'is_aktif' => true,
        'wajib_ganti_password' => true,
    ]);

    $this->get(route('password.request'))->assertInertia(fn (Assert $page) => $page->component('auth/password'));
    $this->post(route('password.email'), ['email' => 'unknown@example.org'])->assertSessionHas('status');
    $this->post(route('password.email'), ['email' => 'guru@example.org'])->assertSessionHas('status');
    $token = Notification::sent($user, ResetPassword::class)->sole()->token;
    $this->get(route('password.reset', ['token' => $token, 'email' => $user->email]))
        ->assertInertia(fn (Assert $page) => $page->where('token', $token));
    $payload = [
        'token' => $token, 'email' => $user->email,
        'password' => 'KataSandiBaru123!', 'password_confirmation' => 'KataSandiBaru123!',
    ];
    $this->post(route('password.update'), $payload)->assertRedirect(route('login'));
    expect($user->fresh()->wajib_ganti_password)->toBeFalse();
    $this->post(route('password.update'), $payload)->assertSessionHasErrors('email');
    $this->post(route('login.store'), ['username' => $user->username, 'password' => $payload['password']])
        ->assertRedirect(route('dashboard'));
    $this->assertAuthenticatedAs($user);
});

test('production refuses demo credentials', function () {
    $this->app->detectEnvironment(fn () => 'production');
    expect(fn () => (new LmsDataSeeder)->run())->toThrow(RuntimeException::class, 'Data contoh');
    $this->assertDatabaseCount('users', 0);
});

test('first admin sets a private password at installation', function () {
    $this->artisan('school:admin')
        ->expectsQuestion('Email admin', 'office@example.org')
        ->expectsQuestion('Kata sandi admin', 'FirstAdminSecret!73')
        ->expectsQuestion('Ulangi kata sandi', 'FirstAdminSecret!73')
        ->assertSuccessful();
    $this->post(route('login.store'), ['username' => 'admin', 'password' => 'FirstAdminSecret!73'])
        ->assertRedirect(route('dashboard'));
    $this->get(route('admin.dashboard'))->assertOk();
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
