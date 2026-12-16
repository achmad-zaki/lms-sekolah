import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updatePengajaran } from '@/actions/App/Http/Controllers/Admin/PengajaranController';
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
import type { TeachingAssignmentRow } from '@/types';

interface TeachingAssignmentDetailModalProps {
    assignment: TeachingAssignmentRow | null;
    onClose: () => void;
}

export function TeachingAssignmentDetailModal({
    assignment,
    onClose,
}: TeachingAssignmentDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handleStatusToggle = (nextActive: boolean) => {
        if (!assignment) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updatePengajaran.url(assignment.id),
            { is_aktif: nextActive },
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
            open={Boolean(assignment)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {assignment && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{assignment.mapel_nama}</DialogTitle>
                            <DialogDescription>
                                Kelas {assignment.kelas_nama} ·{' '}
                                {assignment.periode_label}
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
                                            status={
                                                assignment.is_aktif
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={assignment.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        KKM Berlaku
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink tabular-nums">
                                        {assignment.effective_kkm}
                                        {assignment.kkm === null
                                            ? ' (Default Mapel)'
                                            : ' (Khusus)'}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Guru Pengampu
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {assignment.guru_nama}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Aktivitas Pembelajaran
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {assignment.materi_count} materi ·{' '}
                                        {assignment.tugas_count} tugas ·{' '}
                                        {assignment.kuis_count} kuis
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        <DialogFooter className="shrink-0 bg-popover px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                            >
                                Tutup
                            </Button>

                            {!assignment.is_aktif ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusToggle(true)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Aktifkan Penugasan'}
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={submitting}
                                    onClick={() => handleStatusToggle(false)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Nonaktifkan'}
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
