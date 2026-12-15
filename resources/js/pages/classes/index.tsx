import { Form, Head, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { store as storeClass } from '@/actions/App/Http/Controllers/Admin/KelasController';
import { CloseIcon, PlusIcon } from '@/components/lms/icons';
import { LmsLayout } from '@/layouts/lms-layout';
import { cn } from '@/lib/utils';
import { index as classesIndex } from '@/routes/admin/kelas';
import type { SchoolClassRow, Semester } from '@/types';

interface ClassesIndexProps {
    filters: {
        semester: Semester;
        grade: string;
    };
    classes: SchoolClassRow[];
}

export default function ClassesIndex({ filters, classes }: ClassesIndexProps) {
    const [isFiltering, setIsFiltering] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }

        if (modalOpen && !dialog.open) {
            dialog.showModal();
        } else if (!modalOpen && dialog.open) {
            dialog.close();
        }
    }, [modalOpen]);

    const applyFilter = (next: { semester?: Semester; grade?: string }) => {
        const query: Record<string, string> = {
            semester: next.semester ?? filters.semester,
        };
        const grade = next.grade !== undefined ? next.grade : filters.grade;
        if (grade !== '') {
            query.grade = grade;
        }

        setIsFiltering(true);
        router.get(
            classesIndex.url({ query }),
            {},
            {
                preserveState: true,
                replace: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    };

    const gradeTabs = [
        { value: '', label: 'Semua Tingkat' },
        { value: 'X', label: 'Kelas X' },
        { value: 'XI', label: 'Kelas XI' },
        { value: 'XII', label: 'Kelas XII' },
    ];

    return (
        <LmsLayout
            title="Kelas & Materi"
            activeNav="classes"
            semester={filters.semester}
            isLoading={isFiltering}
            onSemesterChange={(semester) => applyFilter({ semester })}
            headerAction={
                <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
                >
                    <PlusIcon className="size-4" />
                    <span>Tambah Kelas</span>
                </button>
            }
        >
            <Head title="Kelas & Materi" />

            <div className="flex flex-col gap-4">
                <div
                    role="group"
                    aria-label="Filter tingkat kelas"
                    className="flex flex-wrap gap-2"
                >
                    {gradeTabs.map((tab) => {
                        const active = filters.grade === tab.value;

                        return (
                            <button
                                key={tab.value || 'all'}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                    applyFilter({ grade: tab.value })
                                }
                                className={cn(
                                    'min-h-11 rounded-xl border px-4 text-sm font-semibold transition-colors',
                                    active
                                        ? 'border-brand bg-brand text-white'
                                        : 'border-border-control bg-card text-ink hover:bg-shell',
                                )}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {classes.length === 0 ? (
                    <section className="rounded-[20px] border border-dashed border-border-control/50 bg-card px-5 py-12 text-center">
                        <p className="text-sm font-semibold text-ink">
                            Belum ada kelas yang terdaftar untuk filter ini.
                        </p>
                        <p className="mt-1 text-xs text-ink-muted">
                            Tambahkan rombongan belajar baru agar siswa dan
                            materi dapat ditautkan.
                        </p>
                        <button
                            type="button"
                            onClick={() => setModalOpen(true)}
                            className="mt-4 min-h-11 rounded-xl bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-hover"
                        >
                            Tambah Kelas Baru
                        </button>
                    </section>
                ) : (
                    <section
                        aria-label="Daftar kelas aktif"
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    >
                        {classes.map((schoolClass) => {
                            const occupancy = Math.min(
                                100,
                                Math.round(
                                    (schoolClass.students_count /
                                        Math.max(1, schoolClass.capacity)) *
                                        100,
                                ),
                            );

                            return (
                                <article
                                    key={schoolClass.id}
                                    className="flex flex-col justify-between rounded-[20px] border border-border-subtle bg-card p-5"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="text-xs font-semibold text-brand-hover">
                                                    {schoolClass.code}
                                                </p>
                                                <h2 className="mt-0.5 text-lg font-bold text-ink">
                                                    {schoolClass.name}
                                                </h2>
                                            </div>
                                            <span className="rounded-md bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-hover">
                                                {schoolClass.grade_label}
                                            </span>
                                        </div>

                                        <p className="mt-2 text-xs text-ink-muted">
                                            Wali kelas:{' '}
                                            <span className="font-semibold text-ink">
                                                {schoolClass.homeroom_teacher}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="mt-4 border-t border-border-subtle pt-3">
                                        <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                                            <span className="text-ink">
                                                {schoolClass.students_count} /{' '}
                                                {schoolClass.capacity} siswa
                                            </span>
                                            <span className="text-ink-muted">
                                                {schoolClass.subject_count} mata
                                                pelajaran
                                            </span>
                                        </div>
                                        <div
                                            aria-hidden="true"
                                            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-canvas"
                                        >
                                            <div
                                                style={{
                                                    width: `${occupancy}%`,
                                                }}
                                                className="h-full rounded-full bg-brand"
                                            />
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>
                )}
            </div>

            <dialog
                ref={dialogRef}
                onClose={() => setModalOpen(false)}
                aria-labelledby="create-class-title"
                className="m-auto w-[min(94vw,30rem)] rounded-[20px] border border-border-subtle bg-card p-0 text-ink shadow-xl"
            >
                <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
                    <h2
                        id="create-class-title"
                        className="text-base font-semibold text-ink"
                    >
                        Tambah Kelas Baru
                    </h2>
                    <button
                        type="button"
                        onClick={() => setModalOpen(false)}
                        aria-label="Tutup dialog tambah kelas"
                        className="flex size-11 items-center justify-center rounded-xl text-ink-muted hover:bg-canvas hover:text-ink"
                    >
                        <CloseIcon className="size-5" />
                    </button>
                </div>

                <Form
                    {...storeClass.form()}
                    resetOnSuccess
                    onSuccess={() => setModalOpen(false)}
                    className="flex flex-col gap-4 p-5"
                >
                    {({ errors, processing }) => (
                        <>
                            <input
                                type="hidden"
                                name="semester"
                                value={filters.semester}
                            />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="class-code"
                                        className="text-xs font-semibold text-ink"
                                    >
                                        Kode Kelas
                                    </label>
                                    <input
                                        id="class-code"
                                        name="code"
                                        type="text"
                                        required
                                        placeholder="Contoh: X-IPA-3"
                                        className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                    />
                                    {errors.code && (
                                        <p
                                            role="alert"
                                            className="text-xs font-medium text-danger"
                                        >
                                            {errors.code}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="class-grade"
                                        className="text-xs font-semibold text-ink"
                                    >
                                        Tingkat
                                    </label>
                                    <select
                                        id="class-grade"
                                        name="grade_level"
                                        defaultValue="X"
                                        className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                    >
                                        <option value="X">Kelas X</option>
                                        <option value="XI">Kelas XI</option>
                                        <option value="XII">Kelas XII</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="class-name"
                                    className="text-xs font-semibold text-ink"
                                >
                                    Nama Kelas
                                </label>
                                <input
                                    id="class-name"
                                    name="name"
                                    type="text"
                                    required
                                    placeholder="Contoh: X IPA 3"
                                    className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                />
                                {errors.name && (
                                    <p
                                        role="alert"
                                        className="text-xs font-medium text-danger"
                                    >
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="class-teacher"
                                    className="text-xs font-semibold text-ink"
                                >
                                    Wali Kelas
                                </label>
                                <input
                                    id="class-teacher"
                                    name="homeroom_teacher"
                                    type="text"
                                    required
                                    placeholder="Nama guru wali kelas"
                                    className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                />
                                {errors.homeroom_teacher && (
                                    <p
                                        role="alert"
                                        className="text-xs font-medium text-danger"
                                    >
                                        {errors.homeroom_teacher}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="class-subjects"
                                        className="text-xs font-semibold text-ink"
                                    >
                                        Jumlah Mata Pelajaran
                                    </label>
                                    <input
                                        id="class-subjects"
                                        name="subject_count"
                                        type="number"
                                        min={1}
                                        max={30}
                                        defaultValue={12}
                                        required
                                        className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink tabular-nums"
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label
                                        htmlFor="class-capacity"
                                        className="text-xs font-semibold text-ink"
                                    >
                                        Kapasitas Siswa
                                    </label>
                                    <input
                                        id="class-capacity"
                                        name="capacity"
                                        type="number"
                                        min={5}
                                        max={60}
                                        defaultValue={36}
                                        required
                                        className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink tabular-nums"
                                    />
                                </div>
                            </div>

                            <div className="mt-2 flex items-center justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-sm font-semibold text-ink hover:bg-canvas"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="min-h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Kelas'}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </dialog>
        </LmsLayout>
    );
}
