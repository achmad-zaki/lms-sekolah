<?php

namespace App\Http\Controllers\Admin;

use App\Enums\JenisSemester;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSemesterRequest;
use App\Http\Requests\UpdateSemesterRequest;
use App\Models\Semester;
use App\Models\TahunAjaran;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SemesterController extends Controller
{
    public function index(Request $request): Response
    {
        $tahunAjaranId = $request->integer('tahun_ajaran_id');
        $jenis = $request->string('jenis')->toString();
        $status = $request->string('status')->toString();

        if (JenisSemester::tryFrom($jenis) === null) {
            $jenis = '';
        }

        if (! in_array($status, ['aktif', 'nonaktif'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Semester::query()->count();
        $activeCount = Semester::query()->where('is_aktif', true)->count();
        $inactiveCount = Semester::query()->where('is_aktif', false)->count();

        $academicYears = TahunAjaran::query()
            ->orderByDesc('is_aktif')
            ->orderByDesc('tanggal_mulai')
            ->get(['id', 'nama', 'is_aktif']);

        $paginator = Semester::query()
            ->with('tahunAjaran')
            ->withCount('kelas')
            ->when($tahunAjaranId > 0, fn (Builder $query): Builder => $query->where('tahun_ajaran_id', $tahunAjaranId))
            ->when($jenis !== '', fn (Builder $query): Builder => $query->where('jenis', $jenis))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderByDesc('is_aktif')
            ->orderByDesc('tanggal_mulai')
            ->paginate($perPage);

        $semesters = $paginator->getCollection()
            ->map(function (Semester $semester): array {
                $type = JenisSemester::from($semester->jenis);
                $startDate = CarbonImmutable::parse($semester->tanggal_mulai);
                $endDate = CarbonImmutable::parse($semester->tanggal_selesai);

                return [
                    'id' => $semester->id,
                    'tahun_ajaran_id' => $semester->tahun_ajaran_id,
                    'tahun_ajaran_nama' => $semester->tahunAjaran->nama ?? '-',
                    'jenis' => $type->value,
                    'jenis_label' => $type->label(),
                    'tanggal_mulai' => $startDate->toDateString(),
                    'tanggal_selesai' => $endDate->toDateString(),
                    'is_aktif' => $semester->is_aktif,
                    'status_label' => $semester->is_aktif ? 'Aktif' : 'Nonaktif',
                    'kelas_count' => $semester->kelas_count,
                ];
            })
            ->all();

        return Inertia::render('semesters/index', [
            'filters' => [
                'tahun_ajaran_id' => $tahunAjaranId > 0 ? $tahunAjaranId : null,
                'jenis' => $jenis,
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
            'semesters' => $semesters,
            'academicYears' => $academicYears->map(fn (TahunAjaran $year): array => [
                'id' => $year->id,
                'nama' => $year->nama,
                'is_aktif' => $year->is_aktif,
            ])->all(),
        ]);
    }

    public function store(StoreSemesterRequest $request): RedirectResponse
    {
        $tahunAjaranId = $request->integer('tahun_ajaran_id');
        $jenis = JenisSemester::from($request->string('jenis')->toString());
        $tanggalMulai = CarbonImmutable::parse($request->string('tanggal_mulai')->toString())->toDateString();
        $tanggalSelesai = CarbonImmutable::parse($request->string('tanggal_selesai')->toString())->toDateString();
        $isAktif = $request->boolean('is_aktif');

        DB::transaction(function () use ($tahunAjaranId, $jenis, $tanggalMulai, $tanggalSelesai, $isAktif): void {
            if ($isAktif) {
                Semester::query()->update(['is_aktif' => false]);
            }

            Semester::query()->create([
                'tahun_ajaran_id' => $tahunAjaranId,
                'jenis' => $jenis->value,
                'tanggal_mulai' => $tanggalMulai,
                'tanggal_selesai' => $tanggalSelesai,
                'is_aktif' => $isAktif,
            ]);
        });

        return back()->with('success', "Semester {$jenis->label()} berhasil disimpan.");
    }

    public function update(UpdateSemesterRequest $request, Semester $semester): RedirectResponse
    {
        DB::transaction(function () use ($request, $semester): void {
            $isAktif = $request->boolean('is_aktif');

            if ($isAktif) {
                Semester::query()
                    ->whereKeyNot($semester->id)
                    ->update(['is_aktif' => false]);
            }

            $updates = ['is_aktif' => $isAktif];

            if ($request->filled('tahun_ajaran_id')) {
                $updates['tahun_ajaran_id'] = $request->integer('tahun_ajaran_id');
            }

            if ($request->filled('jenis')) {
                $updates['jenis'] = JenisSemester::from($request->string('jenis')->toString())->value;
            }

            if ($request->filled('tanggal_mulai')) {
                $updates['tanggal_mulai'] = CarbonImmutable::parse($request->string('tanggal_mulai')->toString())->toDateString();
            }

            if ($request->filled('tanggal_selesai')) {
                $updates['tanggal_selesai'] = CarbonImmutable::parse($request->string('tanggal_selesai')->toString())->toDateString();
            }

            $semester->update($updates);
        });

        $jenisLabel = JenisSemester::from($semester->jenis)->label();

        return back()->with('success', "Semester {$jenisLabel} berhasil diperbarui.");
    }

    public function destroy(Semester $semester): RedirectResponse
    {
        if ($semester->kelas()->exists()) {
            return back()->with('error', 'Semester sudah memiliki data kelas dan tidak dapat dihapus.');
        }

        $jenisLabel = JenisSemester::from($semester->jenis)->label();
        $semester->delete();

        return back()->with('success', "Semester {$jenisLabel} berhasil dihapus.");
    }
}
