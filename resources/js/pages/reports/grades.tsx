import { Head, router } from '@inertiajs/react';
import {
    RiAwardLine,
    RiCloseLine,
    RiFileList3Line,
    RiGroupLine,
    RiSearchLine,
} from '@remixicon/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
import {
    exportMethod as rekapNilaiExport,
    index as rekapNilaiIndex,
    pdf as rekapNilaiPdf,
} from '@/routes/admin/rekap-nilai';
import type {
    GradeRecapRow,
    ScheduleAssignmentOption,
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

interface ReportsGradesProps {
    filters: {
        search: string;
        kelas_id: number | null;
        pengajaran_id: number | null;
    };
    summary: {
        total_students: number;
        avg_tugas: number | null;
        avg_kuis: number | null;
    };
    pagination: PaginationMeta;
    rows: GradeRecapRow[];
    classes: ScheduleClassOption[];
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

export default function ReportsGrades({
    filters,
    summary,
    pagination,
    rows,
    classes,
    assignments,
}: ReportsGradesProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);

    const buildFilterQuery = (overrides?: {
        search?: string;
        kelas_id?: number | null;
        pengajaran_id?: number | null;
        page?: number;
        per_page?: number;
    }) => {
        const search =
            overrides && 'search' in overrides
                ? (overrides.search ?? '')
                : searchText;
        const kelasId =
            overrides && 'kelas_id' in overrides
                ? overrides.kelas_id
                : filters.kelas_id;
        const pengajaranId =
            overrides && 'pengajaran_id' in overrides
                ? overrides.pengajaran_id
                : filters.pengajaran_id;
        const page = overrides?.page ?? 1;
        const perPage = overrides?.per_page ?? pagination.per_page;

        return {
            ...(search.trim() !== '' ? { search: search.trim() } : {}),
            ...(kelasId ? { kelas_id: kelasId } : {}),
            ...(pengajaranId ? { pengajaran_id: pengajaranId } : {}),
            ...(perPage !== 10 ? { per_page: perPage } : {}),
            ...(page > 1 ? { page } : {}),
        };
    };

    const navigateWithFilters = (next?: {
        search?: string;
        kelas_id?: number | null;
        pengajaran_id?: number | null;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            rekapNilaiIndex.url({ query }),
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
            kelas_id: null,
            pengajaran_id: null,
            per_page: 10,
            page: 1,
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.kelas_id !== null ||
        filters.pengajaran_id !== null ||
        pagination.per_page !== 10 ||
        searchText !== '';

    const pages = buildPaginationPages(
        pagination.current_page,
        pagination.last_page,
    );

    return (
        <LmsLayout
            title="Rekap Nilai"
            activeNav="rekap-nilai"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Rekap Nilai" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan rekap nilai"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Siswa
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total_students)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiGroupLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Rata-rata Tugas
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {summary.avg_tugas !== null
                                    ? summary.avg_tugas
                                    : '-'}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover"
                        >
                            <RiFileList3Line className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Rata-rata Kuis & Ujian
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {summary.avg_kuis !== null
                                    ? summary.avg_kuis
                                    : '-'}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiAwardLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Rekapitulasi Nilai Siswa
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Ringkasan rata-rata nilai tugas, kuis & ujian,
                                dan nilai keseluruhan per siswa.
                            </p>
                        </div>

                        <Select
                            value=""
                            disabled={pagination.total === 0}
                            onValueChange={(value) => {
                                const query = {
                                    ...(filters.search !== ''
                                        ? { search: filters.search }
                                        : {}),
                                    ...(filters.kelas_id
                                        ? { kelas_id: filters.kelas_id }
                                        : {}),
                                    ...(filters.pengajaran_id
                                        ? {
                                              pengajaran_id:
                                                  filters.pengajaran_id,
                                          }
                                        : {}),
                                };

                                if (value === 'excel') {
                                    window.location.assign(
                                        rekapNilaiExport.url({ query }),
                                    );
                                } else if (value === 'pdf') {
                                    window.location.assign(
                                        rekapNilaiPdf.url({ query }),
                                    );
                                }
                            }}
                        >
                            <SelectTrigger
                                aria-label="Pilih format export"
                                className="w-44"
                            >
                                <SelectValue placeholder="Export Data" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="excel">
                                        Export Excel (.xlsx)
                                    </SelectItem>
                                    <SelectItem value="pdf">
                                        Export PDF (.pdf)
                                    </SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-4">
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari nama siswa atau NIS..."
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
                                <SelectTrigger className="w-full">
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
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Semua Mapel" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Mapel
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

                    {rows.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada data siswa yang cocok dengan filter
                                saat ini.
                            </p>
                            {hasActiveFilters && (
                                <div className="mt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleResetFilters}
                                    >
                                        Reset Filter
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="mt-5 w-full overflow-x-auto">
                                <Table className="min-w-[820px]">
                                    <TableHeader>
                                        <TableRow className="border-border-hairline hover:bg-transparent">
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Siswa
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kelas
                                            </TableHead>
                                            <TableHead className="text-center text-xs font-semibold text-muted-foreground">
                                                Tugas Dinilai
                                            </TableHead>
                                            <TableHead className="text-center text-xs font-semibold text-muted-foreground">
                                                Rata-rata Tugas
                                            </TableHead>
                                            <TableHead className="text-center text-xs font-semibold text-muted-foreground">
                                                Kuis Dinilai
                                            </TableHead>
                                            <TableHead className="text-center text-xs font-semibold text-muted-foreground">
                                                Rata-rata Kuis
                                            </TableHead>
                                            <TableHead className="text-right text-xs font-semibold text-muted-foreground">
                                                Rata-rata Akhir
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {rows.map((row) => (
                                            <TableRow
                                                key={row.siswa_id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        {row.nama_lengkap}
                                                    </div>
                                                    <div className="font-mono text-xs text-muted-foreground">
                                                        {row.nis}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs font-medium text-foreground">
                                                    {row.kelas_nama}
                                                </TableCell>
                                                <TableCell className="text-center text-xs font-medium tabular-nums">
                                                    {row.tugas_count}
                                                </TableCell>
                                                <TableCell className="text-center text-xs font-semibold text-brand-hover tabular-nums">
                                                    {row.rata_tugas !== null
                                                        ? row.rata_tugas
                                                        : '-'}
                                                </TableCell>
                                                <TableCell className="text-center text-xs font-medium tabular-nums">
                                                    {row.kuis_count}
                                                </TableCell>
                                                <TableCell className="text-center text-xs font-semibold text-accent-ink tabular-nums">
                                                    {row.rata_kuis !== null
                                                        ? row.rata_kuis
                                                        : '-'}
                                                </TableCell>
                                                <TableCell className="text-right text-xs font-bold text-ink tabular-nums">
                                                    {row.rata_keseluruhan !==
                                                    null
                                                        ? row.rata_keseluruhan
                                                        : '-'}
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
                                        siswa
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
        </LmsLayout>
    );
}
