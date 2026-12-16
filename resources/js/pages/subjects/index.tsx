import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiBookOpenLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiEditLine,
    RiSearchLine,
    RiShutDownLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroySubject } from '@/actions/App/Http/Controllers/Admin/MataPelajaranController';
import { CreateSubjectModal } from '@/components/lms/create-subject-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { SubjectDetailModal } from '@/components/lms/subject-detail-modal';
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
import { formatNumber } from '@/lib/format';
import { index as subjectsIndex } from '@/routes/admin/mata-pelajaran';
import type { SubjectRow } from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface SubjectsIndexProps {
    filters: {
        search: string;
        kelompok: string;
        status: string;
    };
    summary: {
        total: number;
        active: number;
        inactive: number;
    };
    pagination: PaginationMeta;
    subjects: SubjectRow[];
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

export default function SubjectsIndex({
    filters,
    summary,
    pagination,
    subjects,
}: SubjectsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingSubject, setEditingSubject] = useState<SubjectRow | null>(
        null,
    );
    const [deletingSubject, setDeletingSubject] = useState<SubjectRow | null>(
        null,
    );
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedSubject, setSelectedSubject] = useState<SubjectRow | null>(
        null,
    );

    const buildFilterQuery = (next: {
        search?: string;
        kelompok?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const merged = {
            search: next.search !== undefined ? next.search : filters.search,
            kelompok:
                next.kelompok !== undefined ? next.kelompok : filters.kelompok,
            status: next.status !== undefined ? next.status : filters.status,
            page: next.page ?? 1,
            per_page: next.per_page ?? pagination.per_page,
        };

        const query: Record<string, string | number> = {};
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.kelompok !== '') {
            query.kelompok = merged.kelompok;
        }
        if (merged.status !== '') {
            query.status = merged.status;
        }
        if (merged.page > 1) {
            query.page = merged.page;
        }
        if (merged.per_page !== 10) {
            query.per_page = merged.per_page;
        }

        return query;
    };

    const navigateWithFilters = (next: {
        search?: string;
        kelompok?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            subjectsIndex.url({ query }),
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
            kelompok: '',
            status: '',
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingSubject) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroySubject.url(deletingSubject.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingSubject(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.kelompok !== '' ||
        filters.status !== '' ||
        pagination.per_page !== 10 ||
        searchText !== '';

    return (
        <LmsLayout
            title="Mata Pelajaran"
            activeNav="mata-pelajaran"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Mata Pelajaran" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan mata pelajaran"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Mapel
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiBookOpenLine className="size-5" />
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Mapel Aktif
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.active)}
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
                                Mapel Nonaktif
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.inactive)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiShutDownLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Mata Pelajaran
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola kode, kelompok kurikulum, KKM, dan status
                                mata pelajaran.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                onClick={() => setCreateModalOpen(true)}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Mapel
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-5">
                            <label htmlFor="subject-search" className="sr-only">
                                Cari kode atau nama mata pelajaran
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="subject-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari kode atau nama mata pelajaran..."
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

                        <div className="md:col-span-2">
                            <Select
                                value={filters.kelompok || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        kelompok: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter kelompok mata pelajaran"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Kelompok" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Kelompok
                                        </SelectItem>
                                        <SelectItem value="umum">
                                            Umum
                                        </SelectItem>
                                        <SelectItem value="peminatan">
                                            Peminatan
                                        </SelectItem>
                                        <SelectItem value="muatan_lokal">
                                            Muatan Lokal
                                        </SelectItem>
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
                                    aria-label="Filter status mata pelajaran"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="aktif">
                                            Aktif
                                        </SelectItem>
                                        <SelectItem value="nonaktif">
                                            Nonaktif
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

                    {subjects.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada mata pelajaran yang cocok dengan
                                filter saat ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset kata kunci pencarian atau tambahkan mata
                                pelajaran baru.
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
                                    onClick={() => setCreateModalOpen(true)}
                                >
                                    Tambah Mapel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mt-5 w-full overflow-x-auto">
                                <Table className="min-w-[740px]">
                                    <TableHeader>
                                        <TableRow className="border-border-hairline hover:bg-transparent">
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kode
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Nama Mata Pelajaran
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kelompok
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                KKM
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
                                        {subjects.map((subject) => (
                                            <TableRow
                                                key={subject.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {subject.kode_mapel}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        {subject.nama_mapel}
                                                    </div>
                                                    {subject.deskripsi && (
                                                        <div className="line-clamp-1 text-xs text-muted-foreground">
                                                            {subject.deskripsi}
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs font-medium">
                                                    {subject.kelompok_label}
                                                </TableCell>
                                                <TableCell className="text-xs font-semibold tabular-nums">
                                                    {subject.kkm}
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={
                                                            subject.is_aktif
                                                                ? 'aktif'
                                                                : 'nonaktif'
                                                        }
                                                        label={
                                                            subject.status_label
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() =>
                                                                setSelectedSubject(
                                                                    subject,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit ${subject.nama_mapel}`}
                                                            onClick={() => {
                                                                setEditingSubject(
                                                                    subject,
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
                                                            aria-label={`Hapus ${subject.nama_mapel}`}
                                                            onClick={() =>
                                                                setDeletingSubject(
                                                                    subject,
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
                                        mata pelajaran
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
                                                    href={subjectsIndex.url({
                                                        query: buildFilterQuery(
                                                            {
                                                                page: Math.max(
                                                                    1,
                                                                    pagination.current_page -
                                                                        1,
                                                                ),
                                                            },
                                                        ),
                                                    })}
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
                                                    aria-disabled={
                                                        pagination.current_page <=
                                                        1
                                                    }
                                                    className={
                                                        pagination.current_page <=
                                                        1
                                                            ? 'pointer-events-none opacity-50'
                                                            : undefined
                                                    }
                                                />
                                            </PaginationItem>

                                            {buildPaginationPages(
                                                pagination.current_page,
                                                pagination.last_page,
                                            ).map((item, idx) =>
                                                item === 'ellipsis' ? (
                                                    <PaginationItem
                                                        key={`ellipsis-${idx}`}
                                                    >
                                                        <PaginationEllipsis />
                                                    </PaginationItem>
                                                ) : (
                                                    <PaginationItem key={item}>
                                                        <PaginationLink
                                                            href={subjectsIndex.url(
                                                                {
                                                                    query: buildFilterQuery(
                                                                        {
                                                                            page: item,
                                                                        },
                                                                    ),
                                                                },
                                                            )}
                                                            isActive={
                                                                item ===
                                                                pagination.current_page
                                                            }
                                                            onClick={(
                                                                event,
                                                            ) => {
                                                                event.preventDefault();
                                                                if (
                                                                    item !==
                                                                    pagination.current_page
                                                                ) {
                                                                    navigateWithFilters(
                                                                        {
                                                                            page: item,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            {item}
                                                        </PaginationLink>
                                                    </PaginationItem>
                                                ),
                                            )}

                                            <PaginationItem>
                                                <PaginationNext
                                                    href={subjectsIndex.url({
                                                        query: buildFilterQuery(
                                                            {
                                                                page: Math.min(
                                                                    pagination.last_page,
                                                                    pagination.current_page +
                                                                        1,
                                                                ),
                                                            },
                                                        ),
                                                    })}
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
                                                    aria-disabled={
                                                        pagination.current_page >=
                                                        pagination.last_page
                                                    }
                                                    className={
                                                        pagination.current_page >=
                                                        pagination.last_page
                                                            ? 'pointer-events-none opacity-50'
                                                            : undefined
                                                    }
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

            <CreateSubjectModal
                open={createModalOpen}
                subject={editingSubject}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingSubject(null);
                }}
            />

            <SubjectDetailModal
                subject={selectedSubject}
                onClose={() => setSelectedSubject(null)}
            />

            <Dialog
                open={Boolean(deletingSubject)}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !isDeleting) {
                        setDeletingSubject(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Mata Pelajaran</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus mata pelajaran{' '}
                            <span className="font-semibold text-foreground">
                                {deletingSubject?.nama_mapel}
                            </span>
                            ? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => setDeletingSubject(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={handleConfirmDelete}
                        >
                            {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </LmsLayout>
    );
}
