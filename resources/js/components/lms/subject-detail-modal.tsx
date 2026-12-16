import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateSubject } from '@/actions/App/Http/Controllers/Admin/MataPelajaranController';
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
import type { SubjectRow } from '@/types';

interface SubjectDetailModalProps {
    subject: SubjectRow | null;
    onClose: () => void;
}

export function SubjectDetailModal({
    subject,
    onClose,
}: SubjectDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handleStatusToggle = (nextActive: boolean) => {
        if (!subject) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateSubject.url(subject.id),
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
            open={Boolean(subject)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {subject && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{subject.nama_mapel}</DialogTitle>
                            <DialogDescription className="tabular-nums">
                                Kode {subject.kode_mapel}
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
                                                subject.is_aktif
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={subject.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Kelompok
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink">
                                        {subject.kelompok_label}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Nilai KKM
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {subject.kkm}
                                    </dd>
                                </div>
                            </dl>

                            {subject.deskripsi && (
                                <p className="text-xs text-ink-muted">
                                    Deskripsi:{' '}
                                    <span className="font-medium text-ink">
                                        {subject.deskripsi}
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

                            {!subject.is_aktif ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusToggle(true)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Aktifkan Mapel'}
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
                                        : 'Nonaktifkan Mapel'}
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
