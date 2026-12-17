<?php

namespace App\Http\Controllers;

use App\Actions\Fortify\PasswordValidationRules;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ForcePasswordController extends Controller
{
    use PasswordValidationRules;

    public function edit(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user === null || ! $user->canLogin()) {
            abort(403, 'Akun Anda tidak aktif atau tidak memiliki akses.');
        }

        if (! $user->wajib_ganti_password) {
            return to_route('dashboard');
        }

        return Inertia::render('auth/force-password', [
            'username' => $user->username,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user === null || ! $user->canLogin()) {
            abort(403, 'Akun Anda tidak aktif atau tidak memiliki akses.');
        }

        $validated = Validator::make($request->all(), [
            'password' => $this->passwordRules(),
        ])->validate();

        if (Hash::check($validated['password'], $user->password)) {
            throw ValidationException::withMessages([
                'password' => 'Pilih kata sandi baru yang berbeda dari kata sandi awal.',
            ]);
        }

        $user->forceFill([
            'password' => Hash::make($validated['password']),
            'wajib_ganti_password' => false,
        ])->save();

        return to_route('dashboard')->with('success', 'Kata sandi baru berhasil disimpan.');
    }
}
