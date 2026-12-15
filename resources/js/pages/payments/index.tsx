import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { markPaid } from '@/actions/App/Http/Controllers/TuitionPaymentController';
import { PlusIcon } from '@/components/lms/icons';
import { QuickEntryModal } from '@/components/lms/quick-entry-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { LmsLayout } from '@/layouts/lms-layout';
import { formatRupiah } from '@/lib/format';
import { index as paymentsIndex } from '@/routes/payments';
import type {
    PaymentPeriod,
    PaymentRow,
    Semester,
    StudentOption,
} from '@/types';

interface PaymentsIndexProps {
    filters: {
        semester: Semester;
        status: string;
        period: PaymentPeriod;
    };
    summary: {
        paid_total: number;
        pending_total: number;
        overdue_total: number;
    };
    payments: PaymentRow[];
    students: StudentOption[];
}

export default function PaymentsIndex({
    filters,
    summary,
    payments,
    students,
}: PaymentsIndexProps) {
    const [isFiltering, setIsFiltering] = useState(false);
    const [payingId, setPayingId] = useState<number | null>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const applyFilter = (next: {
        semester?: Semester;
        status?: string;
        period?: PaymentPeriod;
    }) => {
        const query: Record<string, string> = {
            semester: next.semester ?? filters.semester,
            period: next.period ?? filters.period,
        };
        const status = next.status !== undefined ? next.status : filters.status;
        if (status !== '') {
            query.status = status;
        }

        setIsFiltering(true);
        router.get(
            paymentsIndex.url({ query }),
            {},
            {
                preserveState: true,
                replace: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    };

    const handleMarkPaid = (id: number) => {
        setPayingId(id);
        router.patch(
            markPaid.url(id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setPayingId(null),
            },
        );
    };

    return (
        <LmsLayout
            title="Pembayaran SPP"
            activeNav="payments"
            semester={filters.semester}
            isLoading={isFiltering}
            onSemesterChange={(semester) => applyFilter({ semester })}
            headerAction={
                <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                    <PlusIcon className="size-4" />
                    <span>Catat Pembayaran</span>
                </button>
            }
        >
            <Head title="Pembayaran SPP" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan nominal pembayaran SPP"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                    <div className="rounded-[20px] border border-brand/30 bg-brand-tint p-4">
                        <p className="text-xs font-semibold text-brand-hover">
                            Total Lunas
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                            {formatRupiah(summary.paid_total)}
                        </p>
                    </div>
                    <div className="rounded-[20px] border border-border-subtle bg-card p-4">
                        <p className="text-xs font-semibold text-accent-ink">
                            Menunggu Pembayaran
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                            {formatRupiah(summary.pending_total)}
                        </p>
                    </div>
                    <div className="rounded-[20px] border border-border-subtle bg-card p-4">
                        <p className="text-xs font-semibold text-danger">
                            Terlambat
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                            {formatRupiah(summary.overdue_total)}
                        </p>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-semibold text-ink">
                            Daftar Transaksi SPP
                        </h2>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div>
                                <label
                                    htmlFor="payments-status-filter"
                                    className="sr-only"
                                >
                                    Filter status pembayaran
                                </label>
                                <select
                                    id="payments-status-filter"
                                    value={filters.status}
                                    onChange={(event) =>
                                        applyFilter({
                                            status: event.target.value,
                                        })
                                    }
                                    className="min-h-11 rounded-xl border border-border-control bg-shell px-3 text-xs font-semibold text-ink"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="paid">Lunas</option>
                                    <option value="pending">Menunggu</option>
                                    <option value="overdue">Terlambat</option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="payments-period-filter"
                                    className="sr-only"
                                >
                                    Filter periode pembayaran
                                </label>
                                <select
                                    id="payments-period-filter"
                                    value={filters.period}
                                    onChange={(event) =>
                                        applyFilter({
                                            period: event.target
                                                .value as PaymentPeriod,
                                        })
                                    }
                                    className="min-h-11 rounded-xl border border-border-control bg-shell px-3 text-xs font-semibold text-ink"
                                >
                                    <option value="all">Semua Periode</option>
                                    <option value="this_month">
                                        Bulan Ini
                                    </option>
                                    <option value="last_month">
                                        Bulan Lalu
                                    </option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {payments.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Belum ada transaksi SPP untuk filter yang
                                dipilih.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset filter atau catat pembayaran baru
                                sekarang.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        applyFilter({
                                            status: '',
                                            period: 'all',
                                        })
                                    }
                                    className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-xs font-semibold text-ink hover:bg-canvas"
                                >
                                    Reset Filter
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(true)}
                                    className="min-h-11 rounded-xl bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover"
                                >
                                    Catat Pembayaran
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <ul className="mt-4 flex flex-col divide-y divide-border-subtle md:hidden">
                                {payments.map((payment) => (
                                    <li
                                        key={payment.id}
                                        className="flex flex-col gap-2 py-3"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="text-sm font-semibold text-ink">
                                                    {payment.student_name}
                                                </p>
                                                <p className="text-xs text-ink-muted">
                                                    {payment.class_name} ·{' '}
                                                    {payment.package_name}
                                                </p>
                                            </div>
                                            <p className="text-sm font-bold text-ink tabular-nums">
                                                {formatRupiah(payment.amount)}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <StatusBadge
                                                status={payment.status}
                                                label={payment.status_label}
                                            />
                                            {payment.status !== 'paid' ? (
                                                <button
                                                    type="button"
                                                    disabled={
                                                        payingId === payment.id
                                                    }
                                                    onClick={() =>
                                                        handleMarkPaid(
                                                            payment.id,
                                                        )
                                                    }
                                                    className="min-h-11 rounded-xl border border-brand px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white disabled:opacity-50"
                                                >
                                                    {payingId === payment.id
                                                        ? 'Memproses...'
                                                        : 'Tandai Lunas'}
                                                </button>
                                            ) : (
                                                <span className="text-xs text-ink-muted tabular-nums">
                                                    {payment.date_label}
                                                </span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-5 hidden md:block">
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
                                                Kelas
                                            </th>
                                            <th
                                                scope="col"
                                                className="pr-3 pb-2.5"
                                            >
                                                Jenis Tagihan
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
                                        {payments.map((payment) => (
                                            <tr
                                                key={payment.id}
                                                className="hover:bg-shell/70"
                                            >
                                                <td className="py-3 pr-3 font-semibold text-ink">
                                                    {payment.student_name}
                                                </td>
                                                <td className="py-3 pr-3 text-xs text-ink-muted">
                                                    {payment.class_name}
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
                                                        status={payment.status}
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
                                                            className="min-h-11 rounded-xl border border-brand px-3 text-xs font-semibold text-brand hover:bg-brand hover:text-white disabled:opacity-50"
                                                        >
                                                            {payingId ===
                                                            payment.id
                                                                ? 'Memproses...'
                                                                : 'Tandai Lunas'}
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs font-medium text-ink-muted tabular-nums">
                                                            {payment.date_label}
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

            <QuickEntryModal
                open={modalOpen}
                initialTab="payment"
                semester={filters.semester}
                classes={[]}
                students={students}
                onClose={() => setModalOpen(false)}
            />
        </LmsLayout>
    );
}
