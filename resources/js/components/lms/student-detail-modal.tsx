import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateStatus } from '@/actions/App/Http/Controllers/Admin/SiswaController';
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
                                <div className="col-span-2 rounded-xl bg-shell p-3">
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

                        <DialogFooter className="shrink-0 bg-popover px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                            >
                                Tutup
                            </Button>

                            {student.status !== 'active' ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusUpdate('active')}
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
                                        handleStatusUpdate('inactive')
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
    );
}
