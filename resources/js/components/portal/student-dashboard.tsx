import { Head, Link, usePage } from '@inertiajs/react';
import {
    RiArrowRightLine,
    RiAwardLine,
    RiBarChartLine,
    RiBookOpenLine,
    RiCalendarScheduleLine,
    RiCheckboxCircleLine,
    RiFileList3Line,
    RiLineChartLine,
    RiMegaphoneLine,
    RiPushpinLine,
    RiTimeLine,
} from '@remixicon/react';
import { useMemo, useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { PortalEmptyState } from '@/components/portal/empty-state';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import { index as absensiIndex } from '@/routes/siswa/absensi';
import { index as jadwalIndex } from '@/routes/siswa/jadwal';
import { show as siswaClass } from '@/routes/siswa/kelas';
import { index as kuisIndex } from '@/routes/siswa/kuis';
import { index as mataPelajaranIndex } from '@/routes/siswa/mata-pelajaran';
import { index as nilaiIndex } from '@/routes/siswa/nilai';
import { index as pengumumanIndex } from '@/routes/siswa/pengumuman';
import { index as progresIndex } from '@/routes/siswa/progres';
import { index as tugasIndex } from '@/routes/siswa/tugas';
import type {
    StudentDashboardData,
    StudentQuizItem,
    StudentTaskItem,
} from '@/types';

const DAY_FILTERS = [
    { key: 'hari_ini', label: 'Hari Ini' },
    { key: 'senin', label: 'Senin' },
    { key: 'selasa', label: 'Selasa' },
    { key: 'rabu', label: 'Rabu' },
    { key: 'kamis', label: 'Kamis' },
    { key: 'jumat', label: 'Jumat' },
    { key: 'sabtu', label: 'Sabtu' },
    { key: 'semua', label: 'Semua' },
] as const;

type DayFilterKey = (typeof DAY_FILTERS)[number]['key'];

function taskStatusBadge(status: StudentTaskItem['status']) {
    switch (status) {
        case 'dinilai':
            return {
                label: 'Dinilai',
                className: 'bg-brand-soft text-brand-hover',
            };
        case 'dikumpulkan':
            return {
                label: 'Dikumpulkan',
                className: 'bg-navy-soft text-navy-ink',
            };
        case 'terlambat':
            return {
                label: 'Terlambat',
                className: 'bg-danger-soft text-danger',
            };
        default:
            return {
                label: 'Belum dikerjakan',
                className: 'bg-accent-soft text-accent-ink',
            };
    }
}

function quizStatusBadge(status: StudentQuizItem['status']) {
    switch (status) {
        case 'berlangsung':
            return {
                label: 'Tersedia',
                className: 'bg-brand-soft text-brand-hover',
            };
        case 'akan_datang':
            return {
                label: 'Akan datang',
                className: 'bg-navy-soft text-navy-ink',
            };
        case 'sudah_dikerjakan':
            return {
                label: 'Sudah dikerjakan',
                className: 'bg-canvas text-ink',
            };
        default:
            return {
                label: 'Ditutup',
                className: 'bg-canvas text-ink-muted',
            };
    }
}

function attendanceStatusBadge(status: string) {
    switch (status) {
        case 'hadir':
            return 'bg-brand-soft text-brand-hover';
        case 'izin':
            return 'bg-navy-soft text-navy-ink';
        case 'sakit':
            return 'bg-accent-soft text-accent-ink';
        default:
            return 'bg-danger-soft text-danger';
    }
}

export function StudentDashboard({
    dashboard,
}: {
    dashboard: StudentDashboardData;
}) {
    const unreadAnnouncements =
        usePage().props.studentContext?.unread_announcements ?? 0;
    const {
        profile,
        summary,
        schedule,
        upcoming_tasks: upcomingTasks,
        upcoming_quizzes: upcomingQuizzes,
        subjects,
        recent_attendance: recentAttendance,
        announcements,
        grade_trend: gradeTrend = [],
        learning_progress: learningProgress,
    } = dashboard;

    const [activeWorkTab, setActiveWorkTab] = useState<'tugas' | 'kuis'>(
        'tugas',
    );
    const [selectedDay, setSelectedDay] = useState<DayFilterKey>('hari_ini');
    const [expandedAnnouncementId, setExpandedAnnouncementId] = useState<
        number | null
    >(null);

    const filteredSchedule = useMemo(() => {
        if (selectedDay === 'semua') {
            return schedule;
        }

        const targetDay =
            selectedDay === 'hari_ini' ? profile.today_day : selectedDay;

        return schedule.filter((slot) => slot.hari === targetDay);
    }, [schedule, selectedDay, profile.today_day]);

    return (
        <StudentLayout
            title="Dashboard"
            activeNav="dashboard"
            profile={profile}
        >
            <Head title="Dashboard Siswa" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section
                    id="ringkasan"
                    aria-label="Ringkasan profil dan metrik belajar"
                    className="flex flex-col gap-4"
                >
                    <div className="flex flex-col justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-5 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-ink-muted">
                                {profile.today_label}
                            </p>
                            <h2 className="mt-1 truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">
                                Halo, {profile.nama_lengkap}
                            </h2>
                            <p className="mt-1 text-sm text-ink-muted">
                                NIS{' '}
                                <span className="font-semibold text-ink tabular-nums">
                                    {profile.nis}
                                </span>
                                {profile.kelas_nama ? (
                                    <>
                                        {' · '}Kelas{' '}
                                        <span className="font-semibold text-ink">
                                            {profile.kelas_nama}
                                        </span>
                                    </>
                                ) : (
                                    ' · Belum terdaftar di kelas aktif'
                                )}
                                {profile.wali_kelas && (
                                    <>
                                        {' · '}Wali Kelas{' '}
                                        <span className="font-medium text-ink">
                                            {profile.wali_kelas}
                                        </span>
                                    </>
                                )}
                            </p>
                        </div>

                        {subjects.length > 0 && (
                            <Link
                                href={mataPelajaranIndex.url()}
                                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                            >
                                <span>Lihat Mata Pelajaran</span>
                                <RiArrowRightLine className="size-4" />
                            </Link>
                        )}
                    </div>

                    {unreadAnnouncements > 0 && (
                        <div className="flex flex-col items-start gap-1 rounded-[20px] border border-border-subtle bg-brand-tint px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                                <RiMegaphoneLine
                                    className="size-5 shrink-0 text-brand-hover"
                                    aria-hidden="true"
                                />
                                {unreadAnnouncements} pengumuman belum dibaca
                            </p>
                            <Link
                                href={pengumumanIndex.url({
                                    query: { category: 'belum_dibaca' },
                                })}
                                className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-brand-hover underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-hover"
                            >
                                Lihat pengumuman belum dibaca
                            </Link>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <article className="flex flex-col justify-between rounded-[20px] border border-brand/35 bg-brand-tint p-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-brand-hover">
                                    Tugas Menunggu
                                </span>
                                <RiFileList3Line
                                    className="size-5 text-brand"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-3 text-3xl leading-none font-bold tracking-tight text-ink tabular-nums">
                                {summary.pending_tasks}
                            </p>
                            <p className="mt-3 text-xs font-medium text-brand-hover">
                                {summary.pending_tasks === 0
                                    ? 'Semua tugas sudah dikumpulkan'
                                    : 'Perlu segera dikerjakan'}
                            </p>
                        </article>

                        <article className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-ink-muted">
                                    Mata Pelajaran
                                </span>
                                <RiBookOpenLine
                                    className="size-5 text-brand"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-3 text-3xl leading-none font-bold tracking-tight text-ink tabular-nums">
                                {summary.total_subjects}
                            </p>
                            <p className="mt-3 text-xs text-ink-muted tabular-nums">
                                {summary.active_quizzes > 0
                                    ? `${summary.active_quizzes} kuis aktif tersedia`
                                    : 'Tidak ada kuis aktif saat ini'}
                            </p>
                        </article>

                        <article className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-ink-muted">
                                    Kehadiran
                                </span>
                                <RiCheckboxCircleLine
                                    className="size-5 text-brand"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-3 text-3xl leading-none font-bold tracking-tight text-ink tabular-nums">
                                {summary.attendance_rate !== null
                                    ? `${summary.attendance_rate}%`
                                    : '-'}
                            </p>
                            <p className="mt-3 text-xs text-ink-muted tabular-nums">
                                {summary.attendance_counts.total > 0
                                    ? `${summary.attendance_counts.hadir} hadir dari ${summary.attendance_counts.total} sesi`
                                    : 'Belum ada catatan kehadiran'}
                            </p>
                        </article>

                        <article className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-ink-muted">
                                    Rata-rata Nilai
                                </span>
                                <RiAwardLine
                                    className="size-5 text-brand"
                                    aria-hidden="true"
                                />
                            </div>
                            <p className="mt-3 text-3xl leading-none font-bold tracking-tight text-ink tabular-nums">
                                {summary.average_grade !== null
                                    ? summary.average_grade
                                    : '-'}
                            </p>
                            <p className="mt-3 text-xs text-ink-muted">
                                {summary.average_grade !== null
                                    ? 'Dari tugas & kuis yang dinilai'
                                    : 'Belum ada nilai dipublikasikan'}
                            </p>
                        </article>
                    </div>
                </section>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                    <section
                        aria-label="Grafik perkembangan nilai"
                        className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-7"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                                    <RiLineChartLine
                                        className="size-5 text-brand"
                                        aria-hidden="true"
                                    />
                                    Perkembangan Nilai
                                </h3>
                                <p className="text-xs text-ink-muted">
                                    Tren nilai tugas, kuis, dan ujian terbaru.
                                </p>
                            </div>
                            <Link
                                href={nilaiIndex.url()}
                                className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                            >
                                Detail Nilai
                            </Link>
                        </div>

                        {gradeTrend.length === 0 ? (
                            <PortalEmptyState
                                title="Belum ada nilai yang dipublikasikan."
                                description="Grafik perkembangan nilai akan tampil otomatis setelah tugas atau kuis dinilai."
                            />
                        ) : (
                            <div className="mt-4 h-56 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart
                                        data={gradeTrend}
                                        margin={{
                                            top: 10,
                                            right: 12,
                                            left: -20,
                                            bottom: 0,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--border-subtle)"
                                        />
                                        <XAxis
                                            dataKey="label"
                                            tick={{
                                                fontSize: 11,
                                                fill: 'var(--ink-muted)',
                                            }}
                                        />
                                        <YAxis
                                            domain={[0, 100]}
                                            tick={{
                                                fontSize: 11,
                                                fill: 'var(--ink-muted)',
                                            }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'var(--card)',
                                                borderColor:
                                                    'var(--border-subtle)',
                                                borderRadius: '12px',
                                                color: 'var(--ink)',
                                                fontSize: '12px',
                                            }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="nilai"
                                            name="Nilai"
                                            stroke="var(--brand)"
                                            fill="var(--brand-soft)"
                                            strokeWidth={2}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </section>

                    <section
                        aria-label="Ringkasan progres belajar"
                        className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-5"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                                        <RiBarChartLine
                                            className="size-5 text-brand"
                                            aria-hidden="true"
                                        />
                                        Progres Belajar
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Penyelesaian materi, tugas, dan ujian.
                                    </p>
                                </div>
                                <Link
                                    href={progresIndex.url()}
                                    className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                                >
                                    Selengkapnya
                                </Link>
                            </div>

                            {learningProgress && (
                                <div className="mt-4 space-y-3">
                                    <div className="rounded-xl bg-shell p-3.5">
                                        <div className="flex items-center justify-between text-xs font-semibold">
                                            <span className="text-ink">
                                                Total Penyelesaian
                                            </span>
                                            <span className="text-brand-hover tabular-nums">
                                                {
                                                    learningProgress.overall_percent
                                                }
                                                %
                                            </span>
                                        </div>
                                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-canvas">
                                            <div
                                                className="h-full rounded-full bg-brand transition-all"
                                                style={{
                                                    width: `${learningProgress.overall_percent}%`,
                                                }}
                                            />
                                        </div>
                                        <p className="mt-2 text-[11px] text-ink-muted tabular-nums">
                                            {
                                                learningProgress.completed_materials
                                            }
                                            /{learningProgress.total_materials}{' '}
                                            materi ·{' '}
                                            {learningProgress.submitted_tasks}/
                                            {learningProgress.total_tasks} tugas
                                            ·{' '}
                                            {learningProgress.completed_quizzes}
                                            /{learningProgress.total_quizzes}{' '}
                                            kuis/ujian
                                        </p>
                                    </div>

                                    {learningProgress.by_subject
                                        .slice(0, 3)
                                        .map((item) => (
                                            <div
                                                key={item.id}
                                                className="space-y-1 text-xs"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="truncate font-medium text-ink">
                                                        {item.nama_mapel}
                                                    </span>
                                                    <span className="shrink-0 text-ink-muted tabular-nums">
                                                        {item.percent}%
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                                                    <div
                                                        className="h-full rounded-full bg-brand/80"
                                                        style={{
                                                            width: `${item.percent}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                    <div className="flex flex-col gap-4 lg:col-span-7 lg:gap-5">
                        <section
                            id="tugas-kuis"
                            aria-label="Tugas dan kuis siswa"
                            className="rounded-[20px] border border-border-subtle bg-card p-5"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-base font-bold text-ink">
                                        Tugas &amp; Kuis
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Pantau tenggat pengumpulan dan nilai
                                        terbaru.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div
                                        role="tablist"
                                        aria-label="Filter tugas atau kuis"
                                        className="inline-flex rounded-xl bg-shell p-1"
                                    >
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={
                                                activeWorkTab === 'tugas'
                                            }
                                            onClick={() =>
                                                setActiveWorkTab('tugas')
                                            }
                                            className={cn(
                                                'min-h-11 rounded-lg px-3.5 text-xs font-semibold transition-colors',
                                                activeWorkTab === 'tugas'
                                                    ? 'bg-card text-ink shadow-xs'
                                                    : 'text-ink-muted hover:text-ink',
                                            )}
                                        >
                                            Tugas ({upcomingTasks.length})
                                        </button>
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={
                                                activeWorkTab === 'kuis'
                                            }
                                            onClick={() =>
                                                setActiveWorkTab('kuis')
                                            }
                                            className={cn(
                                                'min-h-11 rounded-lg px-3.5 text-xs font-semibold transition-colors',
                                                activeWorkTab === 'kuis'
                                                    ? 'bg-card text-ink shadow-xs'
                                                    : 'text-ink-muted hover:text-ink',
                                            )}
                                        >
                                            Kuis ({upcomingQuizzes.length})
                                        </button>
                                    </div>
                                    <Link
                                        href={
                                            activeWorkTab === 'tugas'
                                                ? tugasIndex.url()
                                                : kuisIndex.url()
                                        }
                                        className="inline-flex min-h-11 items-center px-2 text-xs font-semibold text-brand-hover underline"
                                    >
                                        Semua
                                    </Link>
                                </div>
                            </div>

                            {activeWorkTab === 'tugas' ? (
                                upcomingTasks.length === 0 ? (
                                    <PortalEmptyState
                                        title="Belum ada tugas pada kelas Anda."
                                        description="Tugas baru dari guru akan muncul di sini."
                                    />
                                ) : (
                                    <ul className="mt-4 flex flex-col gap-3">
                                        {upcomingTasks.map((task) => {
                                            const badge = taskStatusBadge(
                                                task.status,
                                            );

                                            return (
                                                <li
                                                    key={task.id}
                                                    className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-shell/60 p-3.5 sm:flex-row sm:items-center"
                                                >
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                                                                {task.mapel}
                                                            </span>
                                                            <span
                                                                className={cn(
                                                                    'rounded-md px-2 py-0.5 text-[11px] font-semibold',
                                                                    badge.className,
                                                                )}
                                                            >
                                                                {badge.label}
                                                            </span>
                                                        </div>
                                                        <p className="mt-1.5 truncate text-sm font-semibold text-ink">
                                                            {task.judul}
                                                        </p>
                                                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted tabular-nums">
                                                            <RiTimeLine
                                                                className="size-3.5 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                            <span>
                                                                Batas:{' '}
                                                                {
                                                                    task.batas_pengumpulan_label
                                                                }
                                                            </span>
                                                            {task.nilai !==
                                                                null && (
                                                                <span className="font-semibold text-brand-hover">
                                                                    · Nilai{' '}
                                                                    {task.nilai}/
                                                                    {
                                                                        task.nilai_maksimal
                                                                    }
                                                                </span>
                                                            )}
                                                        </p>
                                                    </div>

                                                    <Link
                                                        href={siswaClass.url(
                                                            task.pengajaran_id,
                                                        )}
                                                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand-hover transition-colors hover:bg-brand hover:text-white"
                                                    >
                                                        {task.is_submitted
                                                            ? 'Lihat Detail'
                                                            : 'Kerjakan'}
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )
                            ) : upcomingQuizzes.length === 0 ? (
                                <PortalEmptyState
                                    title="Belum ada kuis atau ujian pada kelas Anda."
                                    description="Kuis dan ujian yang dipublikasikan guru akan muncul di sini."
                                />
                            ) : (
                                <ul className="mt-4 flex flex-col gap-3">
                                    {upcomingQuizzes.map((quiz) => {
                                        const badge = quizStatusBadge(
                                            quiz.status,
                                        );

                                        return (
                                            <li
                                                key={quiz.id}
                                                className="flex flex-col justify-between gap-3 rounded-xl border border-border-subtle bg-shell/60 p-3.5 sm:flex-row sm:items-center"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
                                                            {quiz.mapel}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'rounded-md px-2 py-0.5 text-[11px] font-semibold',
                                                                badge.className,
                                                            )}
                                                        >
                                                            {badge.label}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1.5 truncate text-sm font-semibold text-ink">
                                                        {quiz.judul}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                                                        {quiz.durasi_menit}{' '}
                                                        menit · Percobaan{' '}
                                                        {quiz.percobaan_ke}/
                                                        {quiz.maksimal_percobaan}{' '}
                                                        · {quiz.waktu_label}
                                                        {quiz.nilai_akhir !==
                                                            null && (
                                                            <span className="font-semibold text-brand-hover">
                                                                {' '}
                                                                · Nilai{' '}
                                                                {
                                                                    quiz.nilai_akhir
                                                                }
                                                            </span>
                                                        )}
                                                    </p>
                                                </div>

                                                <Link
                                                    href={siswaClass.url(
                                                        quiz.pengajaran_id,
                                                    )}
                                                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand-hover transition-colors hover:bg-brand hover:text-white"
                                                >
                                                    Buka Kelas
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>

                        <section
                            id="mata-pelajaran"
                            aria-label="Daftar mata pelajaran siswa"
                            className="rounded-[20px] border border-border-subtle bg-card p-5"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-base font-bold text-ink">
                                        Mata Pelajaran Saya
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Pilih mata pelajaran untuk mengakses
                                        materi, tugas, dan kuis.
                                    </p>
                                </div>
                            </div>

                            {subjects.length === 0 ? (
                                <PortalEmptyState
                                    title="Belum ada mata pelajaran aktif."
                                    description="Anda belum terdaftar pada kelas dan pengajaran di semester aktif."
                                />
                            ) : (
                                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {subjects.map((subject) => (
                                        <article
                                            key={subject.id}
                                            className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-shell/60 p-4"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="rounded-md bg-card px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                                                        {subject.kode_mapel}
                                                    </span>
                                                    {subject.pending_tugas_count >
                                                        0 && (
                                                        <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink tabular-nums">
                                                            {
                                                                subject.pending_tugas_count
                                                            }{' '}
                                                            tugas belum
                                                        </span>
                                                    )}
                                                </div>

                                                <h4 className="mt-2 text-base font-bold text-ink">
                                                    {subject.nama_mapel}
                                                </h4>
                                                <p className="mt-0.5 text-xs text-ink-muted">
                                                    {subject.guru_nama} ·{' '}
                                                    {subject.kelas_nama}
                                                </p>

                                                <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-muted tabular-nums">
                                                    <span>
                                                        {subject.materi_count}{' '}
                                                        materi
                                                    </span>
                                                    <span>·</span>
                                                    <span>
                                                        {subject.tugas_count}{' '}
                                                        tugas
                                                    </span>
                                                    <span>·</span>
                                                    <span>
                                                        {subject.kuis_count}{' '}
                                                        kuis
                                                    </span>
                                                </div>
                                            </div>

                                            <Link
                                                href={siswaClass.url(
                                                    subject.id,
                                                )}
                                                className="inline-flex min-h-11 items-center justify-between rounded-xl border border-border-subtle bg-card px-3.5 text-xs font-semibold text-brand-hover transition-colors hover:border-brand hover:bg-brand-tint"
                                            >
                                                <span>Masuk Ruang Kelas</span>
                                                <RiArrowRightLine className="size-4" />
                                            </Link>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>

                    <div className="flex flex-col gap-4 lg:col-span-5 lg:gap-5">
                        <section
                            id="jadwal"
                            aria-label="Jadwal pelajaran siswa"
                            className="rounded-[20px] border border-border-subtle bg-card p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-base font-bold text-ink">
                                        Jadwal Pelajaran
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Jadwal kelas pada semester aktif.
                                    </p>
                                </div>
                                <Link
                                    href={jadwalIndex.url()}
                                    className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                                >
                                    Mingguan
                                </Link>
                            </div>

                            <div
                                role="tablist"
                                aria-label="Pilih hari jadwal"
                                className="mt-3 flex flex-wrap gap-1.5"
                            >
                                {DAY_FILTERS.map((day) => (
                                    <button
                                        key={day.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={selectedDay === day.key}
                                        onClick={() => setSelectedDay(day.key)}
                                        className={cn(
                                            'min-h-11 rounded-xl px-3 text-xs font-semibold transition-colors',
                                            selectedDay === day.key
                                                ? 'bg-brand text-white'
                                                : 'bg-shell text-ink-muted hover:bg-canvas hover:text-ink',
                                        )}
                                    >
                                        {day.label}
                                    </button>
                                ))}
                            </div>

                            {filteredSchedule.length === 0 ? (
                                <PortalEmptyState
                                    title="Tidak ada jadwal pelajaran untuk hari yang dipilih."
                                    description="Pilih hari lain atau tampilkan seluruh jadwal minggu ini."
                                    action={
                                        selectedDay !== 'semua' &&
                                        schedule.length > 0 ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedDay('semua')
                                                }
                                                className="mt-4 min-h-11 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                                            >
                                                Lihat Semua Jadwal
                                            </button>
                                        ) : undefined
                                    }
                                />
                            ) : (
                                <ul className="mt-4 flex flex-col gap-2.5">
                                    {filteredSchedule.map((slot) => (
                                        <li key={slot.id}>
                                            <Link
                                                href={siswaClass.url(
                                                    slot.pengajaran_id,
                                                )}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-shell/60 px-3.5 py-2.5 transition-colors hover:border-brand hover:bg-brand-tint/40"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-ink">
                                                        {slot.mapel}
                                                    </p>
                                                    <p className="truncate text-xs text-ink-muted">
                                                        {slot.guru}
                                                        {slot.ruangan
                                                            ? ` · ${slot.ruangan}`
                                                            : ''}
                                                    </p>
                                                </div>
                                                <div className="shrink-0 text-right">
                                                    <p className="text-xs font-semibold text-brand-hover tabular-nums">
                                                        {slot.jam_mulai}–
                                                        {slot.jam_selesai}
                                                    </p>
                                                    <p className="text-[11px] text-ink-muted">
                                                        {slot.hari_label}
                                                    </p>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section
                            id="kehadiran"
                            aria-label="Rekap kehadiran siswa"
                            className="rounded-[20px] border border-border-subtle bg-card p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-base font-bold text-ink">
                                        Rekap Kehadiran
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Ringkasan absensi semester aktif.
                                    </p>
                                </div>
                                <Link
                                    href={absensiIndex.url()}
                                    className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                                >
                                    Detail Absensi
                                </Link>
                            </div>

                            {summary.attendance_rate !== null && (
                                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-canvas">
                                    <div
                                        className="h-full rounded-full bg-brand transition-all"
                                        style={{
                                            width: `${summary.attendance_rate}%`,
                                        }}
                                    />
                                </div>
                            )}

                            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                                <div className="rounded-xl bg-brand-tint px-2 py-2.5">
                                    <p className="text-lg font-bold text-brand-hover tabular-nums">
                                        {summary.attendance_counts.hadir}
                                    </p>
                                    <p className="text-[11px] font-medium text-brand-hover">
                                        Hadir
                                    </p>
                                </div>
                                <div className="rounded-xl bg-navy-soft/60 px-2 py-2.5">
                                    <p className="text-lg font-bold text-navy-ink tabular-nums">
                                        {summary.attendance_counts.izin}
                                    </p>
                                    <p className="text-[11px] font-medium text-navy-ink">
                                        Izin
                                    </p>
                                </div>
                                <div className="rounded-xl bg-accent-soft/70 px-2 py-2.5">
                                    <p className="text-lg font-bold text-accent-ink tabular-nums">
                                        {summary.attendance_counts.sakit}
                                    </p>
                                    <p className="text-[11px] font-medium text-accent-ink">
                                        Sakit
                                    </p>
                                </div>
                                <div className="rounded-xl bg-danger-soft/70 px-2 py-2.5">
                                    <p className="text-lg font-bold text-danger tabular-nums">
                                        {summary.attendance_counts.alpa}
                                    </p>
                                    <p className="text-[11px] font-medium text-danger">
                                        Alpa
                                    </p>
                                </div>
                            </div>

                            {recentAttendance.length === 0 ? (
                                <PortalEmptyState
                                    title="Belum ada riwayat absensi yang tercatat."
                                    description="Catatan kehadiran dari sesi absensi akan muncul di sini."
                                />
                            ) : (
                                <ul className="mt-4 flex flex-col gap-2">
                                    {recentAttendance.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex items-center justify-between gap-3 rounded-xl bg-shell/60 px-3 py-2 text-xs"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-ink">
                                                    {item.mapel}
                                                </p>
                                                <p className="text-ink-muted tabular-nums">
                                                    {item.tanggal_label}
                                                    {item.pertemuan_ke
                                                        ? ` · Pertemuan ${item.pertemuan_ke}`
                                                        : ''}
                                                </p>
                                            </div>
                                            <span
                                                className={cn(
                                                    'shrink-0 rounded-md px-2 py-0.5 font-semibold',
                                                    attendanceStatusBadge(
                                                        item.status,
                                                    ),
                                                )}
                                            >
                                                {item.status_label}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section
                            id="pengumuman"
                            aria-label="Pengumuman untuk siswa"
                            className="rounded-[20px] border border-border-subtle bg-card p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-base font-bold text-ink">
                                        Pengumuman
                                    </h3>
                                    <p className="text-xs text-ink-muted">
                                        Informasi resmi sekolah dan wali/guru.
                                    </p>
                                </div>
                                <Link
                                    href={pengumumanIndex.url()}
                                    className="inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                                >
                                    Semua
                                </Link>
                            </div>

                            {announcements.length === 0 ? (
                                <PortalEmptyState
                                    title="Belum ada pengumuman terbaru."
                                    description="Informasi resmi dari sekolah maupun guru akan tampil di sini."
                                />
                            ) : (
                                <ul className="mt-4 flex flex-col gap-3">
                                    {announcements.map((item) => {
                                        const isExpanded =
                                            expandedAnnouncementId === item.id;
                                        const isLong = item.isi.length > 160;

                                        return (
                                            <li
                                                key={item.id}
                                                className="rounded-xl border border-border-subtle bg-shell/60 p-3.5"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                    <div className="flex items-center gap-1.5">
                                                        {item.is_disematkan && (
                                                            <span className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-2 py-0.5 font-semibold text-brand-hover">
                                                                <RiPushpinLine
                                                                    className="size-3"
                                                                    aria-hidden="true"
                                                                />
                                                                Disematkan
                                                            </span>
                                                        )}
                                                        <span className="rounded-md bg-card px-2 py-0.5 font-semibold text-ink-muted">
                                                            {item.scope_label}
                                                        </span>
                                                    </div>
                                                    <span className="text-ink-muted tabular-nums">
                                                        {item.tanggal_label}
                                                    </span>
                                                </div>

                                                <h4 className="mt-2 text-sm font-semibold text-ink">
                                                    {item.judul}
                                                </h4>
                                                <p
                                                    className={cn(
                                                        'mt-1 text-xs leading-relaxed whitespace-pre-wrap text-ink-muted',
                                                        !isExpanded &&
                                                            isLong &&
                                                            'line-clamp-3',
                                                    )}
                                                >
                                                    {item.isi}
                                                </p>

                                                {isLong && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setExpandedAnnouncementId(
                                                                isExpanded
                                                                    ? null
                                                                    : item.id,
                                                            )
                                                        }
                                                        className="mt-1 inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                                                    >
                                                        {isExpanded
                                                            ? 'Tutup'
                                                            : 'Baca selengkapnya'}
                                                    </button>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
