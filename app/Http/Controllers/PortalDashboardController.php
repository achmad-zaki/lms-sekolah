<?php

namespace App\Http\Controllers;

use App\Enums\HariPelajaran;
use App\Enums\StatusAbsensi;
use App\Models\Absensi;
use App\Models\Kuis;
use App\Models\Materi;
use App\Models\Pengajaran;
use App\Models\Pengumuman;
use App\Models\ProgresMateri;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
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

        $classes = (clone $teaching)
            ->with([
                'kelas:id,nama_kelas,tingkat,jurusan,wali_kelas_id,semester_id',
                'kelas.waliKelas:id,nama_lengkap',
                'kelas.semester:id,jenis,tahun_ajaran_id',
                'kelas.semester.tahunAjaran:id,nama',
                'mataPelajaran:id,nama_mapel,kode_mapel,kelompok',
                'guru:id,nama_lengkap',
                'jadwalPelajaran:pengajaran_id,hari,jam_mulai,jam_selesai,ruangan',
            ])
            ->withCount([
                'materi as published_materials_count' => fn (Builder $q): Builder => $q
                    ->where('is_dipublikasikan', true)
                    ->where(fn (Builder $dateQuery): Builder => $dateQuery
                        ->whereNull('tanggal_publikasi')
                        ->orWhere('tanggal_publikasi', '<=', now())),
                'tugas as published_tasks_count' => fn (Builder $q): Builder => $q->where('is_dipublikasikan', true),
                'kuis as published_quizzes_count' => fn (Builder $q): Builder => $q->where('is_dipublikasikan', true),
            ])
            ->orderBy('kelas_id')
            ->orderBy('id')
            ->get(['id', 'kelas_id', 'mata_pelajaran_id', 'guru_id']);

        $announcements = Pengumuman::query()
            ->where('tanggal_publikasi', '<=', now())
            ->whereIn('target_role', ['semua', $user->role])
            ->where(fn (Builder $q): Builder => $q
                ->whereNull('kelas_id')
                ->orWhereIn('kelas_id', (clone $teaching)->select('kelas_id')))
            ->with('kelas:id,nama_kelas')
            ->orderByDesc('is_disematkan')
            ->orderByDesc('tanggal_publikasi')
            ->limit(10)
            ->get(['id', 'kelas_id', 'judul', 'isi', 'is_disematkan', 'tanggal_publikasi']);

        return Inertia::render('portal/index', [
            'role' => $user->role,
            'classes' => $classes,
            'announcements' => $announcements,
            'studentDashboard' => $user->role === 'siswa'
                ? $this->buildStudentDashboard($user, $classes, $announcements)
                : null,
        ]);
    }

    /**
     * @param  EloquentCollection<int, Pengajaran>  $classes
     * @param  EloquentCollection<int, Pengumuman>  $announcements
     * @return array<string, mixed>
     */
    private function buildStudentDashboard(
        User $user,
        EloquentCollection $classes,
        EloquentCollection $announcements,
    ): array {
        $siswa = $user->siswa;
        $nowJakarta = now('Asia/Jakarta');
        $todayDay = match ((int) $nowJakarta->dayOfWeekIso) {
            1 => HariPelajaran::Senin->value,
            2 => HariPelajaran::Selasa->value,
            3 => HariPelajaran::Rabu->value,
            4 => HariPelajaran::Kamis->value,
            5 => HariPelajaran::Jumat->value,
            6 => HariPelajaran::Sabtu->value,
            default => 'minggu',
        };
        $dayOrder = [
            HariPelajaran::Senin->value => 1,
            HariPelajaran::Selasa->value => 2,
            HariPelajaran::Rabu->value => 3,
            HariPelajaran::Kamis->value => 4,
            HariPelajaran::Jumat->value => 5,
            HariPelajaran::Sabtu->value => 6,
        ];

        $firstClass = $classes->first()?->kelas;
        $semester = $firstClass?->semester;
        $semesterLabel = $semester !== null
            ? sprintf(
                '%s · Semester %s',
                $semester->tahunAjaran?->nama ?? 'TA Aktif',
                ucfirst((string) $semester->jenis),
            )
            : 'Semester Aktif';

        $teachingIds = $classes->pluck('id')->all();

        $tasks = $teachingIds === [] || $siswa === null
            ? new EloquentCollection
            : Tugas::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->with([
                    'pengajaran:id,mata_pelajaran_id,kelas_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengumpulanTugas' => fn (HasMany $q): HasMany => $q
                        ->where('siswa_id', $siswa->id)
                        ->select('id', 'tugas_id', 'siswa_id', 'status', 'nilai', 'waktu_pengumpulan'),
                ])
                ->orderBy('batas_pengumpulan')
                ->get(['id', 'pengajaran_id', 'judul', 'batas_pengumpulan', 'nilai_maksimal', 'izinkan_terlambat']);

        $quizzes = $teachingIds === [] || $siswa === null
            ? new EloquentCollection
            : Kuis::query()
                ->whereIn('pengajaran_id', $teachingIds)
                ->where('is_dipublikasikan', true)
                ->with([
                    'pengajaran:id,mata_pelajaran_id',
                    'pengajaran.mataPelajaran:id,nama_mapel',
                    'pengerjaanKuis' => fn (HasMany $q): HasMany => $q
                        ->where('siswa_id', $siswa->id)
                        ->orderByDesc('percobaan_ke')
                        ->select('id', 'kuis_id', 'siswa_id', 'percobaan_ke', 'status', 'nilai_akhir', 'waktu_selesai'),
                ])
                ->orderByRaw('CASE WHEN waktu_selesai IS NULL THEN 1 ELSE 0 END')
                ->orderBy('waktu_selesai')
                ->orderBy('id')
                ->get(['id', 'pengajaran_id', 'judul', 'durasi_menit', 'waktu_mulai', 'waktu_selesai', 'tampilkan_nilai', 'maksimal_percobaan']);

        $attendanceRecords = $teachingIds === [] || $siswa === null
            ? new EloquentCollection
            : Absensi::query()
                ->where('siswa_id', $siswa->id)
                ->whereHas('sesiAbsensi', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds))
                ->with([
                    'sesiAbsensi:id,pengajaran_id,tanggal,pertemuan_ke',
                    'sesiAbsensi.pengajaran:id,mata_pelajaran_id',
                    'sesiAbsensi.pengajaran.mataPelajaran:id,nama_mapel',
                ])
                ->orderByDesc('id')
                ->get(['id', 'sesi_absensi_id', 'status', 'keterangan', 'waktu_catat']);

        $pendingByTeaching = [];
        $pendingTasksCount = 0;
        $grades = [];

        $mappedTasks = $tasks->map(function (Tugas $task) use (&$pendingByTeaching, &$pendingTasksCount, &$grades): array {
            $submission = $task->pengumpulanTugas->first();
            $isSubmitted = $submission !== null;
            $isGraded = $submission !== null && $submission->nilai !== null;
            $isOverdue = ! $isSubmitted && now()->gt($task->batas_pengumpulan);

            if (! $isSubmitted) {
                $pendingTasksCount++;
                $pendingByTeaching[$task->pengajaran_id] = ($pendingByTeaching[$task->pengajaran_id] ?? 0) + 1;
            }

            if ($isGraded) {
                $grades[] = (float) $submission->nilai;
            }

            $status = match (true) {
                $isGraded => 'dinilai',
                $isSubmitted => 'dikumpulkan',
                $isOverdue => 'terlambat',
                default => 'belum',
            };

            return [
                'id' => $task->id,
                'pengajaran_id' => $task->pengajaran_id,
                'judul' => $task->judul,
                'mapel' => $task->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                'batas_pengumpulan_label' => Date::parse($task->batas_pengumpulan)
                    ->setTimezone('Asia/Jakarta')
                    ->format('d/m/Y H:i').' WIB',
                'is_overdue' => $isOverdue,
                'is_submitted' => $isSubmitted,
                'status' => $status,
                'nilai' => $isGraded ? number_format((float) $submission->nilai, 0) : null,
                'nilai_maksimal' => $task->nilai_maksimal,
                'can_submit' => $task->izinkan_terlambat || now()->lte($task->batas_pengumpulan),
            ];
        })->sortBy(fn (array $item): array => [
            $item['is_submitted'] ? 1 : 0,
            $item['is_overdue'] ? 0 : 1,
        ])->values();

        $activeQuizzesCount = 0;

        $mappedQuizzes = $quizzes->map(function (Kuis $quiz) use (&$activeQuizzesCount, &$grades): array {
            $attempts = $quiz->pengerjaanKuis;
            $attemptsUsed = $attempts->count();
            $latestAttempt = $attempts->first();
            $completedAttempt = $attempts->first(fn ($attempt): bool => $attempt->waktu_selesai !== null);
            $hasRemaining = $attemptsUsed < $quiz->maksimal_percobaan;

            $startsAt = $quiz->waktu_mulai;
            $endsAt = $quiz->waktu_selesai;
            $notStarted = $startsAt !== null && now()->lt($startsAt);
            $closed = $endsAt !== null && now()->gt($endsAt);

            $status = match (true) {
                $notStarted => 'akan_datang',
                $closed => 'selesai',
                $hasRemaining => 'berlangsung',
                default => 'sudah_dikerjakan',
            };

            if ($status === 'berlangsung') {
                $activeQuizzesCount++;
            }

            $showScore = $quiz->tampilkan_nilai && $completedAttempt !== null && $completedAttempt->nilai_akhir !== null;
            if ($showScore) {
                $grades[] = (float) $completedAttempt->nilai_akhir;
            }

            return [
                'id' => $quiz->id,
                'pengajaran_id' => $quiz->pengajaran_id,
                'judul' => $quiz->judul,
                'mapel' => $quiz->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                'durasi_menit' => $quiz->durasi_menit,
                'waktu_label' => $endsAt !== null
                    ? 'Tutup '.Date::parse($endsAt)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                    : 'Tersedia kapan saja',
                'percobaan_ke' => $attemptsUsed,
                'maksimal_percobaan' => $quiz->maksimal_percobaan,
                'status' => $status,
                'nilai_akhir' => $showScore ? number_format((float) $completedAttempt->nilai_akhir, 0) : null,
            ];
        })->values();

        $schedule = $classes->flatMap(function (Pengajaran $item) use ($dayOrder): array {
            $mapel = $item->mataPelajaran?->nama_mapel ?? '-';
            $guru = $item->guru?->nama_lengkap ?? '-';

            return $item->jadwalPelajaran->map(function ($slot) use ($item, $mapel, $guru, $dayOrder): array {
                $dayEnum = HariPelajaran::tryFrom((string) $slot->hari);

                return [
                    'id' => $slot->id ?? "{$item->id}-{$slot->hari}-{$slot->jam_mulai}",
                    'pengajaran_id' => $item->id,
                    'hari' => (string) $slot->hari,
                    'hari_label' => $dayEnum?->label() ?? ucfirst((string) $slot->hari),
                    'day_order' => $dayOrder[(string) $slot->hari] ?? 99,
                    'jam_mulai' => substr((string) $slot->jam_mulai, 0, 5),
                    'jam_selesai' => substr((string) $slot->jam_selesai, 0, 5),
                    'ruangan' => $slot->ruangan,
                    'mapel' => $mapel,
                    'guru' => $guru,
                ];
            })->all();
        })->sortBy([
            ['day_order', 'asc'],
            ['jam_mulai', 'asc'],
        ])->values()->map(function (array $item): array {
            unset($item['day_order']);

            return $item;
        });

        $subjects = $classes->map(function (Pengajaran $item) use ($pendingByTeaching): array {
            $schedules = $item->jadwalPelajaran->map(function ($slot): string {
                $dayEnum = HariPelajaran::tryFrom((string) $slot->hari);
                $dayLabel = $dayEnum?->label() ?? ucfirst((string) $slot->hari);

                return "{$dayLabel} ".substr((string) $slot->jam_mulai, 0, 5).'–'.substr((string) $slot->jam_selesai, 0, 5);
            })->all();

            return [
                'id' => $item->id,
                'nama_mapel' => $item->mataPelajaran?->nama_mapel ?? '-',
                'kode_mapel' => $item->mataPelajaran?->kode_mapel ?? '-',
                'kelas_nama' => $item->kelas?->nama_kelas ?? '-',
                'guru_nama' => $item->guru?->nama_lengkap ?? '-',
                'materi_count' => (int) ($item->published_materials_count ?? 0),
                'tugas_count' => (int) ($item->published_tasks_count ?? 0),
                'pending_tugas_count' => $pendingByTeaching[$item->id] ?? 0,
                'kuis_count' => (int) ($item->published_quizzes_count ?? 0),
                'jadwal_ringkas' => $schedules,
            ];
        })->values();

        $attendanceCounts = [
            'total' => $attendanceRecords->count(),
            'hadir' => $attendanceRecords->where('status', StatusAbsensi::Hadir->value)->count(),
            'izin' => $attendanceRecords->where('status', StatusAbsensi::Izin->value)->count(),
            'sakit' => $attendanceRecords->where('status', StatusAbsensi::Sakit->value)->count(),
            'alpa' => $attendanceRecords->where('status', StatusAbsensi::Alpa->value)->count(),
            'terlambat' => $attendanceRecords->where('status', StatusAbsensi::Terlambat->value)->count(),
        ];

        $completedMaterialIds = $siswa === null || $teachingIds === []
            ? []
            : ProgresMateri::query()
                ->where('siswa_id', $siswa->id)
                ->whereHas('materi', fn (Builder $q): Builder => $q->whereIn('pengajaran_id', $teachingIds))
                ->pluck('materi_id')
                ->all();

        $completedByTeaching = [];
        if ($completedMaterialIds !== []) {
            $completedByTeaching = Materi::query()
                ->whereIn('id', $completedMaterialIds)
                ->get(['id', 'pengajaran_id'])
                ->groupBy('pengajaran_id')
                ->map(fn ($items): int => $items->count())
                ->all();
        }

        $totalMaterials = (int) $subjects->sum('materi_count');
        $completedMaterialsCount = count($completedMaterialIds);
        $totalTasksCount = $tasks->count();
        $submittedTasksCount = $tasks->filter(fn (Tugas $t): bool => $t->pengumpulanTugas->isNotEmpty())->count();
        $totalQuizzesCount = $quizzes->count();
        $completedQuizzesCount = $quizzes->filter(fn (Kuis $k): bool => $k->pengerjaanKuis->whereNotNull('waktu_selesai')->isNotEmpty())->count();
        $totalLearningItems = $totalMaterials + $totalTasksCount + $totalQuizzesCount;
        $completedLearningItems = $completedMaterialsCount + $submittedTasksCount + $completedQuizzesCount;
        $overallProgressPercent = $totalLearningItems > 0 ? (int) round(($completedLearningItems / $totalLearningItems) * 100) : 0;

        $gradeTrend = collect();
        foreach ($tasks as $task) {
            $sub = $task->pengumpulanTugas->first();
            if ($sub !== null && $sub->nilai !== null) {
                $gradeTrend->push([
                    'label' => $task->pengajaran?->mataPelajaran?->nama_mapel ?? $task->judul,
                    'judul' => $task->judul,
                    'nilai' => round((float) $sub->nilai, 1),
                    'timestamp' => $sub->waktu_pengumpulan?->timestamp ?? $task->batas_pengumpulan?->timestamp ?? 0,
                ]);
            }
        }
        foreach ($quizzes as $quiz) {
            $attempt = $quiz->pengerjaanKuis->first(fn ($a): bool => $a->waktu_selesai !== null);
            if ($quiz->tampilkan_nilai && $attempt !== null && $attempt->nilai_akhir !== null) {
                $gradeTrend->push([
                    'label' => $quiz->pengajaran?->mataPelajaran?->nama_mapel ?? $quiz->judul,
                    'judul' => $quiz->judul,
                    'nilai' => round((float) $attempt->nilai_akhir, 1),
                    'timestamp' => $attempt->waktu_selesai?->timestamp ?? 0,
                ]);
            }
        }
        $gradeTrend = $gradeTrend->sortBy('timestamp')->values()->take(8)->map(function (array $row): array {
            unset($row['timestamp']);

            return $row;
        })->all();

        $subjectProgress = $subjects->map(function (array $subject) use ($completedByTeaching): array {
            $doneMateri = $completedByTeaching[$subject['id']] ?? 0;
            $totalMateri = $subject['materi_count'];

            return [
                'id' => $subject['id'],
                'nama_mapel' => $subject['nama_mapel'],
                'completed_materi' => $doneMateri,
                'total_materi' => $totalMateri,
                'percent' => $totalMateri > 0 ? (int) round(($doneMateri / $totalMateri) * 100) : 0,
            ];
        })->all();

        $attendanceRate = $attendanceCounts['total'] > 0
            ? (int) round(($attendanceCounts['hadir'] / $attendanceCounts['total']) * 100)
            : null;

        $averageGrade = $grades !== []
            ? round(array_sum($grades) / count($grades), 1)
            : null;

        $recentAttendance = $attendanceRecords->take(6)->map(function (Absensi $record): array {
            $statusEnum = StatusAbsensi::tryFrom((string) $record->status);
            $sesi = $record->sesiAbsensi;

            return [
                'id' => $record->id,
                'pengajaran_id' => $sesi?->pengajaran_id,
                'tanggal_label' => $sesi?->tanggal !== null
                    ? Date::parse($sesi->tanggal)->format('d/m/Y')
                    : '-',
                'pertemuan_ke' => $sesi?->pertemuan_ke,
                'mapel' => $sesi?->pengajaran?->mataPelajaran?->nama_mapel ?? '-',
                'status' => (string) $record->status,
                'status_label' => $statusEnum?->label() ?? ucfirst((string) $record->status),
                'keterangan' => $record->keterangan,
            ];
        })->values();

        $mappedAnnouncements = $announcements->map(fn (Pengumuman $item): array => [
            'id' => $item->id,
            'judul' => $item->judul,
            'isi' => $item->isi,
            'is_disematkan' => (bool) $item->is_disematkan,
            'tanggal_label' => $item->tanggal_publikasi !== null
                ? Date::parse($item->tanggal_publikasi)->setTimezone('Asia/Jakarta')->format('d/m/Y')
                : '-',
            'scope_label' => $item->kelas !== null ? "Kelas {$item->kelas->nama_kelas}" : 'Sekolah',
        ])->values();

        return [
            'profile' => [
                'nama_lengkap' => $siswa?->nama_lengkap ?? $user->nama,
                'nis' => $siswa?->nis ?? $user->username,
                'kelas_nama' => $firstClass?->nama_kelas,
                'tingkat' => $firstClass?->tingkat,
                'jurusan' => $firstClass?->jurusan,
                'wali_kelas' => $firstClass?->waliKelas?->nama_lengkap,
                'semester_label' => $semesterLabel,
                'today_label' => $nowJakarta->locale('id')->translatedFormat('l, d F Y'),
                'today_day' => $todayDay,
            ],
            'summary' => [
                'total_subjects' => $classes->count(),
                'pending_tasks' => $pendingTasksCount,
                'active_quizzes' => $activeQuizzesCount,
                'attendance_rate' => $attendanceRate,
                'attendance_counts' => $attendanceCounts,
                'average_grade' => $averageGrade,
            ],
            'schedule' => $schedule->all(),
            'upcoming_tasks' => $mappedTasks->take(8)->all(),
            'upcoming_quizzes' => $mappedQuizzes->take(6)->all(),
            'subjects' => $subjects->all(),
            'recent_attendance' => $recentAttendance->all(),
            'announcements' => $mappedAnnouncements->all(),
            'grade_trend' => $gradeTrend,
            'learning_progress' => [
                'overall_percent' => $overallProgressPercent,
                'completed_materials' => $completedMaterialsCount,
                'total_materials' => $totalMaterials,
                'submitted_tasks' => $submittedTasksCount,
                'total_tasks' => $totalTasksCount,
                'completed_quizzes' => $completedQuizzesCount,
                'total_quizzes' => $totalQuizzesCount,
                'by_subject' => $subjectProgress,
            ],
        ];
    }

    public function show(Request $request, Pengajaran $pengajaran): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        abort_unless(Pengajaran::query()->forPortal($user)->whereKey($pengajaran->id)->exists(), 404);

        $teacher = $user->role === 'guru';
        $studentId = $teacher ? null : $user->siswa?->id;
        $assignment = $pengajaran->load(['kelas:id,nama_kelas', 'mataPelajaran:id,nama_mapel,kode_mapel', 'guru:id,nama_lengkap']);
        $session = $teacher && $request->filled('session')
            ? $pengajaran->sesiAbsensi()->findOrFail($request->integer('session'))
            : null;

        $completedMateriIds = $studentId === null
            ? []
            : ProgresMateri::query()
                ->where('siswa_id', $studentId)
                ->whereHas('materi', fn (Builder $q): Builder => $q->where('pengajaran_id', $pengajaran->id))
                ->pluck('materi_id')
                ->all();

        $materials = $pengajaran->materi()->where('is_dipublikasikan', true)
            ->where(fn (Builder $q) => $q->whereNull('tanggal_publikasi')->orWhere('tanggal_publikasi', '<=', now()))
            ->orderBy('urutan')
            ->get(['id', 'judul', 'deskripsi', 'tipe', 'path_file', 'tautan_eksternal'])
            ->map(fn ($m): array => [
                ...$m->toArray(),
                'is_completed' => in_array($m->id, $completedMateriIds, true),
            ]);

        $tasks = $pengajaran->tugas()->when(! $teacher, fn (Builder $q) => $q->where('is_dipublikasikan', true))
            ->with(['pengumpulanTugas' => fn (HasMany $q) => $q
                ->select('id', 'tugas_id', 'siswa_id', 'catatan_siswa', 'path_file', 'status', 'nilai', 'umpan_balik', 'waktu_pengumpulan')
                ->when($teacher, fn (Builder $q) => $q->with('siswa:id,nama_lengkap'))
                ->when(! $teacher, fn (Builder $q) => $q->where('siswa_id', $studentId))])
            ->orderBy('batas_pengumpulan')->get(['id', 'judul', 'instruksi', 'path_lampiran', 'batas_pengumpulan', 'nilai_maksimal', 'is_dipublikasikan', 'izinkan_terlambat', 'izinkan_pengumpulan_ulang'])
            ->map(fn (Tugas $task): array => [
                ...$task->toArray(),
                'batas_pengumpulan_label' => Date::parse($task->batas_pengumpulan)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB',
                'can_submit' => $task->izinkan_terlambat || now()->lte($task->batas_pengumpulan),
            ]);

        $quizzes = $pengajaran->kuis()->where('is_dipublikasikan', true)
            ->withCount('soal')
            ->with(['pengerjaanKuis' => fn (HasMany $q) => $q->where('siswa_id', $studentId)
                ->select('id', 'kuis_id', 'percobaan_ke', 'status', 'nilai_akhir', 'waktu_selesai')])
            ->get(['id', 'judul', 'kategori', 'deskripsi', 'durasi_menit', 'waktu_mulai', 'waktu_selesai', 'tampilkan_nilai', 'maksimal_percobaan'])
            ->map(function (Kuis $quiz): array {
                $attempts = $quiz->pengerjaanKuis->map(fn ($attempt): array => [
                    'id' => $attempt->id,
                    'kuis_id' => $attempt->kuis_id,
                    'percobaan_ke' => $attempt->percobaan_ke,
                    'status' => $attempt->status,
                    'nilai_akhir' => $quiz->tampilkan_nilai ? $attempt->nilai_akhir : null,
                ])->all();

                return [
                    'id' => $quiz->id,
                    'judul' => $quiz->judul,
                    'kategori' => $quiz->kategori,
                    'deskripsi' => $quiz->deskripsi,
                    'durasi_menit' => $quiz->durasi_menit,
                    'soal_count' => $quiz->soal_count,
                    'maksimal_percobaan' => $quiz->maksimal_percobaan,
                    'waktu_mulai' => $quiz->waktu_mulai,
                    'waktu_selesai' => $quiz->waktu_selesai,
                    'pengerjaan_kuis' => $attempts,
                ];
            });

        return Inertia::render('portal/classroom', [
            'role' => $user->role,
            'classroom' => $assignment->only(['id', 'kelas', 'mataPelajaran', 'guru']),
            'materials' => $materials,
            'tasks' => $tasks,
            'quizzes' => $quizzes,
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
