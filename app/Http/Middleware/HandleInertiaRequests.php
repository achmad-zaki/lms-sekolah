<?php

namespace App\Http\Middleware;

use App\Models\KelasSiswa;
use App\Models\Pengajaran;
use App\Models\Pengumuman;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name', 'LMS Sekolah'),
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'credential' => $request->session()->get('credential'),
            ],
            'studentContext' => fn (): ?array => $this->resolveStudentContext($request->user()),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function resolveStudentContext(?User $user): ?array
    {
        if (! $user instanceof User || $user->role !== 'siswa') {
            return null;
        }

        $siswa = $user->siswa;
        $activeEnrollment = $siswa === null
            ? null
            : KelasSiswa::query()
                ->where('siswa_id', $siswa->id)
                ->where('status', 'aktif')
                ->whereHas('kelas', fn (Builder $q): Builder => $q->aktifDiSemesterAktif())
                ->with([
                    'kelas:id,nama_kelas,wali_kelas_id,semester_id',
                    'kelas.waliKelas:id,nama_lengkap',
                    'kelas.semester:id,jenis,tahun_ajaran_id',
                    'kelas.semester.tahunAjaran:id,nama',
                ])
                ->first();

        $kelas = $activeEnrollment?->kelas;
        $semester = $kelas?->semester;
        $semesterLabel = $semester !== null
            ? sprintf('%s · Semester %s', $semester->tahunAjaran?->nama ?? 'TA Aktif', ucfirst((string) $semester->jenis))
            : 'Semester Aktif';

        $unreadAnnouncements = Pengumuman::query()
            ->where('tanggal_publikasi', '<=', now())
            ->whereIn('target_role', ['semua', 'siswa'])
            ->where(fn (Builder $q): Builder => $q
                ->whereNull('kelas_id')
                ->orWhereIn('kelas_id', Pengajaran::query()->forPortal($user)->select('kelas_id')))
            ->whereDoesntHave('pembaca', fn (Builder $q): Builder => $q->where('user_id', $user->id))
            ->count();

        return [
            'nama_lengkap' => $siswa?->nama_lengkap ?? $user->nama,
            'nis' => $siswa?->nis ?? $user->username,
            'foto_profil_url' => $user->foto_profil ? Storage::disk('public')->url($user->foto_profil) : null,
            'kelas_nama' => $kelas?->nama_kelas,
            'wali_kelas' => $kelas?->waliKelas?->nama_lengkap,
            'semester_label' => $semesterLabel,
            'unread_announcements' => $unreadAnnouncements,
        ];
    }
}
