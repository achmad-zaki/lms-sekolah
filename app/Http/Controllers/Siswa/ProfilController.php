<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\KelasSiswa;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProfilController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswa = $user->siswa;

        $enrollment = $siswa === null
            ? null
            : KelasSiswa::query()
                ->where('siswa_id', $siswa->id)
                ->where('status', 'aktif')
                ->whereHas('kelas', fn (Builder $q): Builder => $q->aktifDiSemesterAktif())
                ->with(['kelas:id,nama_kelas,tingkat,jurusan,wali_kelas_id,semester_id', 'kelas.waliKelas:id,nama_lengkap', 'kelas.semester:id,jenis,tahun_ajaran_id', 'kelas.semester.tahunAjaran:id,nama'])
                ->first();

        return Inertia::render('siswa/profil', [
            'profile' => [
                'nama_lengkap' => $siswa?->nama_lengkap ?? $user->nama,
                'username' => $user->username,
                'email' => $user->email ?? '',
                'nis' => $siswa?->nis ?? $user->username,
                'nisn' => $siswa?->nisn ?? '-',
                'jenis_kelamin' => $siswa?->jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki',
                'tempat_lahir' => $siswa?->tempat_lahir ?? '',
                'tanggal_lahir' => $siswa?->tanggal_lahir?->toDateString() ?? '',
                'alamat' => $siswa?->alamat ?? '',
                'no_telepon' => $siswa?->no_telepon ?? '',
                'nama_orang_tua' => $siswa?->nama_orang_tua ?? '',
                'no_telepon_orang_tua' => $siswa?->no_telepon_orang_tua ?? '',
                'tahun_masuk' => $siswa?->tahun_masuk,
                'kelas_nama' => $enrollment?->kelas?->nama_kelas ?? 'Belum terdaftar',
                'wali_kelas' => $enrollment?->kelas?->waliKelas?->nama_lengkap ?? '-',
                'tahun_ajaran' => $enrollment?->kelas?->semester?->tahunAjaran?->nama ?? '-',
                'semester' => $enrollment?->kelas?->semester?->jenis ? ucfirst((string) $enrollment->kelas->semester->jenis) : '-',
                'foto_profil_url' => $user->foto_profil ? Storage::disk('public')->url($user->foto_profil) : null,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswa = $user->siswa;

        $data = $request->validate([
            'email' => ['nullable', 'email', 'max:255', Rule::unique(User::class, 'email')->ignore($user->id)],
            'tempat_lahir' => ['nullable', 'string', 'max:100'],
            'tanggal_lahir' => ['nullable', 'date'],
            'alamat' => ['nullable', 'string', 'max:500'],
            'no_telepon' => ['nullable', 'string', 'max:30'],
            'nama_orang_tua' => ['nullable', 'string', 'max:255'],
            'no_telepon_orang_tua' => ['nullable', 'string', 'max:30'],
            'foto_profil' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $newPhotoPath = null;
        if ($request->hasFile('foto_profil')) {
            $newPhotoPath = $request->file('foto_profil')->store('profil-siswa', 'public');
        }

        $oldPhoto = $user->foto_profil;

        DB::transaction(function () use ($user, $siswa, $data, $newPhotoPath): void {
            $userUpdates = [
                'email' => isset($data['email']) && trim((string) $data['email']) !== ''
                    ? trim((string) $data['email'])
                    : null,
            ];

            if ($newPhotoPath !== null) {
                $userUpdates['foto_profil'] = $newPhotoPath;
            }

            $user->update($userUpdates);

            if ($siswa !== null) {
                $siswa->update([
                    'tempat_lahir' => ($data['tempat_lahir'] ?? null) ?: $siswa->tempat_lahir,
                    'tanggal_lahir' => ($data['tanggal_lahir'] ?? null) ?: $siswa->tanggal_lahir,
                    'alamat' => $data['alamat'] ?? $siswa->alamat,
                    'no_telepon' => $data['no_telepon'] ?? $siswa->no_telepon,
                    'nama_orang_tua' => $data['nama_orang_tua'] ?? $siswa->nama_orang_tua,
                    'no_telepon_orang_tua' => $data['no_telepon_orang_tua'] ?? $siswa->no_telepon_orang_tua,
                ]);
            }
        });

        if ($newPhotoPath !== null && $oldPhoto !== null && $oldPhoto !== $newPhotoPath) {
            Storage::disk('public')->delete($oldPhoto);
        }

        return back()->with('success', 'Profil berhasil diperbarui.');
    }
}
