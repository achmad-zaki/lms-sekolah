<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\PengumpulanTugas;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PengumpulanTugasController extends Controller
{
    public function update(Request $request, PengumpulanTugas $pengumpulanTugas): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->guru !== null, 403);
        $task = $pengumpulanTugas->tugas;
        abort_unless(Pengajaran::query()->forPortal($user)->whereKey($task->pengajaran_id)->exists(), 404);

        $pengumpulanTugas->update([
            ...$request->validate([
                'nilai' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:'.$task->nilai_maksimal],
                'umpan_balik' => ['nullable', 'string', 'max:3000'],
            ]),
            'dinilai_oleh' => $user->guru->id,
            'waktu_dinilai' => now(),
            'status' => 'dinilai',
        ]);

        return back()->with('success', 'Nilai tersimpan.');
    }
}
