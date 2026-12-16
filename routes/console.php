<?php

use App\Models\User;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

Artisan::command('school:admin', function (): void {
    if (User::query()->where('username', 'admin')->orWhere('role', 'admin')->exists()) {
        $this->fail('Admin sudah tersedia. Gunakan tautan atur ulang kata sandi.');
    }

    $data = Validator::make([
        'email' => mb_strtolower((string) $this->ask('Email admin')),
        'password' => $this->secret('Kata sandi admin'),
        'password_confirmation' => $this->secret('Ulangi kata sandi'),
    ], [
        'email' => ['required', 'email', 'unique:users,email'],
        'password' => ['required', 'confirmed', Password::default()],
    ])->validate();

    User::query()->create([
        ...$data,
        'nama' => 'Admin Sekolah',
        'username' => 'admin',
        'role' => 'admin',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);
})->purpose('Buat akun admin pertama');

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');
