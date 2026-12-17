<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Kuis;
use App\Models\Pengajaran;
use App\Models\User;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

class KuisController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $siswaId = $user->siswa?->id;

        $pengajaranId = $request->integer('pengajaran_id');
        $kategori = $request->string('kategori')->toString();
        if (! in_array($kategori, ['semua', 'kuis', 'ujian'], true)) {
            $kategori = 'semua';
        }

        $teachings = Pengajaran::query()
            ->forPortal($user)
            ->with(['mataPelajaran:id,nama_mapel', 'guru:id,nama_lengkap'])
            ->get(['id', 'mata_pelajaran_id', 'guru_id']);

        $teachingIds = $teachings->pluck('id')->all();

        $quizzes = $teachingIds === [] || $siswaId === null
            ? []
            : Kuis::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->when($pengajaranId > 0, fn ($q) => $q->where('pengajaran_id', $pengajaranId))
                ->when($kategori !== 'semua', fn ($q) => $q->where('kategori', $kategori))
                ->withCount('soal')
                ->with([
                    'pengajaran:id,mata_pelajaran_id,guru_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengajaran.guru:id,nama_lengkap',
                    'pengerjaanKuis' => fn (HasMany $q): HasMany => $q
                        ->where('siswa_id', $siswaId)
                        ->orderByDesc('percobaan_ke'),
                ])
                ->orderByRaw('CASE WHEN waktu_selesai IS NULL THEN 1 ELSE 0 END')
                ->orderBy('waktu_selesai')
                ->orderBy('id')
                ->get()
                ->map(function (Kuis $quiz): array {
                    $attempts = $quiz->pengerjaanKuis;
                    $ongoing = $attempts->firstWhere('status', 'sedang_mengerjakan');
                    $attemptsUsed = $attempts->count();
                    $hasRemaining = $attemptsUsed < $quiz->maksimal_percobaan;

                    $notStarted = $quiz->waktu_mulai !== null && now()->lt($quiz->waktu_mulai);
                    $closed = $quiz->waktu_selesai !== null && now()->gt($quiz->waktu_selesai);

                    $status = match (true) {
                        $ongoing !== null && ! $closed => 'sedang_mengerjakan',
                        $notStarted => 'akan_datang',
                        $closed => 'selesai',
                        $hasRemaining => 'tersedia',
                        default => 'sudah_dikerjakan',
                    };

                    return [
                        'id' => $quiz->id,
                        'pengajaran_id' => $quiz->pengajaran_id,
                        'judul' => $quiz->judul,
                        'kategori' => $quiz->kategori ?? 'kuis',
                        'deskripsi' => $quiz->deskripsi,
                        'mapel' => $quiz->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                        'guru' => $quiz->pengajaran?->guru?->nama_lengkap ?? '-',
                        'durasi_menit' => $quiz->durasi_menit,
                        'soal_count' => $quiz->soal_count,
                        'maksimal_percobaan' => $quiz->maksimal_percobaan,
                        'tampilkan_nilai' => (bool) $quiz->tampilkan_nilai,
                        'waktu_mulai_label' => $quiz->waktu_mulai !== null
                            ? Date::parse($quiz->waktu_mulai)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                            : 'Sekarang',
                        'waktu_selesai_label' => $quiz->waktu_selesai !== null
                            ? Date::parse($quiz->waktu_selesai)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                            : 'Fleksibel',
                        'status' => $status,
                        'can_start' => ($status === 'tersedia' || $status === 'sedang_mengerjakan') && $quiz->soal_count > 0,
                        'ongoing_attempt_id' => $ongoing?->id,
                        'attempts' => $attempts->map(fn ($attempt): array => [
                            'id' => $attempt->id,
                            'percobaan_ke' => $attempt->percobaan_ke,
                            'status' => $attempt->status,
                            'waktu_selesai_label' => $attempt->waktu_selesai !== null
                                ? Date::parse($attempt->waktu_selesai)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                                : null,
                            'nilai_akhir' => $quiz->tampilkan_nilai && $attempt->nilai_akhir !== null
                                ? number_format((float) $attempt->nilai_akhir, 0)
                                : null,
                        ])->values()->all(),
                    ];
                })
                ->values()
                ->all();

        return Inertia::render('siswa/kuis', [
            'filters' => [
                'pengajaran_id' => $pengajaranId > 0 ? $pengajaranId : null,
                'kategori' => $kategori,
            ],
            'subjects' => $teachings->map(fn (Pengajaran $item): array => [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
            ])->values()->all(),
            'quizzes' => $quizzes,
        ]);
    }
}
