<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PengumpulanTugasController extends Controller
{
    public function store(Request $request, Tugas $tugas): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null, 403);
        $studentId = $user->siswa->id;
        $data = $request->validate(['catatan_siswa' => ['required', 'string', 'max:10000']]);

        DB::transaction(function () use ($tugas, $user, $studentId, $data): void {
            $task = Tugas::query()->lockForUpdate()->findOrFail($tugas->id);
            abort_unless($task->is_dipublikasikan && Pengajaran::query()->forPortal($user)->whereKey($task->pengajaran_id)->exists(), 404);
            $late = now()->gt($task->batas_pengumpulan);
            if (($late && ! $task->izinkan_terlambat) || $task->pengumpulanTugas()->where('siswa_id', $studentId)->exists()) {
                throw ValidationException::withMessages(['catatan_siswa' => 'Tugas sudah dikumpulkan atau batas pengumpulan sudah lewat.']);
            }

            $task->pengumpulanTugas()->create([
                ...$data, 'siswa_id' => $studentId, 'waktu_pengumpulan' => now(),
                'status' => $late ? 'terlambat' : 'dikumpulkan',
            ]);
        }, 3);

        return back()->with('success', 'Jawaban tugas tersimpan.');
    }
}
