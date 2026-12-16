<?php

namespace App\Http\Controllers;

use App\Enums\StatusAbsensi;
use App\Models\Pengajaran;
use App\Models\Pengumuman;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;
use Inertia\Response;

class PortalDashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $teaching = Pengajaran::query()->forPortal($user);

        return Inertia::render('portal/index', [
            'role' => $user->role,
            'classes' => $teaching->with(['kelas:id,nama_kelas', 'mataPelajaran:id,nama_mapel', 'guru:id,nama_lengkap', 'jadwalPelajaran:pengajaran_id,hari,jam_mulai,jam_selesai,ruangan'])
                ->orderBy('kelas_id')->orderBy('id')->get(['id', 'kelas_id', 'mata_pelajaran_id', 'guru_id']),
            'announcements' => Pengumuman::query()->where('tanggal_publikasi', '<=', now())
                ->whereIn('target_role', ['semua', $user->role])
                ->where(fn (Builder $q) => $q->whereNull('kelas_id')->orWhereIn('kelas_id', (clone $teaching)->select('kelas_id')))
                ->orderByDesc('is_disematkan')->orderByDesc('tanggal_publikasi')->limit(10)->get(['id', 'judul', 'isi']),
        ]);
    }

    public function show(Request $request, Pengajaran $pengajaran): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        abort_unless(Pengajaran::query()->forPortal($user)->whereKey($pengajaran->id)->exists(), 404);

        $teacher = $user->role === 'guru';
        $studentId = $teacher ? null : $user->siswa?->id;
        $assignment = $pengajaran->load(['kelas:id,nama_kelas', 'mataPelajaran:id,nama_mapel', 'guru:id,nama_lengkap']);
        $session = $teacher && $request->filled('session')
            ? $pengajaran->sesiAbsensi()->findOrFail($request->integer('session'))
            : null;

        return Inertia::render('portal/classroom', [
            'role' => $user->role,
            'classroom' => $assignment->only(['id', 'kelas', 'mataPelajaran', 'guru']),
            'materials' => $pengajaran->materi()->where('is_dipublikasikan', true)
                ->where(fn (Builder $q) => $q->whereNull('tanggal_publikasi')->orWhere('tanggal_publikasi', '<=', now()))
                ->orderBy('urutan')->get(['id', 'judul', 'deskripsi', 'tautan_eksternal']),
            'tasks' => $pengajaran->tugas()->when(! $teacher, fn (Builder $q) => $q->where('is_dipublikasikan', true))
                ->with(['pengumpulanTugas' => fn (HasMany $q) => $q
                    ->select('id', 'tugas_id', 'siswa_id', 'catatan_siswa', 'status', 'nilai', 'umpan_balik')
                    ->when($teacher, fn (Builder $q) => $q->with('siswa:id,nama_lengkap'))
                    ->when(! $teacher, fn (Builder $q) => $q->where('siswa_id', $studentId))])
                ->orderBy('batas_pengumpulan')->get(['id', 'judul', 'instruksi', 'batas_pengumpulan', 'nilai_maksimal', 'is_dipublikasikan', 'izinkan_terlambat'])
                ->map(fn (Tugas $task): array => [
                    ...$task->toArray(),
                    'batas_pengumpulan_label' => Date::parse($task->batas_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                    'can_submit' => $task->izinkan_terlambat || now()->lte($task->batas_pengumpulan),
                ]),
            'quizzes' => $pengajaran->kuis()->where('is_dipublikasikan', true)
                ->with(['pengerjaanKuis' => fn (HasMany $q) => $q->where('siswa_id', $studentId)
                    ->whereHas('kuis', fn (Builder $q) => $q->where('tampilkan_nilai', true))
                    ->select('id', 'kuis_id', 'percobaan_ke', 'nilai_akhir')])
                ->get(['id', 'judul', 'waktu_mulai', 'waktu_selesai']),
            'attendance' => $studentId === null ? [] : $user->siswa?->absensi()
                ->whereHas('sesiAbsensi', fn (Builder $q) => $q->where('pengajaran_id', $pengajaran->id))
                ->with('sesiAbsensi:id,tanggal')->latest('id')->limit(30)->get(['id', 'sesi_absensi_id', 'status']),
            'sessions' => $teacher ? $pengajaran->sesiAbsensi()->latest('tanggal')->latest('id')->get(['id', 'tanggal', 'pertemuan_ke']) : [],
            'attendanceForm' => $session === null ? null : [
                'session' => $session->id,
                'students' => $pengajaran->kelas->siswa()
                    ->where('siswa.status', 'aktif')->wherePivot('status', 'aktif')
                    ->wherePivot('tanggal_masuk', '<=', $session->tanggal)
                    ->orderBy('nama_lengkap')->get(['siswa.id', 'nama_lengkap']),
                'records' => $session->absensi()->get(['siswa_id', 'status', 'keterangan'])->keyBy('siswa_id'),
                'options' => StatusAbsensi::options(),
            ],
        ]);
    }
}
