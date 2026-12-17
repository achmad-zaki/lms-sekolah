<?php

namespace App\Http\Controllers\Admin;

use App\Enums\TargetPengumuman;
use App\Http\Controllers\Controller;
use App\Http\Requests\StorePengumumanRequest;
use App\Http\Requests\UpdatePengumumanRequest;
use App\Models\Kelas;
use App\Models\Pengumuman;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PengumumanController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $targetRole = $request->string('target_role')->toString();
        $kelasId = $request->integer('kelas_id');
        $pinned = $request->string('pinned')->toString();

        $validTargets = array_map(
            static fn (TargetPengumuman $target): string => $target->value,
            TargetPengumuman::cases(),
        );

        if (! in_array($targetRole, $validTargets, true)) {
            $targetRole = '';
        }

        if (! in_array($pinned, ['ya', 'tidak'], true)) {
            $pinned = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Pengumuman::query()->count();
        $pinnedCount = Pengumuman::query()->where('is_disematkan', true)->count();
        $publishedCount = Pengumuman::query()->whereNotNull('tanggal_publikasi')->count();

        $paginator = Pengumuman::query()
            ->with(['pembuat', 'kelas'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('isi', 'like', "%{$search}%");
                });
            })
            ->when($targetRole !== '', fn (Builder $query): Builder => $query->where('target_role', $targetRole))
            ->when($kelasId > 0, fn (Builder $query): Builder => $query->where('kelas_id', $kelasId))
            ->when($pinned !== '', fn (Builder $query): Builder => $query->where('is_disematkan', $pinned === 'ya'))
            ->orderByDesc('is_disematkan')
            ->orderByDesc('tanggal_publikasi')
            ->orderByDesc('id')
            ->paginate($perPage);

        $announcements = $paginator->getCollection()
            ->map(function (Pengumuman $pengumuman): array {
                $targetEnum = TargetPengumuman::from($pengumuman->target_role);

                return [
                    'id' => $pengumuman->id,
                    'kelas_id' => $pengumuman->kelas_id,
                    'kelas_nama' => $pengumuman->kelas->nama_kelas ?? 'Semua Kelas',
                    'pembuat_nama' => $pengumuman->pembuat->nama ?? '-',
                    'judul' => $pengumuman->judul,
                    'isi' => $pengumuman->isi,
                    'target_role' => $pengumuman->target_role,
                    'target_label' => $targetEnum->label(),
                    'is_disematkan' => $pengumuman->is_disematkan,
                    'tanggal_publikasi' => $pengumuman->tanggal_publikasi
                        ?->setTimezone('Asia/Jakarta')
                        ->format('Y-m-d H:i'),
                ];
            })
            ->all();

        $classes = Kelas::query()
            ->where('is_aktif', true)
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas']);

        return Inertia::render('announcements/index', [
            'filters' => [
                'search' => $search,
                'target_role' => $targetRole,
                'kelas_id' => $kelasId > 0 ? $kelasId : null,
                'pinned' => $pinned,
            ],
            'summary' => [
                'total' => $totalCount,
                'pinned' => $pinnedCount,
                'published' => $publishedCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'announcements' => $announcements,
            'classes' => $classes,
            'targetOptions' => TargetPengumuman::options(),
        ]);
    }

    public function store(StorePengumumanRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        Pengumuman::query()->create([
            'pembuat_id' => $request->user()?->id,
            'kelas_id' => $validated['kelas_id'] ?? null,
            'judul' => $validated['judul'],
            'isi' => $validated['isi'],
            'target_role' => $validated['target_role'],
            'is_disematkan' => (bool) $validated['is_disematkan'],
            'tanggal_publikasi' => filled($validated['tanggal_publikasi'] ?? null)
                ? CarbonImmutable::parse($validated['tanggal_publikasi'], 'Asia/Jakarta')->utc()
                : now(),
        ]);

        return back()->with('success', 'Pengumuman berhasil ditambahkan.');
    }

    public function update(UpdatePengumumanRequest $request, Pengumuman $pengumuman): RedirectResponse
    {
        $validated = $request->validated();

        $pengumuman->update([
            'kelas_id' => $validated['kelas_id'] ?? null,
            'judul' => $validated['judul'],
            'isi' => $validated['isi'],
            'target_role' => $validated['target_role'],
            'is_disematkan' => (bool) $validated['is_disematkan'],
            'tanggal_publikasi' => filled($validated['tanggal_publikasi'] ?? null)
                ? CarbonImmutable::parse($validated['tanggal_publikasi'], 'Asia/Jakarta')->utc()
                : null,
        ]);

        return back()->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function destroy(Pengumuman $pengumuman): RedirectResponse
    {
        $pengumuman->delete();

        return back()->with('success', 'Pengumuman berhasil dihapus.');
    }
}
