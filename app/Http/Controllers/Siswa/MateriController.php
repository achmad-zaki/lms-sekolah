<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\ProgresMateri;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MateriController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswaId = $user->siswa?->id;

        $search = trim($request->string('search')->toString());
        $pengajaranId = $request->integer('pengajaran_id');

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with(['mataPelajaran:id,nama_mapel,kode_mapel', 'guru:id,nama_lengkap'])
            ->get(['id', 'mata_pelajaran_id', 'guru_id']);

        $teachingIds = $teachings->pluck('id')->all();

        $completedMap = $siswaId === null || $teachingIds === []
            ? []
            : ProgresMateri::query()
                ->where('siswa_id', $siswaId)
                ->pluck('selesai_pada', 'materi_id')
                ->all();

        $materials = $teachingIds === []
            ? []
            : Materi::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->where(fn (Builder $q): Builder => $q->whereNull('tanggal_publikasi')->orWhere('tanggal_publikasi', '<=', now()))
                ->when($pengajaranId > 0, fn (Builder $q): Builder => $q->where('pengajaran_id', $pengajaranId))
                ->when($search !== '', fn (Builder $q): Builder => $q->where(fn (Builder $inner): Builder => $inner
                    ->where('judul', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%")))
                ->with(['pengajaran:id,mata_pelajaran_id,guru_id', 'pengajaran.mataPelajaran:id,nama_mapel', 'pengajaran.guru:id,nama_lengkap'])
                ->orderBy('pengajaran_id')
                ->orderBy('urutan')
                ->get()
                ->map(fn (Materi $materi): array => [
                    'id' => $materi->id,
                    'pengajaran_id' => $materi->pengajaran_id,
                    'judul' => $materi->judul,
                    'deskripsi' => $materi->deskripsi,
                    'tipe' => $materi->tipe,
                    'mapel' => $materi->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                    'guru' => $materi->pengajaran?->guru?->nama_lengkap ?? '-',
                    'file_url' => $materi->path_file ? Storage::disk('public')->url($materi->path_file) : null,
                    'has_file' => $materi->path_file !== null && $materi->path_file !== '',
                    'tautan_eksternal' => $materi->tautan_eksternal,
                    'is_completed' => isset($completedMap[$materi->id]),
                ])
                ->values()
                ->all();

        return Inertia::render('siswa/materi', [
            'filters' => [
                'search' => $search,
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
            ],
            'subjects' => $teachings->map(fn (Pengajaran $item): array => [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
            ])->values()->all(),
            'materials' => $materials,
        ]);
    }

    public function toggleComplete(Request $request, Materi $materi): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null, 403);
        abort_unless(
            $materi->is_dipublikasikan && Pengajaran::query()->forPortal($user)->whereKey($materi->pengajaran_id)->exists(),
            404,
        );

        $existing = ProgresMateri::query()
            ->where('materi_id', $materi->id)
            ->where('siswa_id', $user->siswa->id)
            ->first();

        if ($existing !== null) {
            $existing->delete();

            return back()->with('success', 'Status materi diubah menjadi belum selesai.');
        }

        ProgresMateri::query()->create([
            'materi_id' => $materi->id,
            'siswa_id' => $user->siswa->id,
            'selesai_pada' => now(),
        ]);

        return back()->with('success', 'Materi ditandai selesai dipelajari.');
    }

    public function download(Request $request, Materi $materi): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        abort_unless(
            $materi->is_dipublikasikan && Pengajaran::query()->forPortal($user)->whereKey($materi->pengajaran_id)->exists(),
            404,
        );
        abort_if($materi->path_file === null || ! Storage::disk('public')->exists($materi->path_file), 404);

        return Storage::disk('public')->download($materi->path_file);
    }
}
