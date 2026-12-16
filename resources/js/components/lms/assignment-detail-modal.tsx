import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateTugas } from '@/actions/App/Http/Controllers/Admin/TugasController';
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
import type { TaskRow } from '@/types';

interface AssignmentDetailModalProps {
    task: TaskRow | null;
    onClose: () => void;
}

export function AssignmentDetailModal({
    task,
    onClose,
}: AssignmentDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handlePublishToggle = (nextPublished: boolean) => {
        if (!task) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateTugas.url(task.id),
            { is_dipublikasikan: nextPublished },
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
            open={Boolean(task)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {task && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{task.judul}</DialogTitle>
                            <DialogDescription>
                                {task.kelas_nama} · {task.mapel_nama}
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
                                                task.is_dipublikasikan
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={task.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Batas Pengumpulan
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink tabular-nums">
                                        {formatTanggalIndonesia(
                                            task.batas_pengumpulan,
                                        )}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Bobot / Nilai Maks
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {task.bobot_nilai}% /{' '}
                                        {task.nilai_maksimal}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Pengumpulan
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {task.pengumpulan_count} siswa
                                    </dd>
                                </div>
                            </dl>

                            {task.instruksi && (
                                <p className="text-xs text-ink-muted">
                                    Instruksi:{' '}
                                    <span className="font-medium text-ink">
                                        {task.instruksi}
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

                            {!task.is_dipublikasikan ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handlePublishToggle(true)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Terbitkan'}
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={submitting}
                                    onClick={() => handlePublishToggle(false)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Jadikan Draf'}
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
