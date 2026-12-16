<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTahunAjaranRequest;
use App\Http\Requests\UpdateTahunAjaranRequest;
use App\Models\TahunAjaran;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class TahunAjaranController extends Controller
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

        $totalCount = TahunAjaran::query()->count();
        $activeCount = TahunAjaran::query()->where('is_aktif', true)->count();
        $inactiveCount = TahunAjaran::query()->where('is_aktif', false)->count();

        $paginator = TahunAjaran::query()
            ->withCount(['semester', 'kelas'])
            ->when($search !== '', fn (Builder $query): Builder => $query->where('nama', 'like', "%{$search}%"))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderByDesc('is_aktif')
            ->orderByDesc('tanggal_mulai')
            ->paginate($perPage);

        $academicYears = $paginator->getCollection()
            ->map(function (TahunAjaran $year): array {
                $startDate = CarbonImmutable::parse($year->tanggal_mulai);
                $endDate = CarbonImmutable::parse($year->tanggal_selesai);

                return [
                    'id' => $year->id,
                    'nama' => $year->nama,
                    'tanggal_mulai' => $startDate->toDateString(),
                    'tanggal_selesai' => $endDate->toDateString(),
                    'is_aktif' => $year->is_aktif,
                    'status_label' => $year->is_aktif ? 'Aktif' : 'Nonaktif',
                    'semester_count' => $year->semester_count,
                    'kelas_count' => $year->kelas_count,
                ];
            })
            ->all();

        return Inertia::render('academic-years/index', [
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
            'academicYears' => $academicYears,
        ]);
    }

    public function store(StoreTahunAjaranRequest $request): RedirectResponse
    {
        $nama = trim($request->string('nama')->toString());
        $tanggalMulai = CarbonImmutable::parse($request->string('tanggal_mulai')->toString())->toDateString();
        $tanggalSelesai = CarbonImmutable::parse($request->string('tanggal_selesai')->toString())->toDateString();
        $isAktif = $request->boolean('is_aktif');

        $tahunAjaran = DB::transaction(function () use ($nama, $tanggalMulai, $tanggalSelesai, $isAktif): TahunAjaran {
            if ($isAktif) {
                TahunAjaran::query()->update(['is_aktif' => false]);
            }

            return TahunAjaran::query()->create([
                'nama' => $nama,
                'tanggal_mulai' => $tanggalMulai,
                'tanggal_selesai' => $tanggalSelesai,
                'is_aktif' => $isAktif,
            ]);
        });

        return back()->with('success', "Tahun ajaran {$tahunAjaran->nama} berhasil disimpan.");
    }

    public function update(UpdateTahunAjaranRequest $request, TahunAjaran $tahunAjaran): RedirectResponse
    {
        DB::transaction(function () use ($request, $tahunAjaran): void {
            $isAktif = $request->boolean('is_aktif');

            if ($isAktif) {
                TahunAjaran::query()
                    ->whereKeyNot($tahunAjaran->id)
                    ->update(['is_aktif' => false]);
            }

            $updates = ['is_aktif' => $isAktif];

            if ($request->filled('nama')) {
                $updates['nama'] = trim($request->string('nama')->toString());
            }

            if ($request->filled('tanggal_mulai')) {
                $updates['tanggal_mulai'] = CarbonImmutable::parse($request->string('tanggal_mulai')->toString())->toDateString();
            }

            if ($request->filled('tanggal_selesai')) {
                $updates['tanggal_selesai'] = CarbonImmutable::parse($request->string('tanggal_selesai')->toString())->toDateString();
            }

            $tahunAjaran->update($updates);
        });

        return back()->with('success', "Tahun ajaran {$tahunAjaran->nama} berhasil diperbarui.");
    }

    public function destroy(TahunAjaran $tahunAjaran): RedirectResponse
    {
        if ($tahunAjaran->semester()->exists() || $tahunAjaran->kelas()->exists()) {
            return back()->with('error', 'Tahun ajaran sudah memiliki data semester atau kelas dan tidak dapat dihapus.');
        }

        $nama = $tahunAjaran->nama;
        $tahunAjaran->delete();

        return back()->with('success', "Tahun ajaran {$nama} berhasil dihapus.");
    }
}
