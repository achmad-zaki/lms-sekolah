<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreKuisRequest;
use App\Http\Requests\UpdateKuisRequest;
use App\Models\Kuis;
use App\Models\Pengajaran;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KuisController extends Controller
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

        $totalCount = Kuis::query()->count();
        $publishedCount = Kuis::query()->where('is_dipublikasikan', true)->count();
        $draftCount = Kuis::query()->where('is_dipublikasikan', false)->count();

        $paginator = Kuis::query()
            ->with(['pengajaran.kelas', 'pengajaran.mataPelajaran', 'pengajaran.guru'])
            ->withCount(['soal', 'pengerjaanKuis'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('judul', 'like', "%{$search}%")
                        ->orWhere('deskripsi', 'like', "%{$search}%")
                        ->orWhereHas('pengajaran.mataPelajaran', fn (Builder $q): Builder => $q->where('nama_mapel', 'like', "%{$search}%"));
                });
            })
            ->when($pengajaranId > 0, fn (Builder $query): Builder => $query->where('pengajaran_id', $pengajaranId))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_dipublikasikan', $status === 'terbit'))
            ->orderByDesc('is_dipublikasikan')
            ->orderByDesc('id')
            ->paginate($perPage);

        $quizzes = $paginator->getCollection()
            ->map(function (Kuis $kuis): array {
                return [
                    'id' => $kuis->id,
                    'pengajaran_id' => $kuis->pengajaran_id,
                    'kelas_nama' => $kuis->pengajaran->kelas->nama_kelas ?? '-',
                    'mapel_nama' => $kuis->pengajaran->mataPelajaran->nama_mapel ?? '-',
                    'guru_nama' => $kuis->pengajaran->guru->nama_lengkap ?? '-',
                    'judul' => $kuis->judul,
                    'deskripsi' => $kuis->deskripsi,
                    'durasi_menit' => $kuis->durasi_menit,
                    'waktu_mulai' => $kuis->waktu_mulai !== null
                        ? CarbonImmutable::parse($kuis->waktu_mulai)->toDateString()
                        : null,
                    'waktu_selesai' => $kuis->waktu_selesai !== null
                        ? CarbonImmutable::parse($kuis->waktu_selesai)->toDateString()
                        : null,
                    'acak_soal' => $kuis->acak_soal,
                    'tampilkan_nilai' => $kuis->tampilkan_nilai,
                    'maksimal_percobaan' => $kuis->maksimal_percobaan,
                    'is_dipublikasikan' => $kuis->is_dipublikasikan,
                    'status_label' => $kuis->is_dipublikasikan ? 'Terbit' : 'Draf',
                    'soal_count' => $kuis->soal_count,
                    'pengerjaan_count' => $kuis->pengerjaan_kuis_count,
                ];
            })
            ->all();

        return Inertia::render('quizzes/index', [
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
            'quizzes' => $quizzes,
            'assignments' => Pengajaran::opsiAktif(),
        ]);
    }

    public function store(StoreKuisRequest $request): RedirectResponse
    {
        $kuis = Kuis::query()->create([
            'pengajaran_id' => $request->integer('pengajaran_id'),
            'judul' => trim($request->string('judul')->toString()),
            'deskripsi' => $request->filled('deskripsi') ? trim($request->string('deskripsi')->toString()) : null,
            'durasi_menit' => $request->integer('durasi_menit'),
            'waktu_mulai' => $request->filled('waktu_mulai')
                ? CarbonImmutable::parse($request->string('waktu_mulai')->toString())->startOfDay()
                : null,
            'waktu_selesai' => $request->filled('waktu_selesai')
                ? CarbonImmutable::parse($request->string('waktu_selesai')->toString())->endOfDay()
                : null,
            'acak_soal' => $request->boolean('acak_soal'),
            'tampilkan_nilai' => $request->boolean('tampilkan_nilai'),
            'maksimal_percobaan' => $request->integer('maksimal_percobaan'),
            'is_dipublikasikan' => $request->boolean('is_dipublikasikan'),
        ]);

        return back()->with('success', "Kuis {$kuis->judul} berhasil disimpan.");
    }

    public function update(UpdateKuisRequest $request, Kuis $kuis): RedirectResponse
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

        if ($request->exists('deskripsi')) {
            $desc = trim($request->string('deskripsi')->toString());
            $updates['deskripsi'] = $desc === '' ? null : $desc;
        }

        if ($request->filled('durasi_menit')) {
            $updates['durasi_menit'] = $request->integer('durasi_menit');
        }

        if ($request->exists('waktu_mulai')) {
            $updates['waktu_mulai'] = $request->filled('waktu_mulai')
                ? CarbonImmutable::parse($request->string('waktu_mulai')->toString())->startOfDay()
                : null;
        }

        if ($request->exists('waktu_selesai')) {
            $updates['waktu_selesai'] = $request->filled('waktu_selesai')
                ? CarbonImmutable::parse($request->string('waktu_selesai')->toString())->endOfDay()
                : null;
        }

        if ($request->exists('acak_soal')) {
            $updates['acak_soal'] = $request->boolean('acak_soal');
        }

        if ($request->exists('tampilkan_nilai')) {
            $updates['tampilkan_nilai'] = $request->boolean('tampilkan_nilai');
        }

        if ($request->filled('maksimal_percobaan')) {
            $updates['maksimal_percobaan'] = $request->integer('maksimal_percobaan');
        }

        $kuis->fill($updates);
        if ($kuis->isDirty('pengajaran_id') && $kuis->pengerjaanKuis()->exists()) {
            return back()->withErrors(['pengajaran_id' => 'Kuis yang sudah dikerjakan tidak dapat dipindahkan.']);
        }
        $timingFields = array_intersect(['durasi_menit', 'waktu_mulai', 'waktu_selesai', 'maksimal_percobaan'], array_keys($kuis->getDirty()));
        if ($timingFields !== [] && $kuis->pengerjaanKuis()->where('status', 'sedang_mengerjakan')
            ->where('waktu_mulai', '>=', now()->subMinutes($kuis->getOriginal('durasi_menit')))->exists()) {
            return back()->withErrors(array_fill_keys($timingFields, 'Waktu dan jumlah percobaan tidak dapat diubah saat ada pengerjaan.'));
        }
        $kuis->save();

        return back()->with('success', "Kuis {$kuis->judul} berhasil diperbarui.");
    }

    public function destroy(Kuis $kuis): RedirectResponse
    {
        if ($kuis->pengerjaanKuis()->exists()) {
            return back()->with('error', 'Kuis sudah pernah dikerjakan siswa dan tidak dapat dihapus.');
        }

        $judul = $kuis->judul;
        $kuis->delete();

        return back()->with('success', "Kuis {$judul} berhasil dihapus.");
    }
}
