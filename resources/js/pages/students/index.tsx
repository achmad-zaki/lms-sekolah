import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { PlusIcon, SearchIcon } from '@/components/lms/icons';
import { QuickEntryModal } from '@/components/lms/quick-entry-modal';
import { StatusBadge } from '@/components/lms/status-badge';
import { StudentDetailModal } from '@/components/lms/student-detail-modal';
import { LmsLayout } from '@/layouts/lms-layout';
import { formatNumber } from '@/lib/format';
import { index as studentsIndex } from '@/routes/admin/siswa';
import type { ClassOption, Semester, StudentRow } from '@/types';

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
    students: StudentRow[];
    classes: ClassOption[];
}

export default function StudentsIndex({
    filters,
    summary,
    students,
    classes,
}: StudentsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<StudentRow | null>(
        null,
    );

    const navigateWithFilters = (next: {
        semester?: Semester;
        search?: string;
        status?: string;
        class_id?: number | null;
    }) => {
        const merged = {
            semester: next.semester ?? filters.semester,
            search: next.search !== undefined ? next.search : filters.search,
            status: next.status !== undefined ? next.status : filters.status,
            class_id:
                next.class_id !== undefined ? next.class_id : filters.class_id,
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
                <button
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                    <PlusIcon className="size-4" />
                    <span>Tambah Siswa</span>
                </button>
            }
        >
            <Head title="Data Siswa" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan jumlah siswa"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                >
                    <div className="rounded-[20px] border border-brand/30 bg-brand-tint p-4">
                        <p className="text-xs font-semibold text-brand-hover">
                            Total Siswa
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                            {formatNumber(summary.total)}
                        </p>
                    </div>
                    <div className="rounded-[20px] border border-border-subtle bg-card p-4">
                        <p className="text-xs font-semibold text-ink-muted">
                            Status Aktif
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                            {formatNumber(summary.active)}
                        </p>
                    </div>
                    <div className="rounded-[20px] border border-border-subtle bg-card p-4">
                        <p className="text-xs font-semibold text-ink-muted">
                            Menunggu Verifikasi
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                            {formatNumber(summary.pending)}
                        </p>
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
                            <div className="relative flex items-center">
                                <SearchIcon className="pointer-events-none absolute left-3.5 size-4 text-ink-muted" />
                                <input
                                    id="student-search"
                                    type="search"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari nama atau NIS siswa..."
                                    className="min-h-11 w-full rounded-xl border border-border-control bg-shell pr-3 pl-10 text-sm text-ink"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-3">
                            <label
                                htmlFor="student-class-filter"
                                className="sr-only"
                            >
                                Filter kelas
                            </label>
                            <select
                                id="student-class-filter"
                                value={filters.class_id ?? ''}
                                onChange={(event) =>
                                    navigateWithFilters({
                                        class_id: event.target.value
                                            ? Number(event.target.value)
                                            : null,
                                    })
                                }
                                className="min-h-11 w-full rounded-xl border border-border-control bg-shell px-3 text-sm text-ink"
                            >
                                <option value="">Semua Kelas</option>
                                {classes.map((schoolClass) => (
                                    <option
                                        key={schoolClass.id}
                                        value={schoolClass.id}
                                    >
                                        {schoolClass.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label
                                htmlFor="student-status-filter"
                                className="sr-only"
                            >
                                Filter status siswa
                            </label>
                            <select
                                id="student-status-filter"
                                value={filters.status}
                                onChange={(event) =>
                                    navigateWithFilters({
                                        status: event.target.value,
                                    })
                                }
                                className="min-h-11 w-full rounded-xl border border-border-control bg-shell px-3 text-sm text-ink"
                            >
                                <option value="">Semua Status</option>
                                <option value="active">Aktif</option>
                                <option value="pending">Menunggu</option>
                                <option value="inactive">Nonaktif</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                className="min-h-11 w-full rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover"
                            >
                                Terapkan
                            </button>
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
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchText('');
                                        navigateWithFilters({
                                            search: '',
                                            status: '',
                                            class_id: null,
                                        });
                                    }}
                                    className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-xs font-semibold text-ink hover:bg-canvas"
                                >
                                    Reset Filter
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCreateModalOpen(true)}
                                    className="min-h-11 rounded-xl bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover"
                                >
                                    Tambah Siswa
                                </button>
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
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSelectedStudent(student)
                                            }
                                            className="min-h-11 shrink-0 rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand-hover hover:bg-brand hover:text-white"
                                        >
                                            Detail
                                        </button>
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
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedStudent(
                                                                student,
                                                            )
                                                        }
                                                        className="min-h-11 rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand-hover hover:bg-brand hover:text-white"
                                                    >
                                                        Detail
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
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
