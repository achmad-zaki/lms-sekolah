<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfilSekolahRequest;
use App\Models\ProfilSekolah;
use App\Support\ImageUploadHelper;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProfilSekolahController extends Controller
{
    public function index(): Response
    {
        $profil = ProfilSekolah::query()->first();

        return Inertia::render('school-profile/index', [
            'profile' => [
                'id' => $profil?->id,
                'nama_sekolah' => $profil->nama_sekolah ?? 'SMA Negeri LMS Sekolah',
                'npsn' => $profil->npsn ?? '',
                'akreditasi' => $profil->akreditasi ?? '',
                'visi' => $profil->visi ?? '',
                'misi' => $profil->misi ?? '',
                'sejarah' => $profil->sejarah ?? '',
                'sambutan_kepala_sekolah' => $profil->sambutan_kepala_sekolah ?? '',
                'nama_kepala_sekolah' => $profil->nama_kepala_sekolah ?? '',
                'path_foto_kepala_sekolah' => $profil->path_foto_kepala_sekolah ?? '',
                'path_logo' => $profil->path_logo ?? '',
                'alamat' => $profil->alamat ?? '',
                'telepon' => $profil->telepon ?? '',
                'email' => $profil->email ?? '',
                'jam_operasional' => $profil->jam_operasional ?? '',
                'updated_at' => $profil?->updated_at?->format('d/m/Y H:i'),
            ],
        ]);
    }

    public function update(UpdateProfilSekolahRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $profil = ProfilSekolah::query()->first();

        $fotoKepsekPath = ImageUploadHelper::store(
            $request->file('foto_kepala_sekolah'),
            'profil-sekolah/kepsek',
            filled($validated['path_foto_kepala_sekolah'] ?? null)
                ? $validated['path_foto_kepala_sekolah']
                : null,
            $profil?->path_foto_kepala_sekolah,
        );

        $logoPath = ImageUploadHelper::store(
            $request->file('logo'),
            'profil-sekolah/logo',
            filled($validated['path_logo'] ?? null)
                ? $validated['path_logo']
                : null,
            $profil?->path_logo,
        );

        $payload = [
            'nama_sekolah' => $validated['nama_sekolah'],
            'npsn' => filled($validated['npsn'] ?? null) ? $validated['npsn'] : null,
            'akreditasi' => filled($validated['akreditasi'] ?? null) ? $validated['akreditasi'] : null,
            'visi' => filled($validated['visi'] ?? null) ? $validated['visi'] : null,
            'misi' => filled($validated['misi'] ?? null) ? $validated['misi'] : null,
            'sejarah' => filled($validated['sejarah'] ?? null) ? $validated['sejarah'] : null,
            'sambutan_kepala_sekolah' => filled($validated['sambutan_kepala_sekolah'] ?? null)
                ? $validated['sambutan_kepala_sekolah']
                : null,
            'nama_kepala_sekolah' => filled($validated['nama_kepala_sekolah'] ?? null)
                ? $validated['nama_kepala_sekolah']
                : null,
            'path_foto_kepala_sekolah' => $fotoKepsekPath,
            'path_logo' => $logoPath,
            'alamat' => filled($validated['alamat'] ?? null) ? $validated['alamat'] : null,
            'telepon' => filled($validated['telepon'] ?? null) ? $validated['telepon'] : null,
            'email' => filled($validated['email'] ?? null) ? $validated['email'] : null,
            'jam_operasional' => filled($validated['jam_operasional'] ?? null)
                ? $validated['jam_operasional']
                : null,
        ];

        if ($profil !== null) {
            $oldPhoto = $profil->path_foto_kepala_sekolah;
            $oldLogo = $profil->path_logo;
            $profil->update($payload);
            ImageUploadHelper::deleteIfLocal($oldPhoto, 'profil-sekolah/kepsek', $fotoKepsekPath);
            ImageUploadHelper::deleteIfLocal($oldLogo, 'profil-sekolah/logo', $logoPath);
        } else {
            ProfilSekolah::query()->create($payload);
        }

        return back()->with('success', 'Profil sekolah berhasil diperbarui.');
    }
}
