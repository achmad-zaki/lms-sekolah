<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTugasRequest;
use App\Http\Requests\UpdateTugasRequest;
use App\Models\Pengajaran;
use App\Models\Tugas;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TugasController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $pengajaranId = $request->integer('pengajaran_id');
        $status = $request->string('status')->toString();

        if (! in_array($status, ['terbit', 'draf'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Tugas::query()->count();
        $publishedCount = Tugas::query()->where('is_dipublikasikan', true)->count();
        $draftCount = Tugas::query()->where('is_dipublikasikan', false)->count();

        $paginator = Tugas::query()
            ->with(['pengajaran.kelas', 'pengajaran.mataPelajaran', 'pengajaran.guru'])
            ->withCount('pengumpulanTugas')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('instruksi', 'like', "%{$search}%")
                        ->orWhereHas('pengajaran.mataPelajaran', fn (Builder $q): Builder => $q->where('nama_mapel', 'like', "%{$search}%"));
                });
            })
            ->when($pengajaranId > 0, fn (Builder $query): Builder => $query->where('pengajaran_id', $pengajaranId))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_dipublikasikan', $status === 'terbit'))
            ->orderByDesc('is_dipublikasikan')
            ->orderByDesc('batas_pengumpulan')
            ->paginate($perPage);

        $tasks = $paginator->getCollection()
            ->map(function (Tugas $tugas): array {
                $deadline = CarbonImmutable::parse($tugas->batas_pengumpulan);

                return [
                    'id' => $tugas->id,
                    'pengajaran_id' => $tugas->pengajaran_id,
                    'kelas_nama' => $tugas->pengajaran->kelas->nama_kelas ?? '-',
                    'mapel_nama' => $tugas->pengajaran->mataPelajaran->nama_mapel ?? '-',
                    'guru_nama' => $tugas->pengajaran->guru->nama_lengkap ?? '-',
                    'judul' => $tugas->judul,
                    'instruksi' => $tugas->instruksi,
                    'bobot_nilai' => $tugas->bobot_nilai,
                    'nilai_maksimal' => $tugas->nilai_maksimal,
                    'batas_pengumpulan' => $deadline->toDateString(),
                    'izinkan_terlambat' => $tugas->izinkan_terlambat,
                    'is_dipublikasikan' => $tugas->is_dipublikasikan,
                    'status_label' => $tugas->is_dipublikasikan ? 'Terbit' : 'Draf',
                    'pengumpulan_count' => $tugas->pengumpulan_tugas_count,
                ];
            })
            ->all();

        return Inertia::render('assignments/index', [
            'filters' => [
                'search' => $search,
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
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
            'tasks' => $tasks,
            'assignments' => Pengajaran::opsiAktif(),
        ]);
    }

    public function store(StoreTugasRequest $request): RedirectResponse
    {
        $tugas = Tugas::query()->create([
            'pengajaran_id' => $request->integer('pengajaran_id'),
            'judul' => trim($request->string('judul')->toString()),
            'instruksi' => $request->filled('instruksi') ? trim($request->string('instruksi')->toString()) : null,
            'bobot_nilai' => $request->integer('bobot_nilai'),
            'nilai_maksimal' => $request->integer('nilai_maksimal'),
            'batas_pengumpulan' => CarbonImmutable::parse($request->string('batas_pengumpulan')->toString())->endOfDay(),
            'izinkan_terlambat' => $request->boolean('izinkan_terlambat'),
            'is_dipublikasikan' => $request->boolean('is_dipublikasikan'),
        ]);

        return back()->with('success', "Tugas {$tugas->judul} berhasil disimpan.");
    }

    public function update(UpdateTugasRequest $request, Tugas $tugas): RedirectResponse
    {
        $updates = [
            'is_dipublikasikan' => $request->boolean('is_dipublikasikan'),
        ];

        if ($request->filled('pengajaran_id')) {
            $updates['pengajaran_id'] = $request->integer('pengajaran_id');
        }

        if ($request->filled('judul')) {
            $updates['judul'] = trim($request->string('judul')->toString());
        }

        if ($request->exists('instruksi')) {
            $instruksi = trim($request->string('instruksi')->toString());
            $updates['instruksi'] = $instruksi === '' ? null : $instruksi;
        }

        if ($request->filled('bobot_nilai')) {
            $updates['bobot_nilai'] = $request->integer('bobot_nilai');
        }

        if ($request->filled('nilai_maksimal')) {
            $updates['nilai_maksimal'] = $request->integer('nilai_maksimal');
        }

        if ($request->filled('batas_pengumpulan')) {
            $updates['batas_pengumpulan'] = CarbonImmutable::parse($request->string('batas_pengumpulan')->toString())->endOfDay();
        }

        if ($request->exists('izinkan_terlambat')) {
            $updates['izinkan_terlambat'] = $request->boolean('izinkan_terlambat');
        }

        $tugas->fill($updates);
        if ($tugas->isDirty(['pengajaran_id', 'nilai_maksimal', 'bobot_nilai']) && $tugas->pengumpulanTugas()->exists()) {
            $fields = array_intersect(['pengajaran_id', 'nilai_maksimal', 'bobot_nilai'], array_keys($tugas->getDirty()));

            return back()->withErrors(array_fill_keys($fields, 'Penugasan, bobot, dan nilai maksimal sudah terkunci karena siswa sudah mengumpulkan tugas.'));
        }
        $tugas->save();

        return back()->with('success', "Tugas {$tugas->judul} berhasil diperbarui.");
    }

    public function destroy(Tugas $tugas): RedirectResponse
    {
        if ($tugas->pengumpulanTugas()->exists()) {
            return back()->with('error', 'Tugas sudah memiliki pengumpulan dari siswa dan tidak dapat dihapus.');
        }

        $judul = $tugas->judul;
        $tugas->delete();

        return back()->with('success', "Tugas {$judul} berhasil dihapus.");
    }
}
