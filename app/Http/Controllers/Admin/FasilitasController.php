<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFasilitasRequest;
use App\Http\Requests\UpdateFasilitasRequest;
use App\Models\Fasilitas;
use App\Support\ImageUploadHelper;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FasilitasController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();

        if (! in_array($status, ['aktif', 'nonaktif'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Fasilitas::query()->count();
        $activeCount = Fasilitas::query()->where('is_aktif', true)->count();
        $inactiveCount = Fasilitas::query()->where('is_aktif', false)->count();

        $paginator = Fasilitas::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('nama', 'like', "%{$search}%")
                        ->orWhere('kategori', 'like', "%{$search}%")
                        ->orWhere('deskripsi', 'like', "%{$search}%");
                });
            })
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderBy('urutan')
            ->orderByDesc('id')
            ->paginate($perPage);

        $facilities = $paginator->getCollection()
            ->map(function (Fasilitas $fasilitas): array {
                return [
                    'id' => $fasilitas->id,
                    'nama' => $fasilitas->nama,
                    'kategori' => $fasilitas->kategori,
                    'deskripsi' => $fasilitas->deskripsi,
                    'path_gambar' => $fasilitas->path_gambar,
                    'kapasitas' => $fasilitas->kapasitas,
                    'urutan' => $fasilitas->urutan,
                    'is_aktif' => $fasilitas->is_aktif,
                    'status_label' => $fasilitas->is_aktif ? 'Aktif' : 'Nonaktif',
                ];
            })
            ->all();

        return Inertia::render('facilities/index', [
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'summary' => [
                'total' => $totalCount,
                'active' => $activeCount,
                'inactive' => $inactiveCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'facilities' => $facilities,
        ]);
    }

    public function store(StoreFasilitasRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $imagePath = ImageUploadHelper::store(
            $request->file('gambar'),
            'fasilitas',
            filled($validated['path_gambar'] ?? null) ? $validated['path_gambar'] : null,
        );

        Fasilitas::query()->create([
            'nama' => $validated['nama'],
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'deskripsi' => filled($validated['deskripsi'] ?? null) ? $validated['deskripsi'] : null,
            'path_gambar' => $imagePath,
            'kapasitas' => $validated['kapasitas'] ?? null,
            'urutan' => (int) $validated['urutan'],
            'is_aktif' => (bool) $validated['is_aktif'],
        ]);

        return back()->with('success', 'Fasilitas berhasil ditambahkan.');
    }

    public function update(UpdateFasilitasRequest $request, Fasilitas $fasilitas): RedirectResponse
    {
        $oldPath = $fasilitas->path_gambar;
        $validated = $request->validated();
        $imagePath = ImageUploadHelper::store(
            $request->file('gambar'),
            'fasilitas',
            filled($validated['path_gambar'] ?? null) ? $validated['path_gambar'] : null,
            $oldPath,
        );

        $fasilitas->update([
            'nama' => $validated['nama'],
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'deskripsi' => filled($validated['deskripsi'] ?? null) ? $validated['deskripsi'] : null,
            'path_gambar' => $imagePath,
            'kapasitas' => $validated['kapasitas'] ?? null,
            'urutan' => (int) $validated['urutan'],
            'is_aktif' => (bool) $validated['is_aktif'],
        ]);

        ImageUploadHelper::deleteIfLocal($oldPath, 'fasilitas', $imagePath);

        return back()->with('success', 'Fasilitas berhasil diperbarui.');
    }

    public function destroy(Fasilitas $fasilitas): RedirectResponse
    {
        $fasilitas->delete();
        ImageUploadHelper::deleteIfLocal($fasilitas->path_gambar, 'fasilitas');

        return back()->with('success', 'Fasilitas berhasil dihapus.');
    }
}
