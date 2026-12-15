import { Form } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { store as storeStudent } from '@/actions/App/Http/Controllers/StudentController';
import { store as storePayment } from '@/actions/App/Http/Controllers/TuitionPaymentController';
import { CloseIcon } from '@/components/lms/icons';
import { cn } from '@/lib/utils';
import type { ClassOption, Semester, StudentOption } from '@/types';

interface QuickEntryModalProps {
    open: boolean;
    initialTab?: 'student' | 'payment';
    semester: Semester;
    classes: ClassOption[];
    students: StudentOption[];
    onClose: () => void;
}

export function QuickEntryModal({
    open,
    initialTab = 'student',
    semester,
    classes,
    students,
    onClose,
}: QuickEntryModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [activeTab, setActiveTab] = useState<'student' | 'payment'>(
        initialTab,
    );
    const todayIso = new Date().toISOString().slice(0, 10);

    useEffect(() => {
        setActiveTab(initialTab);
    }, [initialTab, open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            aria-labelledby="quick-entry-title"
            className="m-auto w-[min(94vw,32rem)] rounded-[20px] border border-border-subtle bg-card p-0 text-ink shadow-xl"
        >
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
                <div>
                    <h2
                        id="quick-entry-title"
                        className="text-base font-semibold text-ink"
                    >
                        Catat Data LMS Sekolah
                    </h2>
                    <p className="text-xs text-ink-muted">
                        Data langsung tersimpan ke basis data lokal.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup dialog catat data"
                    className="flex size-11 items-center justify-center rounded-xl text-ink-muted hover:bg-canvas hover:text-ink"
                >
                    <CloseIcon className="size-5" />
                </button>
            </div>

            <div className="p-5">
                <div
                    role="tablist"
                    aria-label="Jenis data yang akan dicatat"
                    className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl bg-canvas p-1"
                >
                    <button
                        type="button"
                        role="tab"
                        id="tab-student"
                        aria-selected={activeTab === 'student'}
                        aria-controls="panel-student"
                        onClick={() => setActiveTab('student')}
                        className={cn(
                            'min-h-11 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                            activeTab === 'student'
                                ? 'bg-card text-ink shadow-xs'
                                : 'text-ink-muted hover:text-ink',
                        )}
                    >
                        Siswa Baru
                    </button>
                    <button
                        type="button"
                        role="tab"
                        id="tab-payment"
                        aria-selected={activeTab === 'payment'}
                        aria-controls="panel-payment"
                        onClick={() => setActiveTab('payment')}
                        className={cn(
                            'min-h-11 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                            activeTab === 'payment'
                                ? 'bg-card text-ink shadow-xs'
                                : 'text-ink-muted hover:text-ink',
                        )}
                    >
                        Pembayaran SPP
                    </button>
                </div>

                {activeTab === 'student' ? (
                    <div
                        role="tabpanel"
                        id="panel-student"
                        aria-labelledby="tab-student"
                    >
                        <Form
                            {...storeStudent.form()}
                            resetOnSuccess
                            onSuccess={onClose}
                            className="flex flex-col gap-4"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-student-number"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                NIS
                                            </label>
                                            <input
                                                id="quick-student-number"
                                                name="student_number"
                                                type="text"
                                                required
                                                placeholder="Contoh: 202600501"
                                                aria-invalid={Boolean(
                                                    errors.student_number,
                                                )}
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            />
                                            {errors.student_number && (
                                                <p
                                                    role="alert"
                                                    className="text-xs font-medium text-danger"
                                                >
                                                    {errors.student_number}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-enrolled-at"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Tanggal Daftar
                                            </label>
                                            <input
                                                id="quick-enrolled-at"
                                                name="enrolled_at"
                                                type="date"
                                                required
                                                defaultValue={todayIso}
                                                aria-invalid={Boolean(
                                                    errors.enrolled_at,
                                                )}
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            />
                                            {errors.enrolled_at && (
                                                <p
                                                    role="alert"
                                                    className="text-xs font-medium text-danger"
                                                >
                                                    {errors.enrolled_at}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="quick-student-name"
                                            className="text-xs font-semibold text-ink"
                                        >
                                            Nama Lengkap Siswa
                                        </label>
                                        <input
                                            id="quick-student-name"
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Nama lengkap siswa"
                                            aria-invalid={Boolean(errors.name)}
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
                                            htmlFor="quick-student-email"
                                            className="text-xs font-semibold text-ink"
                                        >
                                            Email Siswa (opsional)
                                        </label>
                                        <input
                                            id="quick-student-email"
                                            name="email"
                                            type="email"
                                            placeholder="nama@siswa.sekolah.sch.id"
                                            aria-invalid={Boolean(errors.email)}
                                            className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                        />
                                        {errors.email && (
                                            <p
                                                role="alert"
                                                className="text-xs font-medium text-danger"
                                            >
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-student-class"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Kelas
                                            </label>
                                            <select
                                                id="quick-student-class"
                                                name="school_class_id"
                                                required
                                                defaultValue={
                                                    classes[0]?.id ?? ''
                                                }
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            >
                                                {classes.map((schoolClass) => (
                                                    <option
                                                        key={schoolClass.id}
                                                        value={schoolClass.id}
                                                    >
                                                        {schoolClass.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.school_class_id && (
                                                <p
                                                    role="alert"
                                                    className="text-xs font-medium text-danger"
                                                >
                                                    {errors.school_class_id}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-student-status"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Status Awal
                                            </label>
                                            <select
                                                id="quick-student-status"
                                                name="status"
                                                defaultValue="pending"
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            >
                                                <option value="pending">
                                                    Menunggu Verifikasi
                                                </option>
                                                <option value="active">
                                                    Aktif
                                                </option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mt-2 flex items-center justify-end gap-2.5">
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-sm font-semibold text-ink hover:bg-canvas"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={
                                                processing ||
                                                classes.length === 0
                                            }
                                            className="min-h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
                                        >
                                            {processing
                                                ? 'Menyimpan...'
                                                : 'Simpan Siswa'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                ) : (
                    <div
                        role="tabpanel"
                        id="panel-payment"
                        aria-labelledby="tab-payment"
                    >
                        <Form
                            {...storePayment.form()}
                            resetOnSuccess
                            onSuccess={onClose}
                            className="flex flex-col gap-4"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <input
                                        type="hidden"
                                        name="semester"
                                        value={semester}
                                    />

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="quick-payment-student"
                                            className="text-xs font-semibold text-ink"
                                        >
                                            Siswa
                                        </label>
                                        <select
                                            id="quick-payment-student"
                                            name="student_id"
                                            required
                                            defaultValue={students[0]?.id ?? ''}
                                            className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                        >
                                            {students.map((student) => (
                                                <option
                                                    key={student.id}
                                                    value={student.id}
                                                >
                                                    {student.name} (
                                                    {student.student_number})
                                                </option>
                                            ))}
                                        </select>
                                        {errors.student_id && (
                                            <p
                                                role="alert"
                                                className="text-xs font-medium text-danger"
                                            >
                                                {errors.student_id}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-payment-package"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Jenis Tagihan
                                            </label>
                                            <select
                                                id="quick-payment-package"
                                                name="package_name"
                                                defaultValue="SPP Bulanan"
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            >
                                                <option value="SPP Bulanan">
                                                    SPP Bulanan
                                                </option>
                                                <option value="Uang Praktikum">
                                                    Uang Praktikum
                                                </option>
                                                <option value="Kegiatan Semester">
                                                    Kegiatan Semester
                                                </option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-payment-amount"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Nominal (Rp)
                                            </label>
                                            <input
                                                id="quick-payment-amount"
                                                name="amount"
                                                type="number"
                                                min={10000}
                                                step={5000}
                                                defaultValue={450000}
                                                required
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink tabular-nums"
                                            />
                                            {errors.amount && (
                                                <p
                                                    role="alert"
                                                    className="text-xs font-medium text-danger"
                                                >
                                                    {errors.amount}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-payment-status"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Status
                                            </label>
                                            <select
                                                id="quick-payment-status"
                                                name="status"
                                                defaultValue="paid"
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            >
                                                <option value="paid">
                                                    Lunas
                                                </option>
                                                <option value="pending">
                                                    Menunggu
                                                </option>
                                                <option value="overdue">
                                                    Terlambat
                                                </option>
                                            </select>
                                        </div>

                                        <div className="flex flex-col gap-1.5">
                                            <label
                                                htmlFor="quick-payment-due"
                                                className="text-xs font-semibold text-ink"
                                            >
                                                Tanggal Tagihan
                                            </label>
                                            <input
                                                id="quick-payment-due"
                                                name="due_date"
                                                type="date"
                                                defaultValue={todayIso}
                                                required
                                                className="min-h-11 rounded-xl border border-border-control bg-card px-3 text-sm text-ink"
                                            />
                                            {errors.due_date && (
                                                <p
                                                    role="alert"
                                                    className="text-xs font-medium text-danger"
                                                >
                                                    {errors.due_date}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-2 flex items-center justify-end gap-2.5">
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-sm font-semibold text-ink hover:bg-canvas"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={
                                                processing ||
                                                students.length === 0
                                            }
                                            className="min-h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
                                        >
                                            {processing
                                                ? 'Menyimpan...'
                                                : 'Simpan Pembayaran'}
                                        </button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>
                )}
            </div>
        </dialog>
    );
}
