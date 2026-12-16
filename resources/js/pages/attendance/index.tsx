import { Head, Link, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCalendarCheckLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiEditLine,
    RiLockLine,
    RiSearchLine,
    RiUserFollowLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroyAbsensi } from '@/actions/App/Http/Controllers/Admin/AbsensiController';
import { AttendanceSessionDetailModal } from '@/components/lms/attendance-session-detail-modal';
import { CreateAttendanceSessionModal } from '@/components/lms/create-attendance-session-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
import { formatNumber } from '@/lib/format';
import {
    index as absensiIndex,
    show as absensiShow,
} from '@/routes/admin/absensi';
import type { AttendanceSessionRow, ScheduleAssignmentOption } from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface AttendanceIndexProps {
    filters: {
        search: string;
        pengajaran_id: number | null;
        status: string;
    };
    summary: {
        total: number;
        open: number;
        closed: number;
    };
    pagination: PaginationMeta;
    sessions: AttendanceSessionRow[];
    assignments: ScheduleAssignmentOption[];
}

function buildPaginationPages(
    currentPage: number,
    lastPage: number,
): (number | 'ellipsis')[] {
    if (lastPage <= 7) {
        return Array.from({ length: lastPage }, (_, index) => index + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(lastPage - 1, currentPage + 1);

    if (start > 2) {
        pages.push('ellipsis');
    }

    for (let page = start; page <= end; page += 1) {
        pages.push(page);
    }

    if (end < lastPage - 1) {
        pages.push('ellipsis');
    }

    pages.push(lastPage);

    return pages;
}

export default function AttendanceIndex({
    filters,
    summary,
    pagination,
    sessions,
    assignments,
}: AttendanceIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingSession, setEditingSession] =
        useState<AttendanceSessionRow | null>(null);
    const [detailSession, setDetailSession] =
        useState<AttendanceSessionRow | null>(null);
    const [deletingSession, setDeletingSession] =
        useState<AttendanceSessionRow | null>(null);

    const buildFilterQuery = (overrides?: {
        search?: string;
        pengajaran_id?: number | null;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const search =
            overrides && 'search' in overrides
                ? (overrides.search ?? '')
                : searchText;
        const pengajaranId =
            overrides && 'pengajaran_id' in overrides
                ? overrides.pengajaran_id
                : filters.pengajaran_id;
        const status =
            overrides && 'status' in overrides
                ? (overrides.status ?? '')
                : filters.status;
        const page = overrides?.page ?? 1;
        const perPage = overrides?.per_page ?? pagination.per_page;

        return {
            ...(search.trim() !== '' ? { search: search.trim() } : {}),
            ...(pengajaranId ? { pengajaran_id: pengajaranId } : {}),
            ...(status !== '' ? { status } : {}),
            ...(perPage !== 10 ? { per_page: perPage } : {}),
            ...(page > 1 ? { page } : {}),
        };
    };

    const navigateWithFilters = (next?: {
        search?: string;
        pengajaran_id?: number | null;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            absensiIndex.url({ query }),
            {},
            {
                preserveState: true,
                replace: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    };

    const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        navigateWithFilters({ search: searchText });
    };

    const handleResetFilters = () => {
        setSearchText('');
        navigateWithFilters({
            search: '',
            pengajaran_id: null,
            status: '',
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingSession) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyAbsensi.url(deletingSession.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingSession(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.pengajaran_id !== null ||
        filters.status !== '' ||
        pagination.per_page !== 10 ||
        searchText !== '';

    const pages = buildPaginationPages(
        pagination.current_page,
        pagination.last_page,
    );

    return (
        <LmsLayout
            title="Absensi"
            activeNav="absensi"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Absensi" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan sesi absensi"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Sesi Absensi
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiCalendarCheckLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Sesi Terbuka
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.open)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover"
                        >
                            <RiCheckboxCircleLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Sesi Ditutup
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.closed)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiLockLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Sesi Absensi
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola sesi pertemuan dan pencatatan kehadiran
                                siswa per kelas.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                onClick={() => {
                                    setEditingSession(null);
                                    setCreateModalOpen(true);
                                }}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Sesi
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-4">
                            <label
                                htmlFor="attendance-search"
                                className="sr-only"
                            >
                                Cari materi bahasan, mapel, kelas, atau guru
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="attendance-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari materi, mapel, kelas, guru..."
                                />
                                {searchText !== '' && (
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            size="icon-xs"
                                            type="button"
                                            aria-label="Hapus pencarian"
                                            onClick={() => setSearchText('')}
                                        >
                                            <RiCloseLine />
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                )}
                            </InputGroup>
                        </div>

                        <div className="md:col-span-3">
                            <Select
                                value={
                                    filters.pengajaran_id
                                        ? String(filters.pengajaran_id)
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        pengajaran_id:
                                            value === 'all'
                                                ? null
                                                : Number(value),
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter penugasan"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Penugasan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Penugasan
                                        </SelectItem>
                                        {assignments.map((item) => (
                                            <SelectItem
                                                key={item.id}
                                                value={String(item.id)}
                                            >
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter status sesi"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="terbuka">
                                            Terbuka
                                        </SelectItem>
                                        <SelectItem value="ditutup">
                                            Ditutup
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-2 md:col-span-3">
                            <Button type="submit" className="flex-1">
                                Terapkan
                            </Button>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleResetFilters}
                                >
                                    Reset Filter
                                </Button>
                            )}
                        </div>
                    </form>

                    {sessions.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada sesi absensi yang cocok dengan filter
                                saat ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset filter atau tambahkan sesi absensi baru.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="lg"
                                        onClick={handleResetFilters}
                                    >
                                        Reset Filter
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    size="lg"
                                    onClick={() => {
                                        setEditingSession(null);
                                        setCreateModalOpen(true);
                                    }}
                                >
                                    Tambah Sesi
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mt-5 w-full overflow-x-auto">
                                <Table className="min-w-[820px]">
                                    <TableHeader>
                                        <TableRow className="border-border-hairline hover:bg-transparent">
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Pertemuan & Tanggal
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kelas & Mapel
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Materi Bahasan
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Rekap Kehadiran
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Status
                                            </TableHead>
                                            <TableHead className="text-right text-xs font-semibold text-muted-foreground">
                                                Aksi
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {sessions.map((session) => (
                                            <TableRow
                                                key={session.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        Pertemuan ke-
                                                        {session.pertemuan_ke}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground tabular-nums">
                                                        {formatTanggalIndonesia(
                                                            session.tanggal,
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-xs font-semibold text-foreground">
                                                        {session.kelas_nama} ·{' '}
                                                        {session.mapel_nama}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {session.guru_nama}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="max-w-xs text-xs text-foreground">
                                                    <p className="truncate">
                                                        {session.materi_bahasan ||
                                                            '-'}
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
                                                        <span className="rounded bg-brand-soft px-2 py-0.5 font-medium text-brand-hover">
                                                            H:{' '}
                                                            {
                                                                session.hadir_count
                                                            }
                                                        </span>
                                                        <span className="rounded bg-accent-soft px-2 py-0.5 font-medium text-accent-ink">
                                                            I:{' '}
                                                            {session.izin_count}
                                                        </span>
                                                        <span className="rounded bg-shell px-2 py-0.5 font-medium text-ink-muted">
                                                            S:{' '}
                                                            {
                                                                session.sakit_count
                                                            }
                                                        </span>
                                                        <span className="rounded bg-danger-soft px-2 py-0.5 font-medium text-danger">
                                                            A:{' '}
                                                            {session.alpa_count}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={
                                                            session.is_terbuka
                                                                ? 'aktif'
                                                                : 'nonaktif'
                                                        }
                                                        label={
                                                            session.status_label
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <Button
                                                            asChild
                                                            variant="outline"
                                                            size="sm"
                                                        >
                                                            <Link
                                                                href={absensiShow.url(
                                                                    session.id,
                                                                )}
                                                            >
                                                                <RiUserFollowLine data-icon="inline-start" />
                                                                Kehadiran
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() =>
                                                                setDetailSession(
                                                                    session,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit Pertemuan ke-${session.pertemuan_ke}`}
                                                            onClick={() => {
                                                                setEditingSession(
                                                                    session,
                                                                );
                                                                setCreateModalOpen(
                                                                    true,
                                                                );
                                                            }}
                                                        >
                                                            <RiEditLine />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="icon-sm"
                                                            aria-label={`Hapus Pertemuan ke-${session.pertemuan_ke}`}
                                                            onClick={() =>
                                                                setDeletingSession(
                                                                    session,
                                                                )
                                                            }
                                                        >
                                                            <RiDeleteBinLine />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="border-border-hairline mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-wrap items-center gap-3">
                                    <p className="text-xs text-ink-muted tabular-nums">
                                        Menampilkan{' '}
                                        <span className="font-semibold text-ink">
                                            {pagination.from}-{pagination.to}
                                        </span>{' '}
                                        dari{' '}
                                        <span className="font-semibold text-ink">
                                            {formatNumber(pagination.total)}
                                        </span>{' '}
                                        sesi
                                    </p>

                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-ink-muted">
                                            Tampilkan
                                        </span>
                                        <Select
                                            value={String(pagination.per_page)}
                                            onValueChange={(value) =>
                                                navigateWithFilters({
                                                    per_page: Number(value),
                                                    page: 1,
                                                })
                                            }
                                        >
                                            <SelectTrigger
                                                aria-label="Jumlah data per halaman"
                                                size="sm"
                                                className="w-20"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="10">
                                                        10
                                                    </SelectItem>
                                                    <SelectItem value="25">
                                                        25
                                                    </SelectItem>
                                                    <SelectItem value="50">
                                                        50
                                                    </SelectItem>
                                                    <SelectItem value="100">
                                                        100
                                                    </SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {pagination.last_page > 1 && (
                                    <Pagination className="mx-0 w-auto justify-start sm:justify-end">
                                        <PaginationContent>
                                            <PaginationItem>
                                                <PaginationPrevious
                                                    href="#"
                                                    aria-disabled={
                                                        pagination.current_page <=
                                                        1
                                                    }
                                                    className={
                                                        pagination.current_page <=
                                                        1
                                                            ? 'pointer-events-none opacity-40'
                                                            : undefined
                                                    }
                                                    onClick={(event) => {
                                                        event.preventDefault();
                                                        if (
                                                            pagination.current_page >
                                                            1
                                                        ) {
                                                            navigateWithFilters(
                                                                {
                                                                    page:
                                                                        pagination.current_page -
                                                                        1,
                                                                },
                                                            );
                                                        }
                                                    }}
                                                />
                                            </PaginationItem>

                                            {pages.map((page, index) => (
                                                <PaginationItem
                                                    key={`${page}-${index}`}
                                                >
                                                    {page === 'ellipsis' ? (
                                                        <PaginationEllipsis />
                                                    ) : (
                                                        <PaginationLink
                                                            href="#"
                                                            isActive={
                                                                page ===
                                                                pagination.current_page
                                                            }
                                                            onClick={(
                                                                event,
                                                            ) => {
                                                                event.preventDefault();
                                                                if (
                                                                    page !==
                                                                    pagination.current_page
                                                                ) {
                                                                    navigateWithFilters(
                                                                        {
                                                                            page,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            {page}
                                                        </PaginationLink>
                                                    )}
                                                </PaginationItem>
                                            ))}

                                            <PaginationItem>
                                                <PaginationNext
                                                    href="#"
                                                    aria-disabled={
                                                        pagination.current_page >=
                                                        pagination.last_page
                                                    }
                                                    className={
                                                        pagination.current_page >=
                                                        pagination.last_page
                                                            ? 'pointer-events-none opacity-40'
                                                            : undefined
                                                    }
                                                    onClick={(event) => {
                                                        event.preventDefault();
                                                        if (
                                                            pagination.current_page <
                                                            pagination.last_page
                                                        ) {
                                                            navigateWithFilters(
                                                                {
                                                                    page:
                                                                        pagination.current_page +
                                                                        1,
                                                                },
                                                            );
                                                        }
                                                    }}
                                                />
                                            </PaginationItem>
                                        </PaginationContent>
                                    </Pagination>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>

            <CreateAttendanceSessionModal
                open={createModalOpen}
                assignments={assignments}
                session={editingSession}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingSession(null);
                }}
            />

            <AttendanceSessionDetailModal
                session={detailSession}
                onClose={() => setDetailSession(null)}
                onEdit={(session) => {
                    setEditingSession(session);
                    setCreateModalOpen(true);
                }}
            />

            <Dialog
                open={Boolean(deletingSession)}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingSession(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Sesi Absensi</DialogTitle>
                        <DialogDescription>
                            {deletingSession
                                ? `Apakah Anda yakin ingin menghapus sesi Pertemuan ke-${deletingSession.pertemuan_ke} (${deletingSession.kelas_nama} · ${deletingSession.mapel_nama})?`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingSession(null)}
                            disabled={isDeleting}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Menghapus...' : 'Hapus Sesi'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </LmsLayout>
    );
}
