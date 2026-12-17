import { Head, router, useForm } from '@inertiajs/react';
import {
    RiDownloadLine,
    RiFileAddLine,
    RiQrCodeLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { PortalEmptyState } from '@/components/portal/empty-state';
import { QrScannerDialog } from '@/components/portal/qr-scanner-dialog';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import {
    index as absensiIndex,
    izin as submitLeave,
} from '@/routes/siswa/absensi';

interface ActiveSession {
    id: number;
    pengajaran_id: number;
    mapel: string;
    guru: string;
    tanggal_label: string;
    pertemuan_ke: number;
    materi_bahasan: string | null;
    kode_qr: string | null;
    already_recorded: boolean;
    recorded_status: string | null;
}

interface AttendanceRecord {
    id: number;
    tanggal_label: string;
    pertemuan_ke: number | null;
    mapel: string;
    materi_bahasan: string | null;
    status: string;
    status_label: string;
    keterangan: string | null;
    lampiran_url: string | null;
}

function statusPill(status: string) {
    switch (status) {
        case 'hadir':
            return 'bg-brand-soft text-brand-hover';
        case 'terlambat':
            return 'bg-accent-soft text-accent-ink';
        case 'izin':
            return 'bg-navy-soft text-navy-ink';
        case 'sakit':
            return 'bg-accent-soft text-accent-ink';
        default:
            return 'bg-danger-soft text-danger';
    }
}

export default function SiswaAbsensi({
    filters,
    subjects,
    activeSessions,
    stats,
    records,
}: {
    filters: { pengajaran_id: number | null; tanggal: string };
    subjects: { id: number; nama_mapel: string }[];
    activeSessions: ActiveSession[];
    stats: {
        rate: number | null;
        total: number;
        hadir: number;
        terlambat: number;
        izin: number;
        sakit: number;
        alpa: number;
    };
    records: AttendanceRecord[];
}) {
    const [scannerOpen, setScannerOpen] = useState(false);
    const [leaveModalOpen, setLeaveModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            sesi_absensi_id: string;
            status: 'izin' | 'sakit';
            keterangan: string;
            lampiran: File | null;
        }>({
            sesi_absensi_id: '',
            status: 'izin',
            keterangan: '',
            lampiran: null,
        });

    const openSessionsForLeave = activeSessions.filter(
        (s) => !s.already_recorded,
    );

    const applyFilters = (next: {
        pengajaran_id?: number | null;
        tanggal?: string;
    }) => {
        const query: Record<string, string | number> = {};
        const p =
            next.pengajaran_id !== undefined
                ? next.pengajaran_id
                : filters.pengajaran_id;
        const t =
            next.tanggal !== undefined ? next.tanggal : filters.tanggal;

        if (p !== null && p > 0) {
            query.pengajaran_id = p;
        }
        if (t !== '') {
            query.tanggal = t;
        }

        router.get(
            absensiIndex.url({ query }),
            {},
            { preserveState: true, replace: true },
        );
    };

    const handleLeaveSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(submitLeave.url(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setLeaveModalOpen(false);
            },
        });
    };

    return (
        <StudentLayout
            title="Absensi"
            activeNav="absensi"
            headerAction={
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            clearErrors();
                            setData(
                                'sesi_absensi_id',
                                openSessionsForLeave[0]
                                    ? String(openSessionsForLeave[0].id)
                                    : '',
                            );
                            setLeaveModalOpen(true);
                        }}
                    >
                        <RiFileAddLine data-icon="inline-start" />
                        <span className="hidden sm:inline">Ajukan Izin/Sakit</span>
                    </Button>
                    <Button
                        type="button"
                        onClick={() => setScannerOpen(true)}
                    >
                        <RiQrCodeLine data-icon="inline-start" />
                        <span>Scan QR</span>
                    </Button>
                </div>
            }
        >
            <Head title="Absensi" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <article className="rounded-2xl border border-brand/35 bg-brand-tint p-4">
                        <p className="text-xs font-semibold text-brand-hover">
                            Persentase Hadir
                        </p>
                        <p className="mt-2 text-2xl font-bold text-ink tabular-nums">
                            {stats.rate !== null ? `${stats.rate}%` : '-'}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-border-subtle bg-card p-4">
                        <p className="text-xs text-ink-muted">Hadir</p>
                        <p className="mt-2 text-2xl font-bold text-brand-hover tabular-nums">
                            {stats.hadir}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-border-subtle bg-card p-4">
                        <p className="text-xs text-ink-muted">Terlambat</p>
                        <p className="mt-2 text-2xl font-bold text-accent-ink tabular-nums">
                            {stats.terlambat}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-border-subtle bg-card p-4">
                        <p className="text-xs text-ink-muted">Izin</p>
                        <p className="mt-2 text-2xl font-bold text-navy-ink tabular-nums">
                            {stats.izin}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-border-subtle bg-card p-4">
                        <p className="text-xs text-ink-muted">Sakit</p>
                        <p className="mt-2 text-2xl font-bold text-accent-ink tabular-nums">
                            {stats.sakit}
                        </p>
                    </article>
                    <article className="rounded-2xl border border-border-subtle bg-card p-4">
                        <p className="text-xs text-ink-muted">Alpa</p>
                        <p className="mt-2 text-2xl font-bold text-danger tabular-nums">
                            {stats.alpa}
                        </p>
                    </article>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <h2 className="text-base font-bold text-ink">
                        Sesi Absensi Sedang Aktif
                    </h2>
                    {activeSessions.length === 0 ? (
                        <PortalEmptyState
                            title="Tidak ada sesi absensi yang sedang dibuka saat ini."
                            description="Sesi absensi yang dibuka oleh guru akan tampil di sini untuk scan QR atau pengajuan izin."
                        />
                    ) : (
                        <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                            {activeSessions.map((session) => (
                                <li
                                    key={session.id}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-shell/60 p-4"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-ink">
                                            {session.mapel} · Pertemuan{' '}
                                            {session.pertemuan_ke}
                                        </p>
                                        <p className="text-xs text-ink-muted">
                                            {session.tanggal_label} ·{' '}
                                            {session.guru}
                                        </p>
                                        {session.materi_bahasan && (
                                            <p className="mt-1 truncate text-xs text-ink-muted">
                                                {session.materi_bahasan}
                                            </p>
                                        )}
                                    </div>
                                    {session.already_recorded ? (
                                        <span
                                            className={cn(
                                                'shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold capitalize',
                                                statusPill(
                                                    session.recorded_status ??
                                                        'hadir',
                                                ),
                                            )}
                                        >
                                            {session.recorded_status}
                                        </span>
                                    ) : (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => setScannerOpen(true)}
                                        >
                                            Scan QR
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <h2 className="text-base font-bold text-ink">
                            Riwayat Kehadiran
                        </h2>
                        <div className="flex flex-wrap items-center gap-2">
                            <Input
                                type="date"
                                value={filters.tanggal}
                                aria-label="Filter tanggal absensi"
                                onChange={(event) =>
                                    applyFilters({
                                        tanggal: event.target.value,
                                    })
                                }
                                className="min-h-11 w-44"
                            />
                            <Select
                                value={
                                    filters.pengajaran_id
                                        ? String(filters.pengajaran_id)
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    applyFilters({
                                        pengajaran_id:
                                            value === 'all'
                                                ? null
                                                : Number(value),
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter mata pelajaran"
                                    className="min-h-11 w-56"
                                >
                                    <SelectValue placeholder="Semua Mata Pelajaran" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Mata Pelajaran
                                        </SelectItem>
                                        {subjects.map((subject) => (
                                            <SelectItem
                                                key={subject.id}
                                                value={String(subject.id)}
                                            >
                                                {subject.nama_mapel}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {records.length === 0 ? (
                        <PortalEmptyState
                            title="Belum ada riwayat absensi untuk filter yang dipilih."
                            description="Catatan kehadiran Anda akan muncul di sini setelah mengikuti sesi kelas."
                        />
                    ) : (
                        <ul className="mt-4 space-y-2.5">
                            {records.map((record) => (
                                <li
                                    key={record.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-shell/60 px-4 py-3 text-sm"
                                >
                                    <div>
                                        <p className="font-semibold text-ink">
                                            {record.mapel}
                                            {record.pertemuan_ke
                                                ? ` · Pertemuan ${record.pertemuan_ke}`
                                                : ''}
                                        </p>
                                        <p className="text-xs text-ink-muted tabular-nums">
                                            {record.tanggal_label}
                                            {record.keterangan
                                                ? ` · ${record.keterangan}`
                                                : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {record.lampiran_url && (
                                            <a
                                                href={record.lampiran_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border-subtle bg-card px-3 text-xs font-semibold text-ink hover:bg-canvas"
                                            >
                                                <RiDownloadLine className="size-3.5" />
                                                Lampiran
                                            </a>
                                        )}
                                        <span
                                            className={cn(
                                                'rounded-md px-2.5 py-1 text-xs font-semibold',
                                                statusPill(record.status),
                                            )}
                                        >
                                            {record.status_label}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <QrScannerDialog
                open={scannerOpen}
                onClose={() => setScannerOpen(false)}
            />

            <Dialog
                open={leaveModalOpen}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setLeaveModalOpen(false);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Ajukan Izin atau Sakit</DialogTitle>
                        <DialogDescription>
                            Pilih sesi absensi aktif, isi keterangan, dan
                            lampirkan surat pendukung bila ada.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        id="leave-request-form"
                        onSubmit={handleLeaveSubmit}
                        className="space-y-4"
                    >
                        <Field
                            data-invalid={Boolean(errors.sesi_absensi_id)}
                        >
                            <FieldLabel htmlFor="leave-session">
                                Sesi Absensi
                            </FieldLabel>
                            <Select
                                value={data.sesi_absensi_id}
                                onValueChange={(value) => {
                                    setData('sesi_absensi_id', value);
                                    clearErrors('sesi_absensi_id');
                                }}
                            >
                                <SelectTrigger id="leave-session">
                                    <SelectValue placeholder="Pilih sesi absensi" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {openSessionsForLeave.map((s) => (
                                            <SelectItem
                                                key={s.id}
                                                value={String(s.id)}
                                            >
                                                {s.mapel} (Pertemuan{' '}
                                                {s.pertemuan_ke} ·{' '}
                                                {s.tanggal_label})
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            {errors.sesi_absensi_id && (
                                <FieldError>
                                    {errors.sesi_absensi_id}
                                </FieldError>
                            )}
                        </Field>

                        <Field data-invalid={Boolean(errors.status)}>
                            <FieldLabel htmlFor="leave-status">
                                Jenis Pengajuan
                            </FieldLabel>
                            <Select
                                value={data.status}
                                onValueChange={(value) =>
                                    setData(
                                        'status',
                                        value as 'izin' | 'sakit',
                                    )
                                }
                            >
                                <SelectTrigger id="leave-status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="izin">
                                            Izin
                                        </SelectItem>
                                        <SelectItem value="sakit">
                                            Sakit
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field data-invalid={Boolean(errors.keterangan)}>
                            <FieldLabel htmlFor="leave-reason">
                                Alasan / Keterangan
                            </FieldLabel>
                            <Textarea
                                id="leave-reason"
                                rows={3}
                                value={data.keterangan}
                                onChange={(event) => {
                                    setData('keterangan', event.target.value);
                                    clearErrors('keterangan');
                                }}
                                placeholder="Tuliskan alasan izin atau sakit..."
                                required
                            />
                            {errors.keterangan && (
                                <FieldError>{errors.keterangan}</FieldError>
                            )}
                        </Field>

                        <Field data-invalid={Boolean(errors.lampiran)}>
                            <FieldLabel htmlFor="leave-file">
                                Lampiran Pendukung (opsional, PDF/JPG/PNG maks 5
                                MB)
                            </FieldLabel>
                            <Input
                                id="leave-file"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(event) => {
                                    setData(
                                        'lampiran',
                                        event.target.files?.[0] ?? null,
                                    );
                                    clearErrors('lampiran');
                                }}
                            />
                            {errors.lampiran && (
                                <FieldError>{errors.lampiran}</FieldError>
                            )}
                        </Field>
                    </form>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setLeaveModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="leave-request-form"
                            disabled={
                                processing || openSessionsForLeave.length === 0
                            }
                        >
                            {processing && <Spinner data-icon="inline-start" />}
                            Kirim Pengajuan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </StudentLayout>
    );
}
