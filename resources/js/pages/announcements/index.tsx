import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiEditLine,
    RiMegaphoneLine,
    RiPushpinLine,
    RiSearchLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroyPengumuman } from '@/actions/App/Http/Controllers/Admin/PengumumanController';
import { AnnouncementDetailModal } from '@/components/lms/announcement-detail-modal';
import { CreateAnnouncementModal } from '@/components/lms/create-announcement-modal';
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
import { index as pengumumanIndex } from '@/routes/admin/pengumuman';
import type {
    AnnouncementRow,
    AnnouncementTargetOption,
    ScheduleClassOption,
} from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface AnnouncementsIndexProps {
    filters: {
        search: string;
        target_role: string;
        kelas_id: number | null;
        pinned: string;
    };
    summary: {
        total: number;
        pinned: number;
        published: number;
    };
    pagination: PaginationMeta;
    announcements: AnnouncementRow[];
    classes: ScheduleClassOption[];
    targetOptions: AnnouncementTargetOption[];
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

export default function AnnouncementsIndex({
    filters,
    summary,
    pagination,
    announcements,
    classes,
    targetOptions,
}: AnnouncementsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] =
        useState<AnnouncementRow | null>(null);
    const [detailAnnouncement, setDetailAnnouncement] =
        useState<AnnouncementRow | null>(null);
    const [deletingAnnouncement, setDeletingAnnouncement] =
        useState<AnnouncementRow | null>(null);

    const buildFilterQuery = (overrides?: {
        search?: string;
        target_role?: string;
        kelas_id?: number | null;
        pinned?: string;
        page?: number;
        per_page?: number;
    }) => {
        const search =
            overrides && 'search' in overrides
                ? (overrides.search ?? '')
                : searchText;
        const targetRole =
            overrides && 'target_role' in overrides
                ? (overrides.target_role ?? '')
                : filters.target_role;
        const kelasId =
            overrides && 'kelas_id' in overrides
                ? overrides.kelas_id
                : filters.kelas_id;
        const pinned =
            overrides && 'pinned' in overrides
                ? (overrides.pinned ?? '')
                : filters.pinned;
        const page = overrides?.page ?? 1;
        const perPage = overrides?.per_page ?? pagination.per_page;

        return {
            ...(search.trim() !== '' ? { search: search.trim() } : {}),
            ...(targetRole !== '' ? { target_role: targetRole } : {}),
            ...(kelasId ? { kelas_id: kelasId } : {}),
            ...(pinned !== '' ? { pinned } : {}),
            ...(perPage !== 10 ? { per_page: perPage } : {}),
            ...(page > 1 ? { page } : {}),
        };
    };

    const navigateWithFilters = (next?: {
        search?: string;
        target_role?: string;
        kelas_id?: number | null;
        pinned?: string;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            pengumumanIndex.url({ query }),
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
            target_role: '',
            kelas_id: null,
            pinned: '',
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingAnnouncement) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyPengumuman.url(deletingAnnouncement.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingAnnouncement(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.target_role !== '' ||
        filters.kelas_id !== null ||
        filters.pinned !== '' ||
        pagination.per_page !== 10 ||
        searchText !== '';

    const pages = buildPaginationPages(
        pagination.current_page,
        pagination.last_page,
    );

    return (
        <LmsLayout
            title="Pengumuman"
            activeNav="pengumuman"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Pengumuman" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan pengumuman"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Pengumuman
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiMegaphoneLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Disematkan
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.pinned)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiPushpinLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Terbit
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.published)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover"
                        >
                            <RiCheckboxCircleLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Pengumuman
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola informasi dan pengumuman internal LMS
                                untuk guru, siswa, dan kelas.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                onClick={() => {
                                    setEditingAnnouncement(null);
                                    setCreateModalOpen(true);
                                }}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Pengumuman
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-4">
                            <label
                                htmlFor="announcement-search"
                                className="sr-only"
                            >
                                Cari judul atau isi pengumuman
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="announcement-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari judul atau isi pengumuman..."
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
                                value={filters.target_role || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        target_role:
                                            value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter target penerima"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Target" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Target
                                        </SelectItem>
                                        {targetOptions.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={
                                    filters.kelas_id
                                        ? String(filters.kelas_id)
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        kelas_id:
                                            value === 'all'
                                                ? null
                                                : Number(value),
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter kelas"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Kelas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Kelas
                                        </SelectItem>
                                        {classes.map((item) => (
                                            <SelectItem
                                                key={item.id}
                                                value={String(item.id)}
                                            >
                                                {item.nama_kelas}
                                            </SelectItem>
                                        ))}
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

                    {announcements.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada pengumuman yang cocok dengan filter
                                saat ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset filter atau tambahkan pengumuman baru.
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
                                        setEditingAnnouncement(null);
                                        setCreateModalOpen(true);
                                    }}
                                >
                                    Tambah Pengumuman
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
                                                Judul Pengumuman
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Target & Kelas
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Publikasi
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
                                        {announcements.map((announcement) => (
                                            <TableRow
                                                key={announcement.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell className="max-w-sm">
                                                    <div className="font-semibold text-foreground">
                                                        {announcement.judul}
                                                    </div>
                                                    <div className="truncate text-xs text-muted-foreground">
                                                        {announcement.isi}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-xs font-semibold text-foreground">
                                                        {
                                                            announcement.target_label
                                                        }
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {
                                                            announcement.kelas_nama
                                                        }
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs text-muted-foreground tabular-nums">
                                                    <div>
                                                        {announcement.tanggal_publikasi
                                                            ? `${formatTanggalIndonesia(announcement.tanggal_publikasi)}${announcement.tanggal_publikasi.length >= 16 ? ` · ${announcement.tanggal_publikasi.slice(11, 16)}` : ''}`
                                                            : 'Draf'}
                                                    </div>
                                                    <div>
                                                        {
                                                            announcement.pembuat_nama
                                                        }
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {announcement.is_disematkan ? (
                                                        <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-ink">
                                                            <RiPushpinLine className="size-3.5" />
                                                            Disematkan
                                                        </span>
                                                    ) : (
                                                        <StatusBadge
                                                            status={
                                                                announcement.tanggal_publikasi
                                                                    ? 'aktif'
                                                                    : 'nonaktif'
                                                            }
                                                            label={
                                                                announcement.tanggal_publikasi
                                                                    ? 'Terbit'
                                                                    : 'Draf'
                                                            }
                                                        />
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() =>
                                                                setDetailAnnouncement(
                                                                    announcement,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit ${announcement.judul}`}
                                                            onClick={() => {
                                                                setEditingAnnouncement(
                                                                    announcement,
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
                                                            aria-label={`Hapus ${announcement.judul}`}
                                                            onClick={() =>
                                                                setDeletingAnnouncement(
                                                                    announcement,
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
                                        pengumuman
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

            <CreateAnnouncementModal
                open={createModalOpen}
                classes={classes}
                targetOptions={targetOptions}
                announcement={editingAnnouncement}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingAnnouncement(null);
                }}
            />

            <AnnouncementDetailModal
                announcement={detailAnnouncement}
                onClose={() => setDetailAnnouncement(null)}
                onEdit={(announcement) => {
                    setEditingAnnouncement(announcement);
                    setCreateModalOpen(true);
                }}
            />

            <Dialog
                open={Boolean(deletingAnnouncement)}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingAnnouncement(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Pengumuman</DialogTitle>
                        <DialogDescription>
                            {deletingAnnouncement
                                ? `Apakah Anda yakin ingin menghapus pengumuman "${deletingAnnouncement.judul}"?`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingAnnouncement(null)}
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
                            {isDeleting ? 'Menghapus...' : 'Hapus Pengumuman'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </LmsLayout>
    );
}
