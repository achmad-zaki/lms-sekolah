import { router } from '@inertiajs/react';
import { RiKey2Line } from '@remixicon/react';
import { useState } from 'react';
import {
    resetPassword as resetStudentPassword,
    update as updateStatus,
} from '@/actions/App/Http/Controllers/Admin/SiswaController';
import { ResetAccountPasswordModal } from '@/components/lms/reset-account-password-modal';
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
import { formatTanggalIndonesia } from '@/lib/date';
import type { StudentRow, StudentStatusValue } from '@/types';

interface StudentDetailModalProps {
    student: StudentRow | null;
    onClose: () => void;
}

export function StudentDetailModal({
    student,
    onClose,
}: StudentDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);
    const [resetTarget, setResetTarget] = useState<StudentRow | null>(null);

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
        <>
        <Dialog
            open={Boolean(student)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {student && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{student.name}</DialogTitle>
                            <DialogDescription className="tabular-nums">
                                NIS {student.student_number}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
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
                                        {formatTanggalIndonesia(
                                            student.enrolled_at,
                                        )}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Jenis Kelamin
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {student.gender_label ??
                                            (student.gender === 'P'
                                                ? 'Perempuan'
                                                : 'Laki-laki')}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Username Login
                                    </dt>
                                    <dd className="mt-1 font-mono text-xs font-semibold text-ink">
                                        {student.username ??
                                            student.student_number}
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
                        </div>

                        <DialogFooter className="shrink-0 flex-wrap gap-2 bg-popover px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                            >
                                Tutup
                            </Button>

                            <Button
                                type="button"
                                variant="secondary"
                                disabled={submitting}
                                onClick={() => {
                                    const current = student;
                                    onClose();
                                    setResetTarget(current);
                                }}
                            >
                                <RiKey2Line data-icon="inline-start" />
                                Reset Kata Sandi
                            </Button>

                            {student.status !== 'aktif' ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusUpdate('aktif')}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Aktifkan Siswa'}
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={submitting}
                                    onClick={() =>
                                        handleStatusUpdate('nonaktif')
                                    }
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Nonaktifkan Siswa'}
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>

        <ResetAccountPasswordModal
            open={Boolean(resetTarget)}
            targetName={resetTarget?.name ?? ''}
            username={resetTarget?.username ?? resetTarget?.student_number}
            actionUrl={
                resetTarget ? resetStudentPassword.url(resetTarget.id) : null
            }
            onClose={() => setResetTarget(null)}
        />
        </>
    );
}
