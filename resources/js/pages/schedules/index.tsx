import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCalendar2Line,
    RiCloseLine,
    RiDeleteBinLine,
    RiEditLine,
    RiSchoolLine,
    RiSearchLine,
    RiUserStarLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroyJadwal } from '@/actions/App/Http/Controllers/Admin/JadwalPelajaranController';
import { CreateScheduleModal } from '@/components/lms/create-schedule-modal';
import { ScheduleDetailModal } from '@/components/lms/schedule-detail-modal';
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
import { index as schedulesIndex } from '@/routes/admin/jadwal-pelajaran';
import type {
    ScheduleAssignmentOption,
    ScheduleClassOption,
    ScheduleRow,
    TeacherOption,
} from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface SchedulesIndexProps {
    filters: {
        search: string;
        hari: string;
        kelas_id: number | null;
        guru_id: number | null;
    };
    summary: {
        total: number;
        classes: number;
        teachers: number;
    };
    pagination: PaginationMeta;
    schedules: ScheduleRow[];
    assignments: ScheduleAssignmentOption[];
    classes: ScheduleClassOption[];
    teachers: TeacherOption[];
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

export default function SchedulesIndex({
    filters,
    summary,
    pagination,
    schedules,
    assignments,
    classes,
    teachers,
}: SchedulesIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<ScheduleRow | null>(
        null,
    );
    const [deletingSchedule, setDeletingSchedule] =
        useState<ScheduleRow | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedSchedule, setSelectedSchedule] =
        useState<ScheduleRow | null>(null);

    const buildFilterQuery = (next: {
        search?: string;
        hari?: string;
        kelas_id?: number | null;
        guru_id?: number | null;
        page?: number;
        per_page?: number;
    }) => {
        const merged = {
            search: next.search !== undefined ? next.search : filters.search,
            hari: next.hari !== undefined ? next.hari : filters.hari,
            kelas_id:
                next.kelas_id !== undefined ? next.kelas_id : filters.kelas_id,
            guru_id:
                next.guru_id !== undefined ? next.guru_id : filters.guru_id,
            page: next.page ?? 1,
            per_page: next.per_page ?? pagination.per_page,
        };

        const query: Record<string, string | number> = {};
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.hari !== '') {
            query.hari = merged.hari;
        }
        if (merged.kelas_id !== null) {
            query.kelas_id = merged.kelas_id;
        }
        if (merged.guru_id !== null) {
            query.guru_id = merged.guru_id;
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
        hari?: string;
        kelas_id?: number | null;
        guru_id?: number | null;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            schedulesIndex.url({ query }),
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
            hari: '',
            kelas_id: null,
            guru_id: null,
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingSchedule) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyJadwal.url(deletingSchedule.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingSchedule(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.hari !== '' ||
        filters.kelas_id !== null ||
        filters.guru_id !== null ||
        pagination.per_page !== 10 ||
        searchText !== '';

    return (
        <LmsLayout
            title="Jadwal Pelajaran"
            activeNav="jadwal-pelajaran"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Jadwal Pelajaran" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan jadwal pelajaran"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Slot Jadwal
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiCalendar2Line className="size-5" />
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Kelas Terjadwal
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.classes)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover"
                        >
                            <RiSchoolLine className="size-5" />
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Guru Mengajar
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.teachers)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiUserStarLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Jadwal Pelajaran
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola jadwal mingguan per kelas, mata
                                pelajaran, guru, dan ruangan.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                onClick={() => setCreateModalOpen(true)}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Jadwal
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-3">
                            <label
                                htmlFor="schedule-search"
                                className="sr-only"
                            >
                                Cari kelas, mapel, guru, atau ruangan
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="schedule-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari mapel, guru, atau ruang..."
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
                                value={filters.hari || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        hari: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter hari"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Hari" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Hari
                                        </SelectItem>
                                        <SelectItem value="senin">
                                            Senin
                                        </SelectItem>
                                        <SelectItem value="selasa">
                                            Selasa
                                        </SelectItem>
                                        <SelectItem value="rabu">
                                            Rabu
                                        </SelectItem>
                                        <SelectItem value="kamis">
                                            Kamis
                                        </SelectItem>
                                        <SelectItem value="jumat">
                                            Jumat
                                        </SelectItem>
                                        <SelectItem value="sabtu">
                                            Sabtu
                                        </SelectItem>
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
                                        {classes.map((schoolClass) => (
                                            <SelectItem
                                                key={schoolClass.id}
                                                value={String(schoolClass.id)}
                                            >
                                                {schoolClass.nama_kelas}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={
                                    filters.guru_id
                                        ? String(filters.guru_id)
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        guru_id:
                                            value === 'all'
                                                ? null
                                                : Number(value),
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter guru"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Guru" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Guru
                                        </SelectItem>
                                        {teachers.map((teacher) => (
                                            <SelectItem
                                                key={teacher.id}
                                                value={String(teacher.id)}
                                            >
                                                {teacher.nama_lengkap}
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

                    {schedules.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada jadwal pelajaran yang cocok dengan
                                filter saat ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset filter atau tambahkan jadwal pelajaran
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
                                    Tambah Jadwal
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
                                                Hari & Waktu
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kelas
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Mata Pelajaran
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Guru Pengampu
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Ruangan
                                            </TableHead>
                                            <TableHead className="text-right text-xs font-semibold text-muted-foreground">
                                                Aksi
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {schedules.map((schedule) => (
                                            <TableRow
                                                key={schedule.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        {schedule.hari_label}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground tabular-nums">
                                                        {schedule.jam_mulai} -{' '}
                                                        {schedule.jam_selesai}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        {schedule.kelas_nama}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {schedule.periode_label}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-semibold text-foreground">
                                                        {schedule.mapel_nama}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground tabular-nums">
                                                        {schedule.mapel_kode}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs font-medium">
                                                    {schedule.guru_nama}
                                                </TableCell>
                                                <TableCell className="text-xs font-medium">
                                                    {schedule.ruangan || '-'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() =>
                                                                setSelectedSchedule(
                                                                    schedule,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit jadwal ${schedule.mapel_nama} ${schedule.kelas_nama}`}
                                                            onClick={() => {
                                                                setEditingSchedule(
                                                                    schedule,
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
                                                            aria-label={`Hapus jadwal ${schedule.mapel_nama} ${schedule.kelas_nama}`}
                                                            onClick={() =>
                                                                setDeletingSchedule(
                                                                    schedule,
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
                                        jadwal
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
                                                    href={schedulesIndex.url({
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
                                                            href={schedulesIndex.url(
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
                                                    href={schedulesIndex.url({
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

            <CreateScheduleModal
                open={createModalOpen}
                assignments={assignments}
                schedule={editingSchedule}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingSchedule(null);
                }}
            />

            <ScheduleDetailModal
                schedule={selectedSchedule}
                onClose={() => setSelectedSchedule(null)}
            />

            <Dialog
                open={Boolean(deletingSchedule)}
                onOpenChange={(isOpen) => {
                    if (!isOpen && !isDeleting) {
                        setDeletingSchedule(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Jadwal Pelajaran</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus jadwal{' '}
                            <span className="font-semibold text-foreground">
                                {deletingSchedule?.mapel_nama} (
                                {deletingSchedule?.hari_label},{' '}
                                {deletingSchedule?.jam_mulai}-
                                {deletingSchedule?.jam_selesai})
                            </span>
                            ? Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => setDeletingSchedule(null)}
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
