<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TingkatPrestasi;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePrestasiRequest;
use App\Http\Requests\UpdatePrestasiRequest;
use App\Models\Prestasi;
use App\Support\ImageUploadHelper;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PrestasiController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $tingkat = $request->string('tingkat')->toString();
        $status = $request->string('status')->toString();

        $validLevels = array_map(
            static fn (TingkatPrestasi $item): string => $item->value,
            TingkatPrestasi::cases(),
        );

        if (! in_array($tingkat, $validLevels, true)) {
            $tingkat = '';
        }

        if (! in_array($status, ['terbit', 'draf'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Prestasi::query()->count();
        $publishedCount = Prestasi::query()->where('is_dipublikasikan', true)->count();
        $draftCount = Prestasi::query()->where('is_dipublikasikan', false)->count();

        $paginator = Prestasi::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('nama_peraih', 'like', "%{$search}%")
                        ->orWhere('peringkat', 'like', "%{$search}%")
                        ->orWhere('kategori', 'like', "%{$search}%");
                });
            })
            ->when($tingkat !== '', fn (Builder $query): Builder => $query->where('tingkat', $tingkat))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_dipublikasikan', $status === 'terbit'))
            ->orderByDesc('tahun')
            ->orderByDesc('id')
            ->paginate($perPage);

        $achievements = $paginator->getCollection()
            ->map(function (Prestasi $prestasi): array {
                $levelEnum = TingkatPrestasi::from($prestasi->tingkat);

                return [
                    'id' => $prestasi->id,
                    'judul' => $prestasi->judul,
                    'kategori' => $prestasi->kategori,
                    'tingkat' => $prestasi->tingkat,
                    'tingkat_label' => $levelEnum->label(),
                    'peringkat' => $prestasi->peringkat,
                    'nama_peraih' => $prestasi->nama_peraih,
                    'tahun' => $prestasi->tahun,
                    'deskripsi' => $prestasi->deskripsi,
                    'path_gambar' => $prestasi->path_gambar,
                    'is_dipublikasikan' => $prestasi->is_dipublikasikan,
                    'status_label' => $prestasi->is_dipublikasikan ? 'Terbit' : 'Draf',
                ];
            })
            ->all();

        return Inertia::render('achievements/index', [
            'filters' => [
                'search' => $search,
                'tingkat' => $tingkat,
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
            'achievements' => $achievements,
            'levelOptions' => TingkatPrestasi::options(),
        ]);
    }

    public function store(StorePrestasiRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $imagePath = ImageUploadHelper::store(
            $request->file('gambar'),
            'prestasi',
            filled($validated['path_gambar'] ?? null) ? $validated['path_gambar'] : null,
        );

        Prestasi::query()->create([
            'judul' => $validated['judul'],
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'tingkat' => $validated['tingkat'],
            'peringkat' => $validated['peringkat'],
            'nama_peraih' => $validated['nama_peraih'],
            'tahun' => (int) $validated['tahun'],
            'deskripsi' => filled($validated['deskripsi'] ?? null) ? $validated['deskripsi'] : null,
            'path_gambar' => $imagePath,
            'is_dipublikasikan' => (bool) $validated['is_dipublikasikan'],
        ]);

        return back()->with('success', 'Prestasi berhasil ditambahkan.');
    }

    public function update(UpdatePrestasiRequest $request, Prestasi $prestasi): RedirectResponse
    {
        $oldPath = $prestasi->path_gambar;
        $validated = $request->validated();
        $imagePath = ImageUploadHelper::store(
            $request->file('gambar'),
            'prestasi',
            filled($validated['path_gambar'] ?? null) ? $validated['path_gambar'] : null,
            $oldPath,
        );

        $prestasi->update([
            'judul' => $validated['judul'],
            'kategori' => filled($validated['kategori'] ?? null) ? $validated['kategori'] : null,
            'tingkat' => $validated['tingkat'],
            'peringkat' => $validated['peringkat'],
            'nama_peraih' => $validated['nama_peraih'],
            'tahun' => (int) $validated['tahun'],
            'deskripsi' => filled($validated['deskripsi'] ?? null) ? $validated['deskripsi'] : null,
            'path_gambar' => $imagePath,
            'is_dipublikasikan' => (bool) $validated['is_dipublikasikan'],
        ]);

        ImageUploadHelper::deleteIfLocal($oldPath, 'prestasi', $imagePath);

        return back()->with('success', 'Prestasi berhasil diperbarui.');
    }

    public function destroy(Prestasi $prestasi): RedirectResponse
    {
        $prestasi->delete();
        ImageUploadHelper::deleteIfLocal($prestasi->path_gambar, 'prestasi');

        return back()->with('success', 'Prestasi berhasil dihapus.');
    }
}
