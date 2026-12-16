<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;

class TugasController extends Controller
{
    public function store(Request $request, Pengajaran $pengajaran): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && Pengajaran::query()->forPortal($user)->whereKey($pengajaran->id)->exists(), 404);
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'instruksi' => ['nullable', 'string', 'max:3000'],
            'batas_pengumpulan' => ['required', 'date', 'after:now'],
        ]);
        $pengajaran->tugas()->create([
            ...$data,
            'batas_pengumpulan' => Date::parse($data['batas_pengumpulan'])->setTimezone(config('app.timezone')),
            'is_dipublikasikan' => true,
        ]);

        return back()->with('success', 'Tugas diterbitkan.');
    }
}
