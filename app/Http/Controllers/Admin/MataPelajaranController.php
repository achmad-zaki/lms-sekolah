<?php

namespace App\Http\Controllers\Admin;

use App\Enums\KelompokMapel;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMataPelajaranRequest;
use App\Http\Requests\UpdateMataPelajaranRequest;
use App\Models\MataPelajaran;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MataPelajaranController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $kelompok = $request->string('kelompok')->toString();
        $status = $request->string('status')->toString();

        if (KelompokMapel::tryFrom($kelompok) === null) {
            $kelompok = '';
        }

        if (! in_array($status, ['aktif', 'nonaktif'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = MataPelajaran::query()->count();
        $activeCount = MataPelajaran::query()->where('is_aktif', true)->count();
        $inactiveCount = MataPelajaran::query()->where('is_aktif', false)->count();

        $paginator = MataPelajaran::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('nama_mapel', 'like', "%{$search}%")
                        ->orWhere('kode_mapel', 'like', "%{$search}%");
                });
            })
            ->when($kelompok !== '', fn (Builder $query): Builder => $query->where('kelompok', $kelompok))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderByDesc('is_aktif')
            ->orderBy('kelompok')
            ->orderBy('nama_mapel')
            ->paginate($perPage);

        $subjects = $paginator->getCollection()
            ->map(function (MataPelajaran $mapel): array {
                $group = KelompokMapel::from($mapel->kelompok);

                return [
                    'id' => $mapel->id,
                    'kode_mapel' => $mapel->kode_mapel,
                    'nama_mapel' => $mapel->nama_mapel,
                    'kelompok' => $group->value,
                    'kelompok_label' => $group->label(),
                    'kkm' => $mapel->kkm,
                    'deskripsi' => $mapel->deskripsi,
                    'is_aktif' => $mapel->is_aktif,
                    'status_label' => $mapel->is_aktif ? 'Aktif' : 'Nonaktif',
                ];
            })
            ->all();

        return Inertia::render('subjects/index', [
            'filters' => [
                'search' => $search,
                'kelompok' => $kelompok,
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
            'subjects' => $subjects,
        ]);
    }

    public function store(StoreMataPelajaranRequest $request): RedirectResponse
    {
        $mapel = MataPelajaran::query()->create([
            'kode_mapel' => strtoupper(trim($request->string('kode_mapel')->toString())),
            'nama_mapel' => trim($request->string('nama_mapel')->toString()),
            'kelompok' => KelompokMapel::from($request->string('kelompok')->toString())->value,
            'kkm' => $request->integer('kkm'),
            'deskripsi' => $request->filled('deskripsi') ? trim($request->string('deskripsi')->toString()) : null,
            'is_aktif' => $request->boolean('is_aktif'),
        ]);

        return back()->with('success', "Mata pelajaran {$mapel->nama_mapel} berhasil disimpan.");
    }

    public function update(UpdateMataPelajaranRequest $request, MataPelajaran $mataPelajaran): RedirectResponse
    {
        $updates = [
            'is_aktif' => $request->boolean('is_aktif'),
        ];

        if ($request->filled('kode_mapel')) {
            $updates['kode_mapel'] = strtoupper(trim($request->string('kode_mapel')->toString()));
        }

        if ($request->filled('nama_mapel')) {
            $updates['nama_mapel'] = trim($request->string('nama_mapel')->toString());
        }

        if ($request->filled('kelompok')) {
            $updates['kelompok'] = KelompokMapel::from($request->string('kelompok')->toString())->value;
        }

        if ($request->exists('kkm') && $request->filled('kkm')) {
            $updates['kkm'] = $request->integer('kkm');
        }

        if ($request->exists('deskripsi')) {
            $deskripsi = trim($request->string('deskripsi')->toString());
            $updates['deskripsi'] = $deskripsi === '' ? null : $deskripsi;
        }

        $mataPelajaran->update($updates);

        return back()->with('success', "Mata pelajaran {$mataPelajaran->nama_mapel} berhasil diperbarui.");
    }

    public function destroy(MataPelajaran $mataPelajaran): RedirectResponse
    {
        if ($mataPelajaran->pengajaran()->exists()) {
            return back()->with('error', 'Mata pelajaran sudah digunakan pada data pengajaran dan tidak dapat dihapus.');
        }

        $name = $mataPelajaran->nama_mapel;
        $mataPelajaran->delete();

        return back()->with('success', "Mata pelajaran {$name} berhasil dihapus.");
    }
}
