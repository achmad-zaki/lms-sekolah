<?php

namespace App\Http\Controllers\Admin;

use App\Enums\GradeLevel;
use App\Enums\JenisSemester;
use App\Enums\SiswaStatus;
use App\Enums\StatusAbsensi;
use App\Http\Controllers\Controller;
use App\Models\Absensi;
use App\Models\Kelas;
use App\Models\KelasSiswa;
use App\Models\Pengajaran;
use App\Models\PengumpulanTugas;
use App\Models\Semester;
use App\Models\Siswa;
use App\Models\TahunAjaran;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $activeSemester = Semester::query()
            ->where('is_aktif', true)
            ->orderByDesc('tanggal_mulai')
            ->orderByDesc('id')
            ->first();
        $academicYearId = $activeSemester->tahun_ajaran_id ?? TahunAjaran::query()
            ->orderByDesc('is_aktif')
            ->orderByDesc('tanggal_mulai')
            ->orderByDesc('id')
            ->value('id');
        $semester = JenisSemester::tryFrom($request->string('semester')->toString())
            ?? JenisSemester::tryFrom($activeSemester->jenis ?? '')
            ?? JenisSemester::Genap;
        $selectedSemester = Semester::query()
            ->where('tahun_ajaran_id', $academicYearId)
            ->where('jenis', $semester->value)
            ->first();

        $enrollmentRange = $request->string('enrollment_range')->toString();
        if (! in_array($enrollmentRange, ['6m', '12m'], true)) {
            $enrollmentRange = '6m';
        }

        $attendanceDays = $request->integer('attendance_days', 15);
        if (! in_array($attendanceDays, [7, 15, 30], true)) {
            $attendanceDays = 15;
        }

        $paymentPeriod = $request->string('payment_period')->toString();
        if (! in_array($paymentPeriod, ['this_month', 'last_month', 'all'], true)) {
            $paymentPeriod = 'this_month';
        }

        $today = CarbonImmutable::today();
        $semesterId = $selectedSemester?->id;
        $classes = Kelas::query()->where('semester_id', $semesterId);
        $activeClasses = (clone $classes)->where('is_aktif', true);
        $tomorrow = $today->addDay();
        $registeredEnrollments = KelasSiswa::query()
            ->whereIn('kelas_id', (clone $classes)->select('id'))
            ->where('tanggal_masuk', '<', $tomorrow->toDateString());

        $activeStudentsCount = KelasSiswa::query()
            ->whereIn('kelas_id', (clone $activeClasses)->select('id'))
            ->where('tanggal_masuk', '<', $tomorrow->toDateString())
            ->where('status', 'aktif')
            ->whereHas('siswa', fn (Builder $query): Builder => $query->where('status', SiswaStatus::Aktif->value))
            ->distinct()->count('siswa_id');

        $subjectCount = Pengajaran::query()
            ->whereIn('kelas_id', (clone $activeClasses)->select('id'))
            ->where('is_aktif', true)
            ->whereHas('mataPelajaran', fn (Builder $query): Builder => $query->where('is_aktif', true))
            ->distinct()->count('mata_pelajaran_id');

        $recentStart = $today->subDays(29);
        $previousStart = $today->subDays(59);
        $recentEnrollments = (clone $registeredEnrollments)->where('tanggal_masuk', '>=', $recentStart->toDateString())->count();
        $previousEnrollments = (clone $registeredEnrollments)
            ->where('tanggal_masuk', '>=', $previousStart->toDateString())
            ->where('tanggal_masuk', '<', $recentStart->toDateString())
            ->count();

        $submissions = PengumpulanTugas::query()
            ->whereHas('tugas.pengajaran.kelas', fn (Builder $query): Builder => $query->where('semester_id', $semesterId));
        $recentSubmissions = (clone $submissions)
            ->where('waktu_pengumpulan', '>=', $recentStart)
            ->where('waktu_pengumpulan', '<', $tomorrow)
            ->count();
        $previousSubmissions = $submissions
            ->where('waktu_pengumpulan', '>=', $previousStart)
            ->where('waktu_pengumpulan', '<', $recentStart)
            ->count();

        return Inertia::render('dashboard', [
            'filters' => [
                'semester' => $semester->value,
                'enrollment_range' => $enrollmentRange,
                'attendance_days' => $attendanceDays,
                'payment_period' => $paymentPeriod,
            ],
            'kpis' => [
                'active_students' => [
                    'value' => $activeStudentsCount,
                    'pending_count' => 0,
                    'delta_percent' => $this->percentageDelta($recentEnrollments, $previousEnrollments),
                    'comparison_label' => '30 hari terakhir',
                ],
                'active_classes' => [
                    'value' => $activeClasses->count(),
                    'subject_total' => $subjectCount,
                    'comparison_label' => "Semester {$semester->label()}",
                ],
                'submissions' => [
                    'value' => $recentSubmissions,
                    'delta_percent' => $this->percentageDelta($recentSubmissions, $previousSubmissions),
                    'comparison_label' => '30 hari terakhir',
                ],
                'paid_tuition' => [
                    'value' => 0,
                    'paid_count' => 0,
                    'delta_percent' => null,
                    'comparison_label' => 'Bulan berjalan',
                ],
            ],
            'enrollmentChart' => fn (): array => $this->buildEnrollmentChart($registeredEnrollments, $enrollmentRange === '12m' ? 12 : 6, $today),
            'attendanceChart' => fn (): array => $this->buildAttendanceChart($semesterId, $attendanceDays, $today),
            'latestRegistrations' => fn (): array => $this->latestRegistrations($registeredEnrollments),
            'latestPayments' => [],
            'quickEntryOptions' => fn (): array => [
                'classes' => (clone $activeClasses)
                    ->aktifDiSemesterAktif()
                    ->orderBy('tingkat')
                    ->orderBy('nama_kelas')
                    ->get(['id', 'nama_kelas', 'tingkat'])
                    ->map(fn (Kelas $class): array => [
                        'id' => $class->id,
                        'name' => $class->nama_kelas,
                        'grade_level' => $class->tingkat,
                    ])->all(),
                'students' => Siswa::query()
                    ->whereIn('id', (clone $registeredEnrollments)->select('siswa_id'))
                    ->orderBy('nama_lengkap')
                    ->orderBy('id')
                    ->limit(60)
                    ->get(['id', 'nis', 'nama_lengkap'])
                    ->map(fn (Siswa $student): array => [
                        'id' => $student->id,
                        'student_number' => $student->nis,
                        'name' => $student->nama_lengkap,
                    ])->all(),
            ],
        ]);
    }

    /**
     * @param  Builder<KelasSiswa>  $enrollments
     * @return list<array{id: int, student_number: string, name: string, gender: string, email: string|null, class_name: string, homeroom_teacher: string, status: string, status_label: string, enrolled_at: string, enrolled_label: string}>
     */
    private function latestRegistrations(Builder $enrollments): array
    {
        $registrations = (clone $enrollments)
            ->with(['siswa.user', 'kelas.waliKelas'])
            ->latest('tanggal_masuk')
            ->latest('id')
            ->limit(6)
            ->get()
            ->map(function (KelasSiswa $enrollment): array {
                $student = $enrollment->siswa;
                $status = SiswaStatus::from($student->status);
                $enrolledAt = CarbonImmutable::parse($enrollment->tanggal_masuk);

                return [
                    'id' => $student->id,
                    'student_number' => $student->nis,
                    'name' => $student->nama_lengkap,
                    'gender' => $student->jenis_kelamin,
                    'email' => $student->user?->email,
                    'class_name' => $enrollment->kelas->nama_kelas,
                    'homeroom_teacher' => $enrollment->kelas->waliKelas->nama_lengkap ?? '-',
                    'status' => $status->value,
                    'status_label' => $status->label(),
                    'enrolled_at' => $enrolledAt->toDateString(),
                    'enrolled_label' => $enrolledAt->format('d/m/Y'),
                ];
            })->all();

        return array_values($registrations);
    }

    /**
     * @param  Builder<KelasSiswa>  $enrollments
     * @return list<array{key: string, label: string, full_label: string, count: int, delta_percent: float|null}>
     */
    private function buildEnrollmentChart(Builder $enrollments, int $months, CarbonImmutable $today): array
    {
        $currentMonth = $today->startOfMonth();
        $dailyCounts = (clone $enrollments)
            ->where('tanggal_masuk', '>=', $currentMonth->subMonths($months)->toDateString())
            ->toBase()
            ->selectRaw('tanggal_masuk, COUNT(*) AS total')
            ->groupBy('tanggal_masuk')
            ->pluck('total', 'tanggal_masuk');

        $countsByMonth = [];
        foreach ($dailyCounts as $date => $count) {
            $key = substr($date, 0, 7);
            $countsByMonth[$key] = ($countsByMonth[$key] ?? 0) + (int) $count;
        }

        $points = [];
        for ($offset = $months - 1; $offset >= 0; $offset--) {
            $month = $currentMonth->subMonths($offset);
            $month->locale('id');
            $key = $month->format('Y-m');
            $count = $countsByMonth[$key] ?? 0;
            $points[] = [
                'key' => $key,
                'label' => $month->translatedFormat('M'),
                'full_label' => $month->translatedFormat('M Y'),
                'count' => $count,
                'delta_percent' => $this->percentageDelta($count, $countsByMonth[$month->subMonth()->format('Y-m')] ?? 0),
            ];
        }

        return $points;
    }

    /**
     * @return array{days: list<array{date: string, label: string, full_label: string}>, series: list<array{key: string, label: string, values: list<float|null>}>}
     */
    private function buildAttendanceChart(?int $semesterId, int $daysCount, CarbonImmutable $today): array
    {
        $start = $today->subDays($daysCount - 1);
        $attendance = Absensi::query()
            ->join('sesi_absensi', 'sesi_absensi.id', '=', 'absensi.sesi_absensi_id')
            ->join('pengajaran', 'pengajaran.id', '=', 'sesi_absensi.pengajaran_id')
            ->join('kelas', 'kelas.id', '=', 'pengajaran.kelas_id')
            ->where('kelas.semester_id', $semesterId)
            ->where('sesi_absensi.tanggal', '>=', $start->toDateString())
            ->where('sesi_absensi.tanggal', '<', $today->addDay()->toDateString())
            ->toBase()
            ->selectRaw('kelas.tingkat, DATE(sesi_absensi.tanggal) AS tanggal, COUNT(*) AS total, COUNT(CASE WHEN absensi.status = ? THEN 1 END) AS hadir', [StatusAbsensi::Hadir->value])
            ->groupBy('kelas.tingkat')
            ->groupByRaw('DATE(sesi_absensi.tanggal)')
            ->get();

        $rates = [];
        foreach ($attendance as $record) {
            $rates[$record->tingkat][$record->tanggal] = round($record->hadir / $record->total * 100, 2);
        }

        $days = [];
        for ($offset = 0; $offset < $daysCount; $offset++) {
            $day = $start->addDays($offset);
            $day->locale('id');
            $days[] = [
                'date' => $day->toDateString(),
                'label' => $day->format('j'),
                'full_label' => $day->translatedFormat('j M Y'),
            ];
        }

        return [
            'days' => $days,
            'series' => array_map(fn (GradeLevel $grade): array => [
                'key' => $grade->value,
                'label' => $grade->label(),
                'values' => array_map(fn (array $day): ?float => $rates[$grade->value][$day['date']] ?? null, $days),
            ], GradeLevel::cases()),
        ];
    }

    private function percentageDelta(int $current, int $previous): ?float
    {
        if ($previous === 0) {
            return null;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }
}
