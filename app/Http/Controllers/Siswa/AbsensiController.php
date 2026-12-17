<?php

namespace App\Http\Controllers\Siswa;

use App\Enums\StatusAbsensi;
use App\Http\Controllers\Controller;
use App\Models\Absensi;
use App\Models\Pengajaran;
use App\Models\SesiAbsensi;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AbsensiController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswaId = $user->siswa?->id;

        $pengajaranId = $request->integer('pengajaran_id');
        $tanggal = trim($request->string('tanggal')->toString());

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with(['mataPelajaran:id,nama_mapel', 'guru:id,nama_lengkap'])
            ->get(['id', 'mata_pelajaran_id', 'guru_id']);

        $teachingIds = $teachings->pluck('id')->all();

        $activeSessions = $teachingIds === [] || $siswaId === null
            ? []
            : SesiAbsensi::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_terbuka', true)
                ->where(fn (Builder $q): Builder => $q->whereNull('waktu_buka')->orWhere('waktu_buka', '<=', now()))
                ->with([
                    'pengajaran:id,mata_pelajaran_id,guru_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengajaran.guru:id,nama_lengkap',
                    'absensi' => fn ($q) => $q->where('siswa_id', $siswaId)->select('id', 'sesi_absensi_id', 'status'),
                ])
                ->orderByDesc('tanggal')
                ->orderByDesc('id')
                ->get()
                ->map(fn (SesiAbsensi $sesi): array => [
                    'id' => $sesi->id,
                    'pengajaran_id' => $sesi->pengajaran_id,
                    'mapel' => $sesi->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'guru' => $sesi->pengajaran?->guru?->nama_lengkap ?? '-',
                    'tanggal_label' => Date::parse($sesi->tanggal)->format('d/m/Y'),
                    'pertemuan_ke' => $sesi->pertemuan_ke,
                    'materi_bahasan' => $sesi->materi_bahasan,
                    'kode_qr' => $sesi->kode_qr,
                    'already_recorded' => $sesi->absensi->isNotEmpty(),
                    'recorded_status' => $sesi->absensi->first()?->status,
                ])
                ->values()
                ->all();

        $allRecords = $teachingIds === [] || $siswaId === null
            ? collect()
            : Absensi::query()
                ->where('siswa_id', $siswaId)
                ->whereHas('sesiAbsensi', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds))
                ->with([
                    'sesiAbsensi:id,pengajaran_id,tanggal,pertemuan_ke,materi_bahasan',
                    'sesiAbsensi.pengajaran:id,mata_pelajaran_id',
                    'sesiAbsensi.pengajaran.mataPelajaran:id,nama_mapel',
                ])
                ->orderByDesc('id')
                ->get();

        $counts = [
            'total' => $allRecords->count(),
            'hadir' => $allRecords->where('status', StatusAbsensi::Hadir->value)->count(),
            'terlambat' => $allRecords->where('status', StatusAbsensi::Terlambat->value)->count(),
            'izin' => $allRecords->where('status', StatusAbsensi::Izin->value)->count(),
            'sakit' => $allRecords->where('status', StatusAbsensi::Sakit->value)->count(),
            'alpa' => $allRecords->where('status', StatusAbsensi::Alpa->value)->count(),
        ];

        $presentTotal = $counts['hadir'] + $counts['terlambat'];
        $attendanceRate = $counts['total'] > 0 ? (int) round(($presentTotal / $counts['total']) * 100) : null;

        $filteredRecords = $allRecords
            ->filter(function (Absensi $record) use ($pengajaranId, $tanggal): bool {
                if ($pengajaranId > 0 && $record->sesiAbsensi?->pengajaran_id !== $pengajaranId) {
                    return false;
                }

                if ($tanggal !== '' && $record->sesiAbsensi?->tanggal?->toDateString() !== $tanggal) {
                    return false;
                }

                return true;
            })
            ->map(function (Absensi $record): array {
                $statusEnum = StatusAbsensi::tryFrom((string) $record->status);

                return [
                    'id' => $record->id,
                    'tanggal_label' => $record->sesiAbsensi?->tanggal !== null
                        ? Date::parse($record->sesiAbsensi->tanggal)->format('d/m/Y')
                        : '-',
                    'pertemuan_ke' => $record->sesiAbsensi?->pertemuan_ke,
                    'mapel' => $record->sesiAbsensi?->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'materi_bahasan' => $record->sesiAbsensi?->materi_bahasan,
                    'status' => (string) $record->status,
                    'status_label' => $statusEnum?->label() ?? ucfirst((string) $record->status),
                    'keterangan' => $record->keterangan,
                    'lampiran_url' => $record->path_lampiran ? Storage::disk('public')->url($record->path_lampiran) : null,
                ];
            })
            ->values()
            ->all();

        return Inertia::render('siswa/absensi', [
            'filters' => [
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
                'tanggal' => $tanggal,
            ],
            'subjects' => $teachings->map(fn (Pengajaran $item): array => [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
            ])->values()->all(),
            'activeSessions' => $activeSessions,
            'stats' => [
                'rate' => $attendanceRate,
                ...$counts,
            ],
            'records' => $filteredRecords,
        ]);
    }

    public function scan(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null, 403);
        $siswaId = $user->siswa->id;

        $data = $request->validate([
            'kode_qr' => ['required', 'string', 'max:64'],
        ], [
            'kode_qr.required' => 'Kode QR absensi wajib diisi atau dipindai.',
        ]);

        $kode = trim($data['kode_qr']);
        $teachingIds = Pengajaran::query()->forPortal($user)->pluck('id')->all();

        $sesi = SesiAbsensi::query()
            ->where('kode_qr', $kode)
            ->whereIn('pengajaran_id', $teachingIds)
            ->where('is_terbuka', true)
            ->first();

        if ($sesi === null) {
            throw ValidationException::withMessages([
                'kode_qr' => 'Kode QR tidak valid atau sesi absensi sudah ditutup.',
            ]);
        }

        if ($sesi->waktu_buka !== null && now()->lt($sesi->waktu_buka)) {
            throw ValidationException::withMessages([
                'kode_qr' => 'Sesi absensi belum dibuka.',
            ]);
        }

        $status = $sesi->waktu_tutup !== null && now()->gt($sesi->waktu_tutup)
            ? StatusAbsensi::Terlambat->value
            : StatusAbsensi::Hadir->value;

        DB::transaction(function () use ($sesi, $siswaId, $user, $status): void {
            $existing = Absensi::query()
                ->where('sesi_absensi_id', $sesi->id)
                ->where('siswa_id', $siswaId)
                ->first();

            if ($existing !== null) {
                throw ValidationException::withMessages([
                    'kode_qr' => 'Anda sudah tercatat pada sesi absensi ini.',
                ]);
            }

            Absensi::query()->create([
                'sesi_absensi_id' => $sesi->id,
                'siswa_id' => $siswaId,
                'status' => $status,
                'waktu_catat' => now(),
                'dicatat_oleh' => $user->id,
            ]);
        });

        $label = $status === StatusAbsensi::Terlambat->value ? 'Terlambat' : 'Hadir';

        return back()->with('success', "Absensi berhasil dicatat dengan status {$label}.");
    }

    public function izin(Request $request): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null, 403);
        $siswaId = $user->siswa->id;

        $data = $request->validate([
            'sesi_absensi_id' => ['required', 'integer'],
            'status' => ['required', Rule::in([StatusAbsensi::Izin->value, StatusAbsensi::Sakit->value])],
            'keterangan' => ['required', 'string', 'max:1000'],
            'lampiran' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'sesi_absensi_id.required' => 'Pilih sesi absensi yang diajukan.',
            'keterangan.required' => 'Alasan izin atau sakit wajib diisi.',
        ]);

        $teachingIds = Pengajaran::query()->forPortal($user)->pluck('id')->all();
        $sesi = SesiAbsensi::query()
            ->whereKey((int) $data['sesi_absensi_id'])
            ->whereIn('pengajaran_id', $teachingIds)
            ->where('is_terbuka', true)
            ->first();

        if ($sesi === null) {
            throw ValidationException::withMessages([
                'sesi_absensi_id' => 'Sesi absensi tidak ditemukan atau sudah ditutup.',
            ]);
        }

        $path = $request->hasFile('lampiran')
            ? $request->file('lampiran')->store('lampiran-absensi', 'public')
            : null;

        try {
            DB::transaction(function () use ($sesi, $siswaId, $data, $path, $user): void {
                $existing = Absensi::query()
                    ->where('sesi_absensi_id', $sesi->id)
                    ->where('siswa_id', $siswaId)
                    ->first();

                if ($existing !== null) {
                    throw ValidationException::withMessages([
                        'sesi_absensi_id' => 'Kehadiran untuk sesi ini sudah tercatat.',
                    ]);
                }

                Absensi::query()->create([
                    'sesi_absensi_id' => $sesi->id,
                    'siswa_id' => $siswaId,
                    'status' => $data['status'],
                    'keterangan' => trim($data['keterangan']),
                    'path_lampiran' => $path,
                    'waktu_catat' => now(),
                    'dicatat_oleh' => $user->id,
                ]);
            });
        } catch (\Throwable $exception) {
            if ($path !== null) {
                Storage::disk('public')->delete($path);
            }

            throw $exception;
        }

        return back()->with('success', 'Pengajuan izin/sakit berhasil dikirim.');
    }
}
