<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TugasController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswaId = $user->siswa?->id;

        $pengajaranId = $request->integer('pengajaran_id');
        $statusFilter = $request->string('status')->toString();
        if (! in_array($statusFilter, ['semua', 'belum', 'dikumpulkan', 'terlambat', 'dinilai', 'revisi'], true)) {
            $statusFilter = 'semua';
        }

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with(['mataPelajaran:id,nama_mapel', 'guru:id,nama_lengkap'])
            ->get(['id', 'mata_pelajaran_id', 'guru_id']);

        $teachingIds = $teachings->pluck('id')->all();

        $tasks = $teachingIds === [] || $siswaId === null
            ? []
            : Tugas::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->where('pengajaran_id', $pengajaranId))
                ->with([
                    'pengajaran:id,mata_pelajaran_id,guru_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengajaran.guru:id,nama_lengkap',
                    'pengumpulanTugas' => fn (HasMany $q): HasMany => $q
                        ->where('siswa_id', $siswaId)
                        ->with(['riwayat' => fn (HasMany $h): HasMany => $h->orderByDesc('waktu_pengumpulan')]),
                ])
                ->orderBy('batas_pengumpulan')
                ->get()
                ->map(function (Tugas $task): array {
                    $submission = $task->pengumpulanTugas->first();
                    $isOverdue = $submission === null && now()->gt($task->batas_pengumpulan);
                    $derivedStatus = match (true) {
                        $submission !== null => (string) $submission->status,
                        $isOverdue => 'terlambat',
                        default => 'belum',
                    };

                    $withinDeadline = $task->izinkan_terlambat || now()->lte($task->batas_pengumpulan);
                    $canResubmit = $submission !== null
                        && $withinDeadline
                        && ($submission->status === 'revisi' || ($task->izinkan_pengumpulan_ulang && $submission->nilai === null));

                    return [
                        'id' => $task->id,
                        'pengajaran_id' => $task->pengajaran_id,
                        'judul' => $task->judul,
                        'instruksi' => $task->instruksi,
                        'mapel' => $task->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                        'guru' => $task->pengajaran?->guru?->nama_lengkap ?? '-',
                        'batas_pengumpulan_label' => Date::parse($task->batas_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                        'nilai_maksimal' => $task->nilai_maksimal,
                        'izinkan_terlambat' => (bool) $task->izinkan_terlambat,
                        'izinkan_pengumpulan_ulang' => (bool) $task->izinkan_pengumpulan_ulang,
                        'has_attachment' => $task->path_lampiran !== null && $task->path_lampiran !== '',
                        'status' => $derivedStatus,
                        'can_submit' => $submission === null ? $withinDeadline : $canResubmit,
                        'submission' => $submission === null ? null : [
                            'id' => $submission->id,
                            'catatan_siswa' => $submission->catatan_siswa,
                            'file_url' => $submission->path_file ? Storage::disk('public')->url($submission->path_file) : null,
                            'has_file' => $submission->path_file !== null && $submission->path_file !== '',
                            'waktu_pengumpulan_label' => Date::parse($submission->waktu_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                            'status' => $submission->status,
                            'nilai' => $submission->nilai !== null ? number_format((float) $submission->nilai, 0) : null,
                            'umpan_balik' => $submission->umpan_balik,
                            'riwayat' => $submission->riwayat->map(fn ($r): array => [
                                'id' => $r->id,
                                'catatan_siswa' => $r->catatan_siswa,
                                'has_file' => $r->path_file !== null && $r->path_file !== '',
                                'file_url' => $r->path_file ? Storage::disk('public')->url($r->path_file) : null,
                                'waktu_label' => Date::parse($r->waktu_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                            ])->all(),
                        ],
                    ];
                })
                ->filter(fn (array $row): bool => $statusFilter === 'semua' || $row['status'] === $statusFilter)
                ->values()
                ->all();

        return Inertia::render('siswa/tugas', [
            'filters' => [
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
                'status' => $statusFilter,
            ],
            'subjects' => $teachings->map(fn (Pengajaran $item): array => [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
            ])->values()->all(),
            'tasks' => $tasks,
        ]);
    }

    public function download(Request $request, Tugas $tugas): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        abort_unless(
            $tugas->is_dipublikasikan && Pengajaran::query()->forPortal($user)->whereKey($tugas->pengajaran_id)->exists(),
            404,
        );
        abort_if($tugas->path_lampiran === null || ! Storage::disk('public')->exists($tugas->path_lampiran), 404);

        return Storage::disk('public')->download($tugas->path_lampiran);
    }
}
