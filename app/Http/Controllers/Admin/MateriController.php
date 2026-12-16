<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TipeMateri;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMateriRequest;
use App\Http\Requests\UpdateMateriRequest;
use App\Models\Materi;
use App\Models\Pengajaran;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MateriController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $pengajaranId = $request->integer('pengajaran_id');
        $tipe = $request->string('tipe')->toString();
        $status = $request->string('status')->toString();

        if (TipeMateri::tryFrom($tipe) === null) {
            $tipe = '';
        }

        if (! in_array($status, ['terbit', 'draf'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Materi::query()->count();
        $publishedCount = Materi::query()->where('is_dipublikasikan', true)->count();
        $draftCount = Materi::query()->where('is_dipublikasikan', false)->count();

        $paginator = Materi::query()
            ->with(['pengajaran.kelas', 'pengajaran.mataPelajaran', 'pengajaran.guru'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('deskripsi', 'like', "%{$search}%")
                        ->orWhereHas('pengajaran.mataPelajaran', fn (Builder $q): Builder => $q->where('nama_mapel', 'like', "%{$search}%"));
                });
            })
            ->when($pengajaranId > 0, fn (Builder $query): Builder => $query->where('pengajaran_id', $pengajaranId))
            ->when($tipe !== '', fn (Builder $query): Builder => $query->where('tipe', $tipe))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_dipublikasikan', $status === 'terbit'))
            ->orderByDesc('is_dipublikasikan')
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);

        $materials = $paginator->getCollection()
            ->map(function (Materi $materi): array {
                $type = TipeMateri::from($materi->tipe);
                $publishedAt = $materi->tanggal_publikasi !== null
                    ? CarbonImmutable::parse($materi->tanggal_publikasi)->toDateString()
                    : null;

                return [
                    'id' => $materi->id,
                    'pengajaran_id' => $materi->pengajaran_id,
                    'kelas_nama' => $materi->pengajaran->kelas->nama_kelas ?? '-',
                    'mapel_nama' => $materi->pengajaran->mataPelajaran->nama_mapel ?? '-',
                    'guru_nama' => $materi->pengajaran->guru->nama_lengkap ?? '-',
                    'judul' => $materi->judul,
                    'deskripsi' => $materi->deskripsi,
                    'tipe' => $type->value,
                    'tipe_label' => $type->label(),
                    'tautan_eksternal' => $materi->tautan_eksternal,
                    'urutan' => $materi->urutan,
                    'is_dipublikasikan' => $materi->is_dipublikasikan,
                    'status_label' => $materi->is_dipublikasikan ? 'Terbit' : 'Draf',
                    'tanggal_publikasi' => $publishedAt,
                ];
            })
            ->all();

        return Inertia::render('materials/index', [
            'filters' => [
                'search' => $search,
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
                'tipe' => $tipe,
                'status' => $status,
            ],
            'summary' => [
                'total' => $totalCount,
                'published' => $publishedCount,
                'draft' => $draftCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'materials' => $materials,
            'assignments' => Pengajaran::opsiAktif(),
        ]);
    }

    public function store(StoreMateriRequest $request): RedirectResponse
    {
        $isPublished = $request->boolean('is_dipublikasikan');

        $materi = Materi::query()->create([
            'pengajaran_id' => $request->integer('pengajaran_id'),
            'judul' => trim($request->string('judul')->toString()),
            'deskripsi' => $request->filled('deskripsi') ? trim($request->string('deskripsi')->toString()) : null,
            'tipe' => TipeMateri::from($request->string('tipe')->toString())->value,
            'tautan_eksternal' => $request->filled('tautan_eksternal') ? trim($request->string('tautan_eksternal')->toString()) : null,
            'urutan' => $request->integer('urutan'),
            'is_dipublikasikan' => $isPublished,
            'tanggal_publikasi' => $isPublished ? now() : null,
        ]);

        return back()->with('success', "Materi {$materi->judul} berhasil disimpan.");
    }

    public function update(UpdateMateriRequest $request, Materi $materi): RedirectResponse
    {
        $isPublished = $request->boolean('is_dipublikasikan');
        $updates = [
            'is_dipublikasikan' => $isPublished,
            'tanggal_publikasi' => $isPublished ? ($materi->tanggal_publikasi ?? now()) : null,
        ];

        if ($request->filled('pengajaran_id')) {
            $updates['pengajaran_id'] = $request->integer('pengajaran_id');
        }

        if ($request->filled('judul')) {
            $updates['judul'] = trim($request->string('judul')->toString());
        }

        if ($request->exists('deskripsi')) {
            $desc = trim($request->string('deskripsi')->toString());
            $updates['deskripsi'] = $desc === '' ? null : $desc;
        }

        if ($request->filled('tipe')) {
            $updates['tipe'] = TipeMateri::from($request->string('tipe')->toString())->value;
        }

        if ($request->exists('tautan_eksternal')) {
            $link = trim($request->string('tautan_eksternal')->toString());
            $updates['tautan_eksternal'] = $link === '' ? null : $link;
        }

        if ($request->filled('urutan')) {
            $updates['urutan'] = $request->integer('urutan');
        }

        $materi->update($updates);

        return back()->with('success', "Materi {$materi->judul} berhasil diperbarui.");
    }

    public function destroy(Materi $materi): RedirectResponse
    {
        $judul = $materi->judul;
        $materi->delete();

        return back()->with('success', "Materi {$judul} berhasil dihapus.");
    }
}
