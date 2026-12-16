import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateSemester } from '@/actions/App/Http/Controllers/Admin/SemesterController';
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
import type { SemesterRow } from '@/types';

interface SemesterDetailModalProps {
    semester: SemesterRow | null;
    onClose: () => void;
}

export function SemesterDetailModal({
    semester,
    onClose,
}: SemesterDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handleStatusToggle = (nextActive: boolean) => {
        if (!semester) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateSemester.url(semester.id),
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
            open={Boolean(semester)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {semester && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>
                                Semester {semester.jenis_label}
                            </DialogTitle>
                            <DialogDescription>
                                Tahun Ajaran {semester.tahun_ajaran_nama}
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
                                                semester.is_aktif
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={semester.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Jumlah Kelas
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink tabular-nums">
                                        {semester.kelas_count} kelas
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Tanggal Mulai
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {formatTanggalIndonesia(
                                            semester.tanggal_mulai,
                                        )}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Tanggal Selesai
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {formatTanggalIndonesia(
                                            semester.tanggal_selesai,
                                        )}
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

                            {!semester.is_aktif ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusToggle(true)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Jadikan Aktif'}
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
