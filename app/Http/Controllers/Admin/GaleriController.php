<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreGaleriRequest;
use App\Http\Requests\UpdateGaleriRequest;
use App\Models\Galeri;
use App\Support\ImageUploadHelper;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GaleriController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();

        if (! in_array($status, ['terbit', 'draf'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Galeri::query()->count();
        $publishedCount = Galeri::query()->where('is_dipublikasikan', true)->count();
        $draftCount = Galeri::query()->where('is_dipublikasikan', false)->count();

        $paginator = Galeri::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('kategori', 'like', "%{$search}%")
                        ->orWhere('deskripsi', 'like', "%{$search}%");
                });
            })
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_dipublikasikan', $status === 'terbit'))
            ->orderBy('urutan')
            ->orderByDesc('tanggal_kegiatan')
            ->orderByDesc('id')
            ->paginate($perPage);

        $galleries = $paginator->getCollection()
            ->map(function (Galeri $galeri): array {
                return [
                    'id' => $galeri->id,
                    'judul' => $galeri->judul,
                    'kategori' => $galeri->kategori,
                    'deskripsi' => $galeri->deskripsi,
                    'path_file' => $galeri->path_file,
                    'tanggal_kegiatan' => $galeri->tanggal_kegiatan !== null
                        ? CarbonImmutable::parse($galeri->tanggal_kegiatan)->toDateString()
                        : null,
                    'is_dipublikasikan' => $galeri->is_dipublikasikan,
                    'status_label' => $galeri->is_dipublikasikan ? 'Terbit' : 'Draf',
                    'urutan' => $galeri->urutan,
                ];
            })
            ->all();

        return Inertia::render('gallery/index', [
            'filters' => [
                'search' => $search,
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
            'galleries' => $galleries,
        ]);
    }

    public function store(StoreGaleriRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $filePath = ImageUploadHelper::store(
            $request->file('file'),
            'galeri',
            $validated['path_file'] ?? null,
        );

        Galeri::query()->create([
            'judul' => $validated['judul'],
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'deskripsi' => filled($validated['deskripsi'] ?? null) ? $validated['deskripsi'] : null,
            'path_file' => $filePath ?? '',
            'tanggal_kegiatan' => filled($validated['tanggal_kegiatan'] ?? null) ? $validated['tanggal_kegiatan'] : null,
            'is_dipublikasikan' => (bool) $validated['is_dipublikasikan'],
            'urutan' => (int) $validated['urutan'],
        ]);

        return back()->with('success', 'Item galeri berhasil ditambahkan.');
    }

    public function update(UpdateGaleriRequest $request, Galeri $galeri): RedirectResponse
    {
        $validated = $request->validated();
        $filePath = ImageUploadHelper::store(
            $request->file('file'),
            'galeri',
            $validated['path_file'] ?? null,
            $galeri->path_file,
        );

        $oldPath = $galeri->path_file;
        $galeri->update([
            'judul' => $validated['judul'],
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'deskripsi' => filled($validated['deskripsi'] ?? null) ? $validated['deskripsi'] : null,
            'path_file' => $filePath ?? $galeri->path_file,
            'tanggal_kegiatan' => filled($validated['tanggal_kegiatan'] ?? null) ? $validated['tanggal_kegiatan'] : null,
            'is_dipublikasikan' => (bool) $validated['is_dipublikasikan'],
            'urutan' => (int) $validated['urutan'],
        ]);

        ImageUploadHelper::deleteIfLocal($oldPath, 'galeri', $filePath);

        return back()->with('success', 'Item galeri berhasil diperbarui.');
    }

    public function destroy(Galeri $galeri): RedirectResponse
    {
        $galeri->delete();
        ImageUploadHelper::deleteIfLocal($galeri->path_file, 'galeri');

        return back()->with('success', 'Item galeri berhasil dihapus.');
    }
}
