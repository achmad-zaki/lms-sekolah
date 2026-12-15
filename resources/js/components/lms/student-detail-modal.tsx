import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { update as updateStatus } from '@/actions/App/Http/Controllers/Admin/SiswaController';
import { CloseIcon } from '@/components/lms/icons';
import { StatusBadge } from '@/components/lms/status-badge';
import type { StudentRow, StudentStatusValue } from '@/types';

interface StudentDetailModalProps {
    student: StudentRow | null;
    onClose: () => void;
}

export function StudentDetailModal({
    student,
    onClose,
}: StudentDetailModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }

        if (student && !dialog.open) {
            dialog.showModal();
        } else if (!student && dialog.open) {
            dialog.close();
        }
    }, [student]);

    const handleStatusUpdate = (nextStatus: StudentStatusValue) => {
        if (!student) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateStatus.url(student.id),
            { status: nextStatus },
            {
                preserveScroll: true,
                onFinish: () => {
                    setSubmitting(false);
                    onClose();
                },
            },
        );
    };

    return (
        <dialog
            ref={dialogRef}
            onClose={onClose}
            aria-labelledby="student-detail-title"
            className="m-auto w-[min(94vw,28rem)] rounded-[20px] border border-border-subtle bg-card p-0 text-ink shadow-xl"
        >
            {student && (
                <>
                    <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-5 py-4">
                        <div>
                            <h2
                                id="student-detail-title"
                                className="text-base font-semibold text-ink"
                            >
                                {student.name}
                            </h2>
                            <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                                NIS {student.student_number}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup detail siswa"
                            className="flex size-11 items-center justify-center rounded-xl text-ink-muted hover:bg-canvas hover:text-ink"
                        >
                            <CloseIcon className="size-5" />
                        </button>
                    </div>

                    <div className="flex flex-col gap-4 p-5">
                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <div className="rounded-xl bg-shell p-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Status
                                </dt>
                                <dd className="mt-1.5">
                                    <StatusBadge
                                        status={student.status}
                                        label={student.status_label}
                                    />
                                </dd>
                            </div>
                            <div className="rounded-xl bg-shell p-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Kelas
                                </dt>
                                <dd className="mt-1.5 font-semibold text-ink">
                                    {student.class_name}
                                </dd>
                            </div>
                            <div className="rounded-xl bg-shell p-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Wali Kelas
                                </dt>
                                <dd className="mt-1 text-xs font-semibold text-ink">
                                    {student.homeroom_teacher}
                                </dd>
                            </div>
                            <div className="rounded-xl bg-shell p-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Tanggal Daftar
                                </dt>
                                <dd className="mt-1 font-semibold text-ink tabular-nums">
                                    {student.enrolled_label}
                                </dd>
                            </div>
                        </dl>

                        {student.email && (
                            <p className="text-xs text-ink-muted">
                                Email:{' '}
                                <span className="font-medium text-ink">
                                    {student.email}
                                </span>
                            </p>
                        )}

                        <div className="mt-1 flex flex-wrap items-center justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={onClose}
                                className="min-h-11 rounded-xl border border-border-control bg-card px-4 text-sm font-semibold text-ink hover:bg-canvas"
                            >
                                Tutup
                            </button>

                            {student.status !== 'active' ? (
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusUpdate('active')}
                                    className="min-h-11 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Aktifkan Siswa'}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() =>
                                        handleStatusUpdate('inactive')
                                    }
                                    className="min-h-11 rounded-xl border border-danger/40 bg-danger-soft px-4 text-sm font-semibold text-danger transition-colors hover:bg-danger/15 disabled:opacity-50"
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Nonaktifkan Siswa'}
                                </button>
                            )}
                        </div>
                    </div>
                </>
            )}
        </dialog>
    );
}
