<?php

namespace App\Http\Controllers\Publik;

use App\Enums\SiswaStatus;
use App\Http\Controllers\Controller;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\KelasSiswa;
use App\Models\ProfilSekolah;
use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    public function index(): Response
    {
        $classes = Kelas::query()->aktifDiSemesterAktif();
        $activeStudentsCount = KelasSiswa::query()
            ->whereIn('kelas_id', (clone $classes)->select('id'))
            ->where('status', 'aktif')
            ->whereDate('tanggal_masuk', '<=', today())
            ->whereHas('siswa', fn ($query) => $query->where('status', SiswaStatus::Aktif))
            ->distinct()->count('siswa_id');

        return Inertia::render('landing', [
            'contact' => ProfilSekolah::query()->first(['email', 'telepon'])?->only(['email', 'telepon']),
            'stats' => [
                'active_students' => $activeStudentsCount,
                'active_classes' => $classes->count(),
                'active_teachers' => Guru::query()->where('is_aktif', true)->count(),
            ],
        ]);
    }
}
