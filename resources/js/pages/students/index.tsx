import { destroy as destroyStudent } from '@/actions/App/Http/Controllers/Admin/SiswaController';
import { CreateStudentModal } from '@/components/lms/create-student-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { StudentDetailModal } from '@/components/lms/student-detail-modal';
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
import { index as studentsIndex } from '@/routes/admin/siswa';
import type { ClassOption, Semester, StudentRow } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiDownload2Line,
    RiEditLine,
    RiGraduationCapLine,
    RiSearchLine,
    RiTimeLine,
} from '@remixicon/react';
import { useState } from 'react';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface StudentsIndexProps {
    filters: {
        semester: Semester;
        search: string;
        status: string;
        class_id: number | null;
    };
    summary: {
        total: number;
        active: number;
        pending: number;
    };
    pagination: PaginationMeta;
    students: StudentRow[];
    classes: ClassOption[];
}

function buildPageTokens(
    currentPage: number,
    lastPage: number,
): Array<number | 'ellipsis'> {
    if (lastPage <= 7) {
        return Array.from({ length: lastPage }, (_, index) => index + 1);
    }

    const pages: Array<number | 'ellipsis'> = [1];

    if (currentPage > 3) {
        pages.push('ellipsis');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(lastPage - 1, currentPage + 1);

    for (let page = start; page <= end; page++) {
        pages.push(page);
    }

    if (currentPage < lastPage - 2) {
        pages.push('ellipsis');
    }

    pages.push(lastPage);

    return pages;
}

export default function StudentsIndex({
    filters,
    summary,
    pagination,
    students,
    classes,
}: StudentsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [exportValue, setExportValue] = useState('');
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<StudentRow | null>(
        null,
    );
    const [deletingStudent, setDeletingStudent] = useState<StudentRow | null>(
        null,
    );
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(
        null,
    );

    const buildFilterQuery = (next: {
        semester?: Semester;
        search?: string;
        status?: string;
        class_id?: number | null;
        page?: number;
        per_page?: number;
    }) => {
        const merged = {
            semester: next.semester ?? filters.semester,
            search: next.search !== undefined ? next.search : filters.search,
            status: next.status !== undefined ? next.status : filters.status,
            class_id:
                next.class_id !== undefined ? next.class_id : filters.class_id,
            page: next.page ?? 1,
            per_page: next.per_page ?? pagination.per_page,
        };

        const query: Record<string, string | number> = {
            semester: merged.semester,
        };
        if (merged.search.trim() !== '') {
            query.search = merged.search.trim();
        }
        if (merged.status !== '') {
            query.status = merged.status;
        }
        if (merged.class_id !== null) {
            query.class_id = merged.class_id;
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
        semester?: Semester;
        search?: string;
        status?: string;
        class_id?: number | null;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            studentsIndex.url({ query }),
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
            semester: 'genap',
            search: '',
            status: '',
            class_id: null,
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingStudent) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyStudent.url(deletingStudent.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingStudent(null);
            },
        });
    };

    const hasActiveFilters =
        filters.semester !== 'genap' ||
        filters.search !== '' ||
        filters.status !== '' ||
        filters.class_id !== null ||
        pagination.per_page !== 10 ||
        searchText !== '';

    const handleExportChange = (value: string) => {
        setExportValue('');

        if (value === 'excel') {
            const headers = [
                'NIS',
                'Nama Siswa',
                'Kelas',
                'Status',
                'Tanggal Daftar',
            ];
            const rows = students.map((student) => [
                student.student_number,
                student.name,
                student.class_name,
                student.status_label,
                formatTanggalIndonesia(student.enrolled_at),
            ]);
            const csvContent = [headers, ...rows]
                .map((row) =>
                    row
                        .map(
                            (cell) => `"${String(cell).replaceAll('"', '""')}"`,
                        )
                        .join(','),
                )
                .join('\n');

            const blob = new Blob([`\uFEFF${csvContent}`], {
                type: 'text/csv;charset=utf-8;',
            });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = `data-siswa-${filters.semester}.csv`;
            anchor.click();
            URL.revokeObjectURL(url);
            return;
        }

        if (value === 'pdf' || value === 'print') {
            window.print();
        }
    };

    return (
        <LmsLayout
            title="Data Siswa"
            activeNav="students"
            semester={filters.semester}
            isLoading={isFiltering}
            onSemesterChange={(semester) =>
                navigateWithFilters({ semester, class_id: null })
            }
        >
            <Head title="Data Siswa" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan jumlah siswa"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-brand/30 bg-brand-tint p-4">
                        <div>
                            <p className="text-xs font-semibold text-brand-hover">
                                Total Siswa
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white"
                        >
                            <RiGraduationCapLine className="size-5" />
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Status Aktif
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
                                Menunggu Verifikasi
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.pending)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiTimeLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Siswa
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola data siswa, filter per kelas, dan
                                pembaruan status.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Select
                                value={exportValue}
                                onValueChange={handleExportChange}
                            >
                                <SelectTrigger
                                    aria-label="Export data siswa"
                                    className="w-auto min-w-32 bg-card"
                                >
                                    <RiDownload2Line />
                                    <SelectValue placeholder="Export" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="excel">
                                            Excel
                                        </SelectItem>
                                        <SelectItem value="pdf">PDF</SelectItem>
                                        <SelectItem value="print">
                                            Print
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>

                            <Button
                                type="button"
                                onClick={() => setCreateModalOpen(true)}
                            >
                                <RiAddLine data-icon="inline-start" />
                                Tambah Siswa
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-3">
                            <label htmlFor="student-search" className="sr-only">
                                Cari nama atau NIS siswa
                            </label>
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="student-search"
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari nama atau NIS siswa..."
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
                                value={filters.semester}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        semester: value as Semester,
                                        class_id: null,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter semester"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Pilih Semester" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="genap">
                                            Semester Genap
                                        </SelectItem>
                                        <SelectItem value="ganjil">
                                            Semester Ganjil
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={
                                    filters.class_id !== null
                                        ? String(filters.class_id)
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        class_id:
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
                                                {schoolClass.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={
                                    filters.status !== ''
                                        ? filters.status
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter status siswa"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="active">
                                            Aktif
                                        </SelectItem>
                                        <SelectItem value="pending">
                                            Menunggu
                                        </SelectItem>
                                        <SelectItem value="inactive">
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
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!hasActiveFilters}
                                onClick={handleResetFilters}
                            >
                                Reset Filter
                            </Button>
                        </div>
                    </form>

                    {students.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada data siswa yang cocok dengan filter
                                saat ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset kata kunci pencarian atau tambahkan data
                                siswa baru.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="lg"
                                    onClick={handleResetFilters}
                                >
                                    Reset Filter
                                </Button>
                                <Button
                                    type="button"
                                    size="lg"
                                    onClick={() => setCreateModalOpen(true)}
                                >
                                    Tambah Siswa
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mt-5 overflow-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>NIS</TableHead>
                                            <TableHead>Nama Siswa</TableHead>
                                            <TableHead>Kelas</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>
                                                Tanggal Daftar
                                            </TableHead>
                                            <TableHead className="text-right">
                                                Aksi
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {students.map((student) => (
                                            <TableRow key={student.id}>
                                                <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {student.student_number}
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    {student.name}
                                                </TableCell>
                                                <TableCell className="text-xs font-medium">
                                                    {student.class_name}
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={student.status}
                                                        label={
                                                            student.status_label
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                                                    {formatTanggalIndonesia(
                                                        student.enrolled_at,
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() =>
                                                                setSelectedStudent(
                                                                    student,
                                                                )
                                                            }
                                                        >
                                                            Detail
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit ${student.name}`}
                                                            onClick={() =>
                                                                setEditingStudent(
                                                                    student,
                                                                )
                                                            }
                                                        >
                                                            <RiEditLine />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="icon-sm"
                                                            aria-label={`Hapus ${student.name}`}
                                                            onClick={() =>
                                                                setDeletingStudent(
                                                                    student,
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

                            <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-4 sm:flex-row">
                                <div className="flex flex-wrap items-center gap-3">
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
                                                aria-label="Jumlah data per halaman"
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

                                    <p className="text-xs text-ink-muted tabular-nums">
                                        Menampilkan{' '}
                                        <span className="font-semibold text-ink">
                                            {formatNumber(pagination.from)}–
                                            {formatNumber(pagination.to)}
                                        </span>{' '}
                                        dari{' '}
                                        <span className="font-semibold text-ink">
                                            {formatNumber(pagination.total)}
                                        </span>{' '}
                                        siswa
                                    </p>
                                </div>

                                {pagination.last_page > 1 && (
                                    <Pagination className="mx-0 w-auto">
                                        <PaginationContent>
                                            <PaginationItem>
                                                <PaginationPrevious
                                                    text="Sebelumnya"
                                                    href={studentsIndex.url({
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

                                            {buildPageTokens(
                                                pagination.current_page,
                                                pagination.last_page,
                                            ).map((token, index) => (
                                                <PaginationItem
                                                    key={
                                                        token === 'ellipsis'
                                                            ? `ellipsis-${index}`
                                                            : `page-${token}`
                                                    }
                                                >
                                                    {token === 'ellipsis' ? (
                                                        <PaginationEllipsis />
                                                    ) : (
                                                        <PaginationLink
                                                            isActive={
                                                                token ===
                                                                pagination.current_page
                                                            }
                                                            href={studentsIndex.url(
                                                                {
                                                                    query: buildFilterQuery(
                                                                        {
                                                                            page: token,
                                                                        },
                                                                    ),
                                                                },
                                                            )}
                                                            onClick={(
                                                                event,
                                                            ) => {
                                                                event.preventDefault();
                                                                if (
                                                                    token !==
                                                                    pagination.current_page
                                                                ) {
                                                                    navigateWithFilters(
                                                                        {
                                                                            page: token,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            {token}
                                                        </PaginationLink>
                                                    )}
                                                </PaginationItem>
                                            ))}

                                            <PaginationItem>
                                                <PaginationNext
                                                    text="Berikutnya"
                                                    href={studentsIndex.url({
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

            <CreateStudentModal
                open={createModalOpen || Boolean(editingStudent)}
                classes={classes}
                student={editingStudent}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingStudent(null);
                }}
            />

            <StudentDetailModal
                student={selectedStudent}
                onClose={() => setSelectedStudent(null)}
            />

            <Dialog
                open={Boolean(deletingStudent)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setDeletingStudent(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Data Siswa</DialogTitle>
                        <DialogDescription>
                            Apakah Anda yakin ingin menghapus data{' '}
                            <span className="font-semibold text-foreground">
                                {deletingStudent?.name}
                            </span>{' '}
                            (NIS {deletingStudent?.student_number})?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingStudent(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={handleConfirmDelete}
                        >
                            {isDeleting ? 'Menghapus...' : 'Hapus Siswa'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </LmsLayout>
    );
}
