import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AttendanceLineChart } from '@/components/lms/attendance-line-chart';
import { EnrollmentBarChart } from '@/components/lms/enrollment-bar-chart';
import {
    AssignmentIcon,
    ClassesIcon,
    CloseIcon,
    PlusIcon,
    StudentsIcon,
    TuitionIcon,
} from '@/components/lms/icons';
import { QuickEntryModal } from '@/components/lms/quick-entry-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { StudentDetailModal } from '@/components/lms/student-detail-modal';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { LmsLayout } from '@/layouts/lms-layout';
import { formatDelta, formatNumber, formatRupiah } from '@/lib/format';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/admin';
import { index as studentsIndex } from '@/routes/admin/siswa';
import type {
    AttendanceChartData,
    AttendanceDays,
    ClassOption,
    DashboardFilters,
    DashboardKpis,
    EnrollmentPoint,
    EnrollmentRange,
    PaymentPeriod,
    PaymentRow,
    Semester,
    StudentOption,
    StudentRow,
} from '@/types';

interface DashboardPageProps {
    filters: DashboardFilters;
    kpis: DashboardKpis;
    enrollmentChart: EnrollmentPoint[];
    attendanceChart: AttendanceChartData;
    latestRegistrations: StudentRow[];
    latestPayments: PaymentRow[];
    quickEntryOptions: {
        classes: ClassOption[];
        students: StudentOption[];
    };
}

function DeltaPill({ value }: { value: number | null }) {
    const formatted = formatDelta(value);
    if (formatted === null || value === null) {
        return (
            <span className="text-xs font-medium text-ink-muted">
                Data pembanding belum cukup
            </span>
        );
    }

    const isPositive = value >= 0;

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums',
                isPositive
                    ? 'bg-brand-soft text-brand-hover'
                    : 'bg-danger-soft text-danger',
            )}
        >
            {isPositive ? 'Naik ' : 'Turun '}
            {formatted.replace(/^[+-]/, '')}
        </span>
    );
}

export default function Dashboard({
    filters,
    kpis,
    enrollmentChart,
    attendanceChart,
    latestRegistrations,
    latestPayments,
    quickEntryOptions,
}: DashboardPageProps) {
    const { url } = usePage();
    const semesterInUrl = new URLSearchParams(url.split('?')[1]).get(
        'semester',
    );
    const requestedSemester =
        semesterInUrl === filters.semester ? filters.semester : undefined;
    const [isFiltering, setIsFiltering] = useState(false);
    const [quickModalOpen, setQuickModalOpen] = useState(false);
    const [quickModalTab, setQuickModalTab] = useState<'student' | 'payment'>(
        'student',
    );
    const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(
        null,
    );
    const [payingId, setPayingId] = useState<number | null>(null);
    const [showSourceNotice, setShowSourceNotice] = useState(true);

    const applyFilters = (
        partial: Partial<DashboardFilters>,
        onlyProps?: string[],
    ) => {
        const query = {
            ...filters,
            ...partial,
            semester: partial.semester ?? requestedSemester,
        };

        setIsFiltering(true);
        router.get(
            dashboard.url({ query }),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: onlyProps,
                onFinish: () => setIsFiltering(false),
            },
        );
    };

    const openQuickEntry = (tab: 'student' | 'payment') => {
        setQuickModalTab(tab);
        setQuickModalOpen(true);
    };

    const handleMarkPaid = (paymentId: number) => {
        setPayingId(paymentId);
        router.patch(
            dashboard.url(),
            {},
            {
                preserveScroll: true,
                onFinish: () => setPayingId(null),
            },
        );
    };

    return (
        <LmsLayout
            title="Ringkasan"
            activeNav="dashboard"
            semester={filters.semester}
            onSemesterChange={(semester: Semester) =>
                applyFilters({ semester })
            }
            isLoading={isFiltering}
            headerAction={
                <button
                    type="button"
                    onClick={() => openQuickEntry('student')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover active:scale-[0.99]"
                >
                    <PlusIcon className="size-4" />
                    <span>Catat Data</span>
                </button>
            }
        >
            <Head title="Ringkasan" />

            <div className="flex flex-col gap-4 lg:gap-5">
                {showSourceNotice && (
                    <div className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-card px-4 py-2.5 text-xs text-ink-muted">
                        <p>
                            Data pada tampilan ini dibaca langsung dari basis
                            data lokal LMS Sekolah (termasuk data contoh awal
                            yang dapat Anda ubah atau tambah).
                        </p>
                        <button
                            type="button"
                            onClick={() => setShowSourceNotice(false)}
                            aria-label="Sembunyikan keterangan sumber data"
                            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas hover:text-ink"
                        >
                            <CloseIcon className="size-4" />
                        </button>
                    </div>
                )}

                <section
                    aria-label="Ringkasan metrik utama sekolah"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <article className="flex flex-col justify-between rounded-[20px] border border-brand/35 bg-brand-tint p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-brand-hover">
                                Siswa Aktif
                            </span>
                            <StudentsIcon className="size-5 text-brand" />
                        </div>

                        <div className="mt-3">
                            <p className="text-3xl leading-none font-bold tracking-tight text-ink tabular-nums">
                                {formatNumber(kpis.active_students.value)}
                            </p>
                            {kpis.active_students.pending_count > 0 && (
                                <p className="mt-1.5 text-xs font-medium text-brand-hover">
                                    {formatNumber(
                                        kpis.active_students.pending_count,
                                    )}{' '}
                                    siswa menunggu verifikasi
                                </p>
                            )}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand/15 pt-3">
                            <span className="text-xs font-medium text-ink-muted">
                                {kpis.active_students.comparison_label}
                            </span>
                            <DeltaPill
                                value={kpis.active_students.delta_percent}
                            />
                        </div>
                    </article>

                    <article className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-ink-muted">
                                Kelas Aktif
                            </span>
                            <ClassesIcon className="size-5 text-brand" />
                        </div>

                        <p className="mt-3 text-2xl leading-none font-bold tracking-tight text-ink tabular-nums">
                            {formatNumber(kpis.active_classes.value)}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                            <span className="text-xs font-medium text-ink-muted capitalize">
                                {kpis.active_classes.comparison_label}
                            </span>
                            <span className="rounded-md bg-canvas px-2 py-0.5 text-xs font-semibold text-ink tabular-nums">
                                {formatNumber(
                                    kpis.active_classes.subject_total,
                                )}{' '}
                                mapel
                            </span>
                        </div>
                    </article>

                    <article className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-ink-muted">
                                Tugas Terkumpul
                            </span>
                            <AssignmentIcon className="size-5 text-brand" />
                        </div>

                        <p className="mt-3 text-2xl leading-none font-bold tracking-tight text-ink tabular-nums">
                            {formatNumber(kpis.submissions.value)}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                            <span className="text-xs font-medium text-ink-muted">
                                {kpis.submissions.comparison_label}
                            </span>
                            <DeltaPill value={kpis.submissions.delta_percent} />
                        </div>
                    </article>

                    <article className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-ink-muted">
                                SPP Lunas
                            </span>
                            <TuitionIcon className="size-5 text-brand" />
                        </div>

                        <p className="mt-3 text-2xl leading-tight font-bold tracking-tight text-ink tabular-nums">
                            {formatRupiah(kpis.paid_tuition.value)}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                            <span className="text-xs font-medium text-ink-muted">
                                {formatNumber(kpis.paid_tuition.paid_count)}{' '}
                                transaksi lunas
                            </span>
                            <DeltaPill
                                value={kpis.paid_tuition.delta_percent}
                            />
                        </div>
                    </article>
                </section>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <div className="xl:col-span-5">
                        <EnrollmentBarChart
                            data={enrollmentChart}
                            range={filters.enrollment_range}
                            isLoading={isFiltering}
                            onRangeChange={(
                                enrollment_range: EnrollmentRange,
                            ) =>
                                applyFilters({ enrollment_range }, [
                                    'enrollmentChart',
                                    'filters',
                                ])
                            }
                            onAddStudentClick={() => openQuickEntry('student')}
                        />
                    </div>

                    <div className="xl:col-span-7">
                        <AttendanceLineChart
                            data={attendanceChart}
                            days={filters.attendance_days}
                            isLoading={isFiltering}
                            onDaysChange={(attendance_days: AttendanceDays) =>
                                applyFilters({ attendance_days }, [
                                    'attendanceChart',
                                    'filters',
                                ])
                            }
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <section
                        aria-labelledby="latest-registrations-title"
                        className="flex flex-col rounded-[20px] border border-border-subtle bg-card p-5 xl:col-span-5"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2
                                id="latest-registrations-title"
                                className="text-base font-semibold tracking-tight text-ink"
                            >
                                Pendaftaran Siswa Terbaru
                            </h2>
                            <Link
                                href={studentsIndex.url()}
                                className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-brand hover:underline"
                            >
                                Lihat semua siswa
                            </Link>
                        </div>

                        {latestRegistrations.length === 0 ? (
                            <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-8 text-center">
                                <p className="text-sm font-semibold text-ink">
                                    Belum ada pendaftaran siswa pada semester
                                    ini.
                                </p>
                                <p className="mt-1 text-xs text-ink-muted">
                                    Tambahkan siswa pertama agar daftar
                                    pendaftaran muncul di sini.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => openQuickEntry('student')}
                                    className="mt-4 min-h-11 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover"
                                >
                                    Tambah Siswa Baru
                                </button>
                            </div>
                        ) : (
                            <>
                                <ul className="mt-4 flex flex-col divide-y divide-border-subtle sm:hidden">
                                    {latestRegistrations.map((student) => (
                                        <li
                                            key={student.id}
                                            className="flex items-center justify-between gap-3 py-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-ink">
                                                    {student.name}
                                                </p>
                                                <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                                                    {student.class_name} ·{' '}
                                                    {student.enrolled_label}
                                                </p>
                                                <div className="mt-1.5">
                                                    <StatusBadge
                                                        status={student.status}
                                                        label={
                                                            student.status_label
                                                        }
                                                    />
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedStudent(student)
                                                }
                                                className="min-h-11 shrink-0 rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand-hover hover:bg-brand hover:text-white"
                                            >
                                                Detail
                                            </button>
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-4 hidden sm:block">
                                    <table className="w-full border-collapse text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border-subtle text-xs font-semibold text-ink-muted">
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Nama Siswa
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Tgl Daftar
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pb-2.5 text-right"
                                                >
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-subtle">
                                            {latestRegistrations.map(
                                                (student) => (
                                                    <tr
                                                        key={student.id}
                                                        className="hover:bg-shell/70"
                                                    >
                                                        <td className="py-3 pr-3">
                                                            <p className="font-semibold text-ink">
                                                                {student.name}
                                                            </p>
                                                            <p className="text-xs text-ink-muted">
                                                                {
                                                                    student.class_name
                                                                }
                                                            </p>
                                                        </td>
                                                        <td className="py-3 pr-3">
                                                            <StatusBadge
                                                                status={
                                                                    student.status
                                                                }
                                                                label={
                                                                    student.status_label
                                                                }
                                                            />
                                                        </td>
                                                        <td className="py-3 pr-3 text-xs font-medium text-ink-muted tabular-nums">
                                                            {
                                                                student.enrolled_label
                                                            }
                                                        </td>
                                                        <td className="py-3 text-right">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setSelectedStudent(
                                                                        student,
                                                                    )
                                                                }
                                                                className="min-h-11 rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand-hover transition-colors hover:bg-brand hover:text-white"
                                                            >
                                                                Detail
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </section>

                    <section
                        aria-labelledby="latest-payments-title"
                        className="flex flex-col rounded-[20px] border border-border-subtle bg-card p-5 xl:col-span-7"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2
                                    id="latest-payments-title"
                                    className="text-base font-semibold tracking-tight text-ink"
                                >
                                    Pembayaran SPP Terbaru
                                </h2>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Select
                                    value={filters.payment_period}
                                    onValueChange={(value) =>
                                        applyFilters(
                                            {
                                                payment_period:
                                                    value as PaymentPeriod,
                                            },
                                            ['latestPayments', 'filters'],
                                        )
                                    }
                                >
                                    <SelectTrigger
                                        aria-label="Filter periode pembayaran SPP"
                                        className="min-h-11 shrink-0 cursor-pointer"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent
                                        align="end"
                                        className="motion-reduce:animate-none"
                                    >
                                        <SelectGroup>
                                            <SelectItem
                                                value="this_month"
                                                className="min-h-11 cursor-pointer"
                                            >
                                                Bulan Ini
                                            </SelectItem>
                                            <SelectItem
                                                value="last_month"
                                                className="min-h-11 cursor-pointer"
                                            >
                                                Bulan Lalu
                                            </SelectItem>
                                            <SelectItem
                                                value="all"
                                                className="min-h-11 cursor-pointer"
                                            >
                                                Semua Periode
                                            </SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>

                                <Link
                                    href={dashboard.url({
                                        query: { semester: requestedSemester },
                                    })}
                                    className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-brand hover:underline"
                                >
                                    Semua SPP
                                </Link>
                            </div>
                        </div>

                        {latestPayments.length === 0 ? (
                            <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-8 text-center">
                                <p className="text-sm font-semibold text-ink">
                                    Tidak ada catatan pembayaran SPP pada
                                    periode terpilih.
                                </p>
                                <p className="mt-1 text-xs text-ink-muted">
                                    Ubah filter ke Semua Periode atau catat
                                    pembayaran baru.
                                </p>
                                <div className="mt-4 flex flex-wrap justify-center gap-2">
                                    {filters.payment_period !== 'all' && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                applyFilters(
                                                    { payment_period: 'all' },
                                                    [
                                                        'latestPayments',
                                                        'filters',
                                                    ],
                                                )
                                            }
                                            className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-xs font-semibold text-ink hover:bg-canvas"
                                        >
                                            Tampilkan Semua
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() =>
                                            openQuickEntry('payment')
                                        }
                                        className="min-h-11 rounded-xl bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover"
                                    >
                                        Catat Pembayaran
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <ul className="mt-4 flex flex-col divide-y divide-border-subtle sm:hidden">
                                    {latestPayments.map((payment) => (
                                        <li
                                            key={payment.id}
                                            className="flex flex-col gap-2 py-3"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-ink">
                                                        {payment.student_name}
                                                    </p>
                                                    <p className="text-xs text-ink-muted">
                                                        {payment.package_name} ·{' '}
                                                        {payment.date_label}
                                                    </p>
                                                </div>
                                                <p className="shrink-0 text-sm font-bold text-ink tabular-nums">
                                                    {formatRupiah(
                                                        payment.amount,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <StatusBadge
                                                    status={payment.status}
                                                    label={payment.status_label}
                                                />
                                                {payment.status !== 'paid' && (
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            payingId ===
                                                            payment.id
                                                        }
                                                        onClick={() =>
                                                            handleMarkPaid(
                                                                payment.id,
                                                            )
                                                        }
                                                        className="min-h-11 rounded-xl border border-brand px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white disabled:opacity-50"
                                                    >
                                                        {payingId === payment.id
                                                            ? 'Menyimpan...'
                                                            : 'Tandai Lunas'}
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-4 hidden sm:block">
                                    <table className="w-full border-collapse text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-border-subtle text-xs font-semibold text-ink-muted">
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Siswa
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Tagihan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Nominal
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pr-3 pb-2.5"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="pb-2.5 text-right"
                                                >
                                                    Tanggal / Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-subtle">
                                            {latestPayments.map((payment) => (
                                                <tr
                                                    key={payment.id}
                                                    className="hover:bg-shell/70"
                                                >
                                                    <td className="py-3 pr-3">
                                                        <p className="font-semibold text-ink">
                                                            {
                                                                payment.student_name
                                                            }
                                                        </p>
                                                        <p className="text-xs text-ink-muted">
                                                            {payment.class_name}
                                                        </p>
                                                    </td>
                                                    <td className="py-3 pr-3 text-xs font-medium text-ink">
                                                        {payment.package_name}
                                                    </td>
                                                    <td className="py-3 pr-3 text-xs font-bold text-ink tabular-nums">
                                                        {formatRupiah(
                                                            payment.amount,
                                                        )}
                                                    </td>
                                                    <td className="py-3 pr-3">
                                                        <StatusBadge
                                                            status={
                                                                payment.status
                                                            }
                                                            label={
                                                                payment.status_label
                                                            }
                                                        />
                                                    </td>
                                                    <td className="py-3 text-right">
                                                        {payment.status !==
                                                        'paid' ? (
                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    payingId ===
                                                                    payment.id
                                                                }
                                                                onClick={() =>
                                                                    handleMarkPaid(
                                                                        payment.id,
                                                                    )
                                                                }
                                                                className="min-h-11 rounded-xl border border-brand px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-white disabled:opacity-50"
                                                            >
                                                                {payingId ===
                                                                payment.id
                                                                    ? 'Memproses...'
                                                                    : 'Tandai Lunas'}
                                                            </button>
                                                        ) : (
                                                            <span className="text-xs font-medium text-ink-muted tabular-nums">
                                                                {
                                                                    payment.date_label
                                                                }
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </section>
                </div>
            </div>

            <QuickEntryModal
                open={quickModalOpen}
                initialTab={quickModalTab}
                semester={filters.semester}
                classes={quickEntryOptions.classes}
                students={quickEntryOptions.students}
                onClose={() => setQuickModalOpen(false)}
            />

            <StudentDetailModal
                student={selectedStudent}
                onClose={() => setSelectedStudent(null)}
            />
        </LmsLayout>
    );
}
