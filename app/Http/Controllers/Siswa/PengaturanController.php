<?php

namespace App\Http\Controllers\Siswa;

use App\Actions\Fortify\PasswordValidationRules;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanController extends Controller
{
    use PasswordValidationRules;

    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $defaults = [
            'tugas_baru' => true,
            'pengingat_deadline' => true,
            'pengumuman' => true,
            'nilai_baru' => true,
        ];

        return Inertia::render('siswa/pengaturan', [
            'preferences' => array_merge($defaults, $user->preferensi_notifikasi ?? []),
        ]);
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $validated = Validator::make($request->all(), [
            'current_password' => ['required', 'string', 'current_password:web'],
            'password' => [...$this->passwordRules(), 'different:current_password'],
        ], [
            'current_password.current_password' => 'Kata sandi saat ini tidak sesuai.',
            'password.different' => 'Kata sandi baru harus berbeda dari kata sandi saat ini.',
        ])->validate();

        $user->forceFill([
            'password' => Hash::make($validated['password']),
            'wajib_ganti_password' => false,
        ])->save();

        return back()->with('success', 'Kata sandi berhasil diperbarui.');
    }

    public function updatePreferences(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $data = $request->validate([
            'preferences' => ['required', 'array'],
            'preferences.tugas_baru' => ['required', 'boolean'],
            'preferences.pengingat_deadline' => ['required', 'boolean'],
            'preferences.pengumuman' => ['required', 'boolean'],
            'preferences.nilai_baru' => ['required', 'boolean'],
        ]);

        $user->update([
            'preferensi_notifikasi' => $data['preferences'],
        ]);

        return back()->with('success', 'Pengaturan preferensi berhasil disimpan.');
    }
}
