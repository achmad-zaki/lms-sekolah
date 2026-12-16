import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiDraftLine,
    RiEditLine,
    RiSearchLine,
    RiTaskLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroyTugas } from '@/actions/App/Http/Controllers/Admin/TugasController';
import { AssignmentDetailModal } from '@/components/lms/assignment-detail-modal';
import { CreateAssignmentModal } from '@/components/lms/create-assignment-modal';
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
import { index as tugasIndex } from '@/routes/admin/tugas';
import type { ScheduleAssignmentOption, TaskRow } from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface AssignmentsIndexProps {
    filters: {
        search: string;
        pengajaran_id: number | null;
        status: string;
    };
    summary: {
        total: number;
        published: number;
        draft: number;
    };
    pagination: PaginationMeta;
    tasks: TaskRow[];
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

export default function AssignmentsIndex({
    filters,
    summary,
    pagination,
    tasks,
    assignments,
}: AssignmentsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<TaskRow | null>(null);
    const [deletingTask, setDeletingTask] = useState<TaskRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedTask, setSelectedTask] = useState<TaskRow | null>(null);

    const buildFilterQuery = (next: {
        search?: string;
        pengajaran_id?: number | null;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const merged = {
            search: next.search !== undefined ? next.search : filters.search,
            pengajaran_id:
                next.pengajaran_id !== undefined
                    ? next.pengajaran_id
                    : filters.pengajaran_id,
            status: next.status !== undefined ? next.status : filters.status,
            page: next.page ?? 1,
            per_page: next.per_page ?? pagination.per_page,
        };

        const query: Record<string, string | number> = {};
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.pengajaran_id !== null) {
            query.pengajaran_id = merged.pengajaran_id;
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
        pengajaran_id?: number | null;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            tugasIndex.url({ query }),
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
        if (!deletingTask) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyTugas.url(deletingTask.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingTask(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.pengajaran_id !== null ||
        filters.status !== '' ||
        pagination.per_page !== 10 ||
        searchText !== '';

    return (
        <LmsLayout
            title="Tugas"
            activeNav="tugas"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Tugas" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan tugas"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Tugas
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiTaskLine className="size-5" />
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Tugas Terbit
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
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Draf Tugas
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.draft)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiDraftLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Tugas
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola tugas siswa, batas pengumpulan, dan bobot
                                penilaian.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                onClick={() => setCreateModalOpen(true)}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Tugas
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-4">
                            <label htmlFor="task-search" className="sr-only">
                                Cari judul tugas atau mata pelajaran
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="task-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari judul tugas atau mapel..."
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
                                    aria-label="Filter status tugas"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="terbit">
                                            Terbit
                                        </SelectItem>
                                        <SelectItem value="draf">
                                            Draf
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

                    {tasks.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada tugas yang cocok dengan filter saat
                                ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset filter atau tambahkan tugas baru.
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
                                    Tambah Tugas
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
                                                Judul Tugas
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kelas & Mapel
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Batas Pengumpulan
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Pengumpulan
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
                                        {tasks.map((task) => (
                                            <TableRow
                                                key={task.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        {task.judul}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground tabular-nums">
                                                        Bobot {task.bobot_nilai}
                                                        % · Maks{' '}
                                                        {task.nilai_maksimal}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-xs font-semibold text-foreground">
                                                        {task.kelas_nama} ·{' '}
                                                        {task.mapel_nama}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {task.guru_nama}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {formatTanggalIndonesia(
                                                        task.batas_pengumpulan,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-xs font-semibold tabular-nums">
                                                    {task.pengumpulan_count}{' '}
                                                    siswa
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={
                                                            task.is_dipublikasikan
                                                                ? 'aktif'
                                                                : 'nonaktif'
                                                        }
                                                        label={
                                                            task.status_label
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
                                                                setSelectedTask(
                                                                    task,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit ${task.judul}`}
                                                            onClick={() => {
                                                                setEditingTask(
                                                                    task,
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
                                                            aria-label={`Hapus ${task.judul}`}
                                                            onClick={() =>
                                                                setDeletingTask(
                                                                    task,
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
                                        tugas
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
                                                    href={tugasIndex.url({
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
                                                            href={tugasIndex.url(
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
                                                    href={tugasIndex.url({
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

            <CreateAssignmentModal
                open={createModalOpen}
                assignments={assignments}
                task={editingTask}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingTask(null);
                }}
            />

            <AssignmentDetailModal
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
            />

            <Dialog
                open={Boolean(deletingTask)}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !isDeleting) {
                        setDeletingTask(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Tugas</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus tugas{' '}
                            <span className="font-semibold text-foreground">
                                {deletingTask?.judul}
                            </span>
                            ? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => setDeletingTask(null)}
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
