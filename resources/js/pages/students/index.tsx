import { QuickEntryModal } from '@/components/lms/quick-entry-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { StudentDetailModal } from '@/components/lms/student-detail-modal';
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
import { LmsLayout } from '@/layouts/lms-layout';
import { formatNumber } from '@/lib/format';
import { index as studentsIndex } from '@/routes/admin/siswa';
import type { ClassOption, Semester, StudentRow } from '@/types';
import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCheckboxCircleLine,
    RiCloseLine,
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
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(
        null,
    );

    const buildFilterQuery = (next: {
        semester?: Semester;
        search?: string;
        status?: string;
        class_id?: number | null;
        page?: number;
    }) => {
        const merged = {
            semester: next.semester ?? filters.semester,
            search: next.search !== undefined ? next.search : filters.search,
            status: next.status !== undefined ? next.status : filters.status,
            class_id:
                next.class_id !== undefined ? next.class_id : filters.class_id,
            page: next.page ?? 1,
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

        return query;
    };

    const navigateWithFilters = (next: {
        semester?: Semester;
        search?: string;
        status?: string;
        class_id?: number | null;
        page?: number;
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

    return (
        <LmsLayout
            title="Data Siswa"
            activeNav="students"
            semester={filters.semester}
            isLoading={isFiltering}
            onSemesterChange={(semester) =>
                navigateWithFilters({ semester, class_id: null })
            }
            headerAction={
                <Button
                    type="button"
                    size="lg"
                    onClick={() => setCreateModalOpen(true)}
                >
                    <RiAddLine data-icon="inline-start" />
                    Tambah Siswa
                </Button>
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
                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-5">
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

                        <div className="md:col-span-3">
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

                        <div className="md:col-span-2">
                            <Button type="submit" className="w-full">
                                Terapkan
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
                                    onClick={() => {
                                        setSearchText('');
                                        navigateWithFilters({
                                            search: '',
                                            status: '',
                                            class_id: null,
                                        });
                                    }}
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
                            <ul className="mt-5 flex flex-col divide-y divide-border-subtle md:hidden">
                                {students.map((student) => (
                                    <li
                                        key={student.id}
                                        className="flex items-center justify-between gap-3 py-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-ink">
                                                {student.name}
                                            </p>
                                            <p className="text-xs text-ink-muted tabular-nums">
                                                NIS {student.student_number} ·{' '}
                                                {student.class_name}
                                            </p>
                                            <div className="mt-1.5">
                                                <StatusBadge
                                                    status={student.status}
                                                    label={student.status_label}
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="sm"
                                            onClick={() =>
                                                setSelectedStudent(student)
                                            }
                                            className="shrink-0"
                                        >
                                            Detail
                                        </Button>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-5 hidden md:block">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border-subtle text-xs font-semibold text-ink-muted">
                                            <th
                                                scope="col"
                                                className="pr-3 pb-2.5"
                                            >
                                                NIS
                                            </th>
                                            <th
                                                scope="col"
                                                className="pr-3 pb-2.5"
                                            >
                                                Nama Siswa
                                            </th>
                                            <th
                                                scope="col"
                                                className="pr-3 pb-2.5"
                                            >
                                                Kelas
                                            </th>
                                            <th
                                                scope="col"
                                                className="pr-3 pb-2.5"
                                            >
                                                Status
                                            </th>
                                            <th
                                                scope="col"
                                                className="pr-3 pb-2.5"
                                            >
                                                Tanggal Daftar
                                            </th>
                                            <th
                                                scope="col"
                                                className="pb-2.5 text-right"
                                            >
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-subtle">
                                        {students.map((student) => (
                                            <tr
                                                key={student.id}
                                                className="hover:bg-shell/70"
                                            >
                                                <td className="py-3 pr-3 text-xs font-medium text-ink-muted tabular-nums">
                                                    {student.student_number}
                                                </td>
                                                <td className="py-3 pr-3 font-semibold text-ink">
                                                    {student.name}
                                                </td>
                                                <td className="py-3 pr-3 text-xs font-medium text-ink">
                                                    {student.class_name}
                                                </td>
                                                <td className="py-3 pr-3">
                                                    <StatusBadge
                                                        status={student.status}
                                                        label={
                                                            student.status_label
                                                        }
                                                    />
                                                </td>
                                                <td className="py-3 pr-3 text-xs font-medium text-ink-muted tabular-nums">
                                                    {student.enrolled_label}
                                                </td>
                                                <td className="py-3 text-right">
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
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-4 sm:flex-row">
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

            <QuickEntryModal
                open={createModalOpen}
                initialTab="student"
                semester={filters.semester}
                classes={classes}
                students={[]}
                onClose={() => setCreateModalOpen(false)}
            />

            <StudentDetailModal
                student={selectedStudent}
                onClose={() => setSelectedStudent(null)}
            />
        </LmsLayout>
    );
}
