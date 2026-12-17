<?php

namespace App\Http\Controllers\Siswa;

use App\Enums\HariPelajaran;
use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JadwalPelajaranController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $nowJakarta = now('Asia/Jakarta');
        $todayDay = match ((int) $nowJakarta->dayOfWeekIso) {
            1 => HariPelajaran::Senin->value,
            2 => HariPelajaran::Selasa->value,
            3 => HariPelajaran::Rabu->value,
            4 => HariPelajaran::Kamis->value,
            5 => HariPelajaran::Jumat->value,
            6 => HariPelajaran::Sabtu->value,
            default => 'minggu',
        };
        $currentTime = $nowJakarta->format('H:i');

        $dayOrder = [
            HariPelajaran::Senin->value => 1,
            HariPelajaran::Selasa->value => 2,
            HariPelajaran::Rabu->value => 3,
            HariPelajaran::Kamis->value => 4,
            HariPelajaran::Jumat->value => 5,
            HariPelajaran::Sabtu->value => 6,
        ];

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with([
                'kelas:id,nama_kelas',
                'mataPelajaran:id,nama_mapel,kode_mapel',
                'guru:id,nama_lengkap',
                'jadwalPelajaran:id,pengajaran_id,hari,jam_mulai,jam_selesai,ruangan',
            ])
            ->get(['id', 'kelas_id', 'mata_pelajaran_id', 'guru_id']);

        $schedule = $teachings->flatMap(function (Pengajaran $item) use ($todayDay, $currentTime, $dayOrder): array {
            return $item->jadwalPelajaran->map(function ($slot) use ($item, $todayDay, $currentTime, $dayOrder): array {
                $start = substr((string) $slot->jam_mulai, 0, 5);
                $end = substr((string) $slot->jam_selesai, 0, 5);
                $dayEnum = HariPelajaran::tryFrom((string) $slot->hari);
                $isOngoing = $slot->hari === $todayDay && $currentTime >= $start && $currentTime <= $end;

                return [
                    'id' => $slot->id,
                    'pengajaran_id' => $item->id,
                    'hari' => (string) $slot->hari,
                    'hari_label' => $dayEnum?->label() ?? ucfirst((string) $slot->hari),
                    'day_order' => $dayOrder[(string) $slot->hari] ?? 99,
                    'jam_mulai' => $start,
                    'jam_selesai' => $end,
                    'ruangan' => $slot->ruangan,
                    'mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
                    'kode_mapel' => $item->mataPelajaran?->kode_mapel ?? '-',
                    'kelas_nama' => $item->kelas?->nama_kelas ?? '-',
                    'guru' => $item->guru?->nama_lengkap ?? '-',
                    'sedang_berlangsung' => $isOngoing,
                ];
            })->all();
        })->sortBy([
            ['day_order', 'asc'],
            ['jam_mulai', 'asc'],
        ])->values()->map(function (array $item): array {
            unset($item['day_order']);

            return $item;
        })->all();

        return Inertia::render('siswa/jadwal', [
            'today_day' => $todayDay,
            'today_label' => $nowJakarta->locale('id')->translatedFormat('l, d F Y'),
            'current_time' => $currentTime,
            'schedule' => $schedule,
        ]);
    }
}
