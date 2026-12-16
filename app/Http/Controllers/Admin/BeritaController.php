<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBeritaRequest;
use App\Http\Requests\UpdateBeritaRequest;
use App\Models\Berita;
use App\Support\ImageUploadHelper;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class BeritaController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $kategori = trim($request->string('kategori')->toString());
        $status = $request->string('status')->toString();

        if (! in_array($status, ['terbit', 'draf'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Berita::query()->count();
        $publishedCount = Berita::query()->where('is_dipublikasikan', true)->count();
        $draftCount = Berita::query()->where('is_dipublikasikan', false)->count();

        $paginator = Berita::query()
            ->with('penulis')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('ringkasan', 'like', "%{$search}%")
                        ->orWhere('kategori', 'like', "%{$search}%");
                });
            })
            ->when($kategori !== '', fn (Builder $query): Builder => $query->where('kategori', $kategori))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_dipublikasikan', $status === 'terbit'))
            ->orderByDesc('is_dipublikasikan')
            ->orderByDesc('tanggal_publikasi')
            ->orderByDesc('id')
            ->paginate($perPage);

        $news = $paginator->getCollection()
            ->map(function (Berita $berita): array {
                return [
                    'id' => $berita->id,
                    'penulis_nama' => $berita->penulis->nama ?? '-',
                    'judul' => $berita->judul,
                    'slug' => $berita->slug,
                    'ringkasan' => $berita->ringkasan,
                    'konten' => $berita->konten,
                    'path_gambar_utama' => $berita->path_gambar_utama,
                    'kategori' => $berita->kategori,
                    'is_dipublikasikan' => $berita->is_dipublikasikan,
                    'status_label' => $berita->is_dipublikasikan ? 'Terbit' : 'Draf',
                    'tanggal_publikasi' => $berita->tanggal_publikasi !== null
                        ? CarbonImmutable::parse($berita->tanggal_publikasi)->format('Y-m-d H:i')
                        : null,
                ];
            })
            ->all();

        $categories = Berita::query()
            ->whereNotNull('kategori')
            ->where('kategori', '!=', '')
            ->distinct()
            ->orderBy('kategori')
            ->pluck('kategori')
            ->values()
            ->all();

        return Inertia::render('news/index', [
            'filters' => [
                'search' => $search,
                'kategori' => $kategori,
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
            'news' => $news,
            'categories' => $categories,
        ]);
    }

    public function store(StoreBeritaRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $isPublished = (bool) $validated['is_dipublikasikan'];
        $imagePath = ImageUploadHelper::store(
            $request->file('gambar_utama'),
            'berita',
            filled($validated['path_gambar_utama'] ?? null) ? $validated['path_gambar_utama'] : null,
        );

        Berita::query()->create([
            'penulis_id' => $request->user()?->id,
            'judul' => $validated['judul'],
            'slug' => $this->resolveUniqueSlug($validated['slug'] ?? null, $validated['judul']),
            'ringkasan' => filled($validated['ringkasan'] ?? null) ? $validated['ringkasan'] : null,
            'konten' => $validated['konten'],
            'path_gambar_utama' => $imagePath,
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'is_dipublikasikan' => $isPublished,
            'tanggal_publikasi' => filled($validated['tanggal_publikasi'] ?? null)
                ? $validated['tanggal_publikasi']
                : ($isPublished ? now() : null),
        ]);

        return back()->with('success', 'Berita berhasil ditambahkan.');
    }

    public function update(UpdateBeritaRequest $request, Berita $berita): RedirectResponse
    {
        $oldPath = $berita->path_gambar_utama;
        $validated = $request->validated();
        $isPublished = (bool) $validated['is_dipublikasikan'];
        $imagePath = ImageUploadHelper::store(
            $request->file('gambar_utama'),
            'berita',
            filled($validated['path_gambar_utama'] ?? null) ? $validated['path_gambar_utama'] : null,
            $oldPath,
        );

        $berita->update([
            'judul' => $validated['judul'],
            'slug' => $this->resolveUniqueSlug($validated['slug'] ?? null, $validated['judul'], $berita->id),
            'ringkasan' => filled($validated['ringkasan'] ?? null) ? $validated['ringkasan'] : null,
            'konten' => $validated['konten'],
            'path_gambar_utama' => $imagePath,
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'is_dipublikasikan' => $isPublished,
            'tanggal_publikasi' => filled($validated['tanggal_publikasi'] ?? null)
                ? $validated['tanggal_publikasi']
                : ($isPublished ? ($berita->tanggal_publikasi ?? now()) : null),
        ]);

        ImageUploadHelper::deleteIfLocal($oldPath, 'berita', $imagePath);

        return back()->with('success', 'Berita berhasil diperbarui.');
    }

    public function destroy(Berita $berita): RedirectResponse
    {
        $berita->delete();
        ImageUploadHelper::deleteIfLocal($berita->path_gambar_utama, 'berita');

        return back()->with('success', 'Berita berhasil dihapus.');
    }

    private function resolveUniqueSlug(?string $requestedSlug, string $judul, ?int $ignoreId = null): string
    {
        $base = Str::slug(filled($requestedSlug) ? $requestedSlug : $judul);
        if ($base === '') {
            $base = 'berita';
        }

        $slug = $base;
        $counter = 1;

        while (Berita::query()
            ->when($ignoreId !== null, fn (Builder $query): Builder => $query->where('id', '!=', $ignoreId))
            ->where('slug', $slug)
            ->exists()) {
            $counter += 1;
            $slug = "{$base}-{$counter}";
        }

        return $slug;
    }
}
