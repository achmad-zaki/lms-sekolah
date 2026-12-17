<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\RiwayatPengumpulanTugas;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class PengumpulanTugasController extends Controller
{
    public function store(Request $request, Tugas $tugas): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null, 403);
        $studentId = $user->siswa->id;

        $data = $request->validate([
            'catatan_siswa' => ['nullable', 'string', 'max:10000', 'required_without:file_jawaban'],
            'file_jawaban' => ['nullable', 'file', 'mimes:pdf,doc,docx,zip,png,jpg,jpeg', 'max:10240', 'required_without:catatan_siswa'],
        ], [
            'catatan_siswa.required_without' => 'Isi jawaban teks atau unggah file jawaban.',
            'file_jawaban.required_without' => 'Isi jawaban teks atau unggah file jawaban.',
        ]);

        $uploadedPath = $request->hasFile('file_jawaban')
            ? $request->file('file_jawaban')->store('tugas-siswa', 'public')
            : null;

        try {
            DB::transaction(function () use ($tugas, $user, $studentId, $data, $uploadedPath): void {
                $task = Tugas::query()->lockForUpdate()->findOrFail($tugas->id);
                abort_unless($task->is_dipublikasikan && Pengajaran::query()->forPortal($user)->whereKey($task->pengajaran_id)->exists(), 404);

                $late = now()->gt($task->batas_pengumpulan);
                if ($late && ! $task->izinkan_terlambat) {
                    throw ValidationException::withMessages(['catatan_siswa' => 'Tugas sudah dikumpulkan atau batas pengumpulan sudah lewat.']);
                }

                $existing = $task->pengumpulanTugas()->where('siswa_id', $studentId)->first();

                if ($existing !== null) {
                    $canResubmit = $existing->status === 'revisi'
                        || ($task->izinkan_pengumpulan_ulang && $existing->nilai === null);

                    if (! $canResubmit) {
                        throw ValidationException::withMessages(['catatan_siswa' => 'Tugas sudah dikumpulkan atau batas pengumpulan sudah lewat.']);
                    }

                    RiwayatPengumpulanTugas::query()->create([
                        'pengumpulan_tugas_id' => $existing->id,
                        'catatan_siswa' => $existing->catatan_siswa,
                        'path_file' => $existing->path_file,
                        'tautan_jawaban' => $existing->tautan_jawaban,
                        'waktu_pengumpulan' => $existing->waktu_pengumpulan,
                    ]);

                    $existing->update([
                        'catatan_siswa' => $data['catatan_siswa'] ?? null,
                        'path_file' => $uploadedPath ?? $existing->path_file,
                        'waktu_pengumpulan' => now(),
                        'status' => $late ? 'terlambat' : 'dikumpulkan',
                    ]);

                    return;
                }

                $task->pengumpulanTugas()->create([
                    'catatan_siswa' => $data['catatan_siswa'] ?? null,
                    'path_file' => $uploadedPath,
                    'siswa_id' => $studentId,
                    'waktu_pengumpulan' => now(),
                    'status' => $late ? 'terlambat' : 'dikumpulkan',
                ]);
            }, 3);
        } catch (\Throwable $exception) {
            if ($uploadedPath !== null) {
                Storage::disk('public')->delete($uploadedPath);
            }

            throw $exception;
        }

        return back()->with('success', 'Jawaban tugas tersimpan.');
    }
}
