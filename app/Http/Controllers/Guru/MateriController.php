<?php

namespace App\Http\Controllers\Guru;

use App\Enums\TipeMateri;
use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class MateriController extends Controller
{
    public function store(Request $request, Pengajaran $pengajaran): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && Pengajaran::query()->forPortal($user)->whereKey($pengajaran->id)->exists(), 404);
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['required_without:tautan_eksternal', 'nullable', 'string', 'max:10000'],
            'tautan_eksternal' => ['nullable', 'url:http,https', 'max:255'],
        ]);
        $pengajaran->materi()->create([
            ...$data,
            'tipe' => ! empty($data['tautan_eksternal']) ? TipeMateri::Tautan->value : TipeMateri::Teks->value,
            'is_dipublikasikan' => true,
            'tanggal_publikasi' => now(),
        ]);

        return back()->with('success', 'Materi diterbitkan.');
    }
}
