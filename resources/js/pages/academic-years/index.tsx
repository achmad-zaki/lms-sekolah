import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCalendarCheckLine,
    RiCalendarEventLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiEditLine,
    RiSearchLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroyAcademicYear } from '@/actions/App/Http/Controllers/Admin/TahunAjaranController';
import { AcademicYearDetailModal } from '@/components/lms/academic-year-detail-modal';
import { CreateAcademicYearModal } from '@/components/lms/create-academic-year-modal';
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
import { index as academicYearsIndex } from '@/routes/admin/tahun-ajaran';
import type { AcademicYearRow } from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface AcademicYearsIndexProps {
    filters: {
        search: string;
        status: string;
    };
    summary: {
        total: number;
        active: number;
        inactive: number;
    };
    pagination: PaginationMeta;
    academicYears: AcademicYearRow[];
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

export default function AcademicYearsIndex({
    filters,
    summary,
    pagination,
    academicYears,
}: AcademicYearsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingYear, setEditingYear] = useState<AcademicYearRow | null>(
        null,
    );
    const [deletingYear, setDeletingYear] = useState<AcademicYearRow | null>(
        null,
    );
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedYear, setSelectedYear] = useState<AcademicYearRow | null>(
        null,
    );

    const buildFilterQuery = (next: {
        search?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const merged = {
            search: next.search !== undefined ? next.search : filters.search,
            status: next.status !== undefined ? next.status : filters.status,
            page: next.page ?? 1,
            per_page: next.per_page ?? pagination.per_page,
        };

        const query: Record<string, string | number> = {};
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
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
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            academicYearsIndex.url({ query }),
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
            status: '',
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingYear) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyAcademicYear.url(deletingYear.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingYear(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.status !== '' ||
        pagination.per_page !== 10 ||
        searchText !== '';

    return (
        <LmsLayout
            title="Tahun Ajaran"
            activeNav="tahun-ajaran"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Tahun Ajaran" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan tahun ajaran"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Tahun Ajaran
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiCalendarEventLine className="size-5" />
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Tahun Ajaran Aktif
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
                                Riwayat Nonaktif
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.inactive)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiCalendarCheckLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Tahun Ajaran
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola periode tahun ajaran dan tentukan tahun
                                ajaran yang aktif.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                onClick={() => setCreateModalOpen(true)}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Tahun Ajaran
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-6">
                            <label
                                htmlFor="academic-year-search"
                                className="sr-only"
                            >
                                Cari tahun ajaran
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="academic-year-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari tahun ajaran (misal 2025/2026)..."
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
                                value={filters.status || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter status tahun ajaran"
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

                    {academicYears.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada data tahun ajaran yang cocok dengan
                                filter saat ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset pencarian atau tambahkan tahun ajaran
                                baru.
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
                                    Tambah Tahun Ajaran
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
                                                Tahun Ajaran
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Tanggal Mulai
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Tanggal Selesai
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Semester / Kelas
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
                                        {academicYears.map((year) => (
                                            <TableRow
                                                key={year.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell className="font-semibold text-foreground tabular-nums">
                                                    {year.nama}
                                                </TableCell>
                                                <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {formatTanggalIndonesia(
                                                        year.tanggal_mulai,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {formatTanggalIndonesia(
                                                        year.tanggal_selesai,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs font-medium tabular-nums">
                                                    {year.semester_count}{' '}
                                                    semester ·{' '}
                                                    {year.kelas_count} kelas
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={
                                                            year.is_aktif
                                                                ? 'aktif'
                                                                : 'nonaktif'
                                                        }
                                                        label={
                                                            year.status_label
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
                                                                setSelectedYear(
                                                                    year,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit ${year.nama}`}
                                                            onClick={() => {
                                                                setEditingYear(
                                                                    year,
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
                                                            aria-label={`Hapus ${year.nama}`}
                                                            onClick={() =>
                                                                setDeletingYear(
                                                                    year,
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
                                        tahun ajaran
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
                                                    href={academicYearsIndex.url(
                                                        {
                                                            query: buildFilterQuery(
                                                                {
                                                                    page: Math.max(
                                                                        1,
                                                                        pagination.current_page -
                                                                            1,
                                                                    ),
                                                                },
                                                            ),
                                                        },
                                                    )}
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
                                                            href={academicYearsIndex.url(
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
                                                    href={academicYearsIndex.url(
                                                        {
                                                            query: buildFilterQuery(
                                                                {
                                                                    page: Math.min(
                                                                        pagination.last_page,
                                                                        pagination.current_page +
                                                                            1,
                                                                    ),
                                                                },
                                                            ),
                                                        },
                                                    )}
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

            <CreateAcademicYearModal
                open={createModalOpen}
                academicYear={editingYear}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingYear(null);
                }}
            />

            <AcademicYearDetailModal
                academicYear={selectedYear}
                onClose={() => setSelectedYear(null)}
            />

            <Dialog
                open={Boolean(deletingYear)}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !isDeleting) {
                        setDeletingYear(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Tahun Ajaran</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus tahun ajaran{' '}
                            <span className="font-semibold text-foreground">
                                {deletingYear?.nama}
                            </span>
                            ? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => setDeletingYear(null)}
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
