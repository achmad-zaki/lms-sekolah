import { Head, Link, useForm } from '@inertiajs/react';
import {
    RiArrowLeftLine,
    RiCheckDoubleLine,
    RiSaveLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { simpanKehadiran } from '@/actions/App/Http/Controllers/Admin/AbsensiController';
import { StatusBadge } from '@/components/lms/status-badge';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { LmsLayout } from '@/layouts/lms-layout';
import { formatTanggalIndonesia } from '@/lib/date';
import { index as absensiIndex } from '@/routes/admin/absensi';
import type {
    AttendanceStatusOption,
    AttendanceStatusValue,
    AttendanceStudentRow,
} from '@/types';

interface SessionInfo {
    id: number;
    pengajaran_id: number;
    kelas_nama: string;
    mapel_nama: string;
    guru_nama: string;
    tanggal: string;
    pertemuan_ke: number;
    materi_bahasan: string | null;
    waktu_buka: string | null;
    waktu_tutup: string | null;
    is_terbuka: boolean;
    status_label: string;
}

interface AttendanceShowProps {
    session: SessionInfo;
    students: AttendanceStudentRow[];
    statusOptions: AttendanceStatusOption[];
}

interface AttendanceRecordInput {
    siswa_id: number;
    status: AttendanceStatusValue;
    keterangan: string;
}

interface AttendanceSheetFormData {
    records: AttendanceRecordInput[];
}

export default function AttendanceShow({
    session,
    students,
    statusOptions,
}: AttendanceShowProps) {
    const { data, setData, put, processing, errors, clearErrors } =
        useForm<AttendanceSheetFormData>({
            records: students.map((student) => ({
                siswa_id: student.siswa_id,
                status: student.status,
                keterangan: student.keterangan,
            })),
        });

    const summaryCounts = data.records.reduce(
        (acc, item) => {
            acc[item.status] += 1;
            return acc;
        },
        { hadir: 0, izin: 0, sakit: 0, alpa: 0 },
    );

    const handleMarkAllPresent = () => {
        clearErrors();
        setData(
            'records',
            data.records.map((record) => ({
                ...record,
                status: 'hadir',
            })),
        );
    };

    const handleStatusChange = (
        index: number,
        status: AttendanceStatusValue,
    ) => {
        const next = [...data.records];
        next[index] = {
            ...next[index],
            status,
        };
        setData('records', next);
    };

    const handleNoteChange = (index: number, keterangan: string) => {
        const next = [...data.records];
        next[index] = {
            ...next[index],
            keterangan,
        };
        setData('records', next);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(simpanKehadiran.url(session.id), {
            preserveScroll: true,
        });
    };

    return (
        <LmsLayout
            title={`Kehadiran Pertemuan ke-${session.pertemuan_ke}`}
            activeNav="absensi"
            semester="genap"
            breadcrumbs={[
                { label: 'Pembelajaran' },
                { label: 'Absensi', href: absensiIndex.url() },
                { label: `Pertemuan ke-${session.pertemuan_ke}` },
            ]}
        >
            <Head title={`Kehadiran Pertemuan ke-${session.pertemuan_ke}`} />

            <div className="flex flex-col gap-4">
                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-lg font-bold text-ink">
                                    Pertemuan ke-{session.pertemuan_ke} ·{' '}
                                    {session.kelas_nama}
                                </h1>
                                <StatusBadge
                                    status={
                                        session.is_terbuka
                                            ? 'aktif'
                                            : 'nonaktif'
                                    }
                                    label={session.status_label}
                                />
                            </div>
                            <p className="mt-1 text-sm text-ink-muted">
                                {session.mapel_nama} · {session.guru_nama} ·{' '}
                                {formatTanggalIndonesia(session.tanggal)}
                            </p>
                            {session.materi_bahasan && (
                                <p className="mt-2 text-sm text-ink">
                                    Materi: {session.materi_bahasan}
                                </p>
                            )}
                        </div>

                        <Button asChild variant="outline" size="sm">
                            <Link href={absensiIndex.url()}>
                                <RiArrowLeftLine className="mr-1.5 size-4" />
                                Kembali ke Daftar Sesi
                            </Link>
                        </Button>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div className="rounded-lg bg-brand-soft/60 p-3">
                            <p className="text-xs font-medium text-brand-hover">
                                Hadir
                            </p>
                            <p className="mt-1 text-xl font-bold text-ink">
                                {summaryCounts.hadir}
                            </p>
                        </div>
                        <div className="rounded-lg bg-accent-soft/60 p-3">
                            <p className="text-xs font-medium text-accent-ink">
                                Izin
                            </p>
                            <p className="mt-1 text-xl font-bold text-ink">
                                {summaryCounts.izin}
                            </p>
                        </div>
                        <div className="rounded-lg bg-muted p-3">
                            <p className="text-xs font-medium text-ink-muted">
                                Sakit
                            </p>
                            <p className="mt-1 text-xl font-bold text-ink">
                                {summaryCounts.sakit}
                            </p>
                        </div>
                        <div className="rounded-lg bg-danger-soft/60 p-3">
                            <p className="text-xs font-medium text-danger">
                                Alpa
                            </p>
                            <p className="mt-1 text-xl font-bold text-ink">
                                {summaryCounts.alpa}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <form noValidate onSubmit={handleSubmit}>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-ink">
                                    Daftar Kehadiran Siswa ({students.length})
                                </h2>
                                <p className="text-xs text-ink-muted">
                                    Catat atau perbarui status kehadiran seluruh
                                    siswa aktif di kelas ini.
                                </p>
                            </div>

                            {students.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleMarkAllPresent}
                                        disabled={processing}
                                    >
                                        <RiCheckDoubleLine className="mr-1.5 size-4" />
                                        Tandai Semua Hadir
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        {processing ? (
                                            <Spinner className="mr-2 size-4" />
                                        ) : (
                                            <RiSaveLine className="mr-1.5 size-4" />
                                        )}
                                        Simpan Kehadiran
                                    </Button>
                                </div>
                            )}
                        </div>

                        {errors.records && (
                            <FieldError className="mt-3">
                                {errors.records}
                            </FieldError>
                        )}

                        <div className="mt-4 w-full overflow-x-auto">
                            <Table className="min-w-[720px]">
                                <TableHeader>
                                    <TableRow className="border-border-hairline hover:bg-transparent">
                                        <TableHead className="w-12">
                                            No
                                        </TableHead>
                                        <TableHead>NIS</TableHead>
                                        <TableHead>Nama Siswa</TableHead>
                                        <TableHead className="w-44">
                                            Status Kehadiran
                                        </TableHead>
                                        <TableHead>Keterangan</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-32 text-center text-sm text-ink-muted"
                                            >
                                                Belum ada siswa aktif yang
                                                terdaftar pada kelas ini.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        students.map((student, index) => {
                                            const record = data.records[index];

                                            return (
                                                <TableRow
                                                    key={student.siswa_id}
                                                    className="border-border-hairline/70"
                                                >
                                                    <TableCell className="text-ink-muted">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs text-ink-muted">
                                                        {student.nis}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium text-ink">
                                                            {
                                                                student.nama_lengkap
                                                            }
                                                        </div>
                                                        {student.waktu_catat && (
                                                            <div className="text-[11px] text-ink-muted">
                                                                Dicatat:{' '}
                                                                {
                                                                    student.waktu_catat
                                                                }
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Select
                                                            value={
                                                                record?.status ??
                                                                'hadir'
                                                            }
                                                            onValueChange={(
                                                                value,
                                                            ) =>
                                                                handleStatusChange(
                                                                    index,
                                                                    value as AttendanceStatusValue,
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger className="w-full">
                                                                <SelectValue />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectGroup>
                                                                    {statusOptions.map(
                                                                        (
                                                                            option,
                                                                        ) => (
                                                                            <SelectItem
                                                                                key={
                                                                                    option.value
                                                                                }
                                                                                value={
                                                                                    option.value
                                                                                }
                                                                            >
                                                                                {
                                                                                    option.label
                                                                                }
                                                                            </SelectItem>
                                                                        ),
                                                                    )}
                                                                </SelectGroup>
                                                            </SelectContent>
                                                        </Select>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Input
                                                            type="text"
                                                            placeholder="Catatan opsional..."
                                                            value={
                                                                record?.keterangan ??
                                                                ''
                                                            }
                                                            onChange={(event) =>
                                                                handleNoteChange(
                                                                    index,
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </form>
                </section>
            </div>
        </LmsLayout>
    );
}
