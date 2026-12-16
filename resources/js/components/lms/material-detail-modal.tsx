import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateMateri } from '@/actions/App/Http/Controllers/Admin/MateriController';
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
import type { MaterialRow } from '@/types';

interface MaterialDetailModalProps {
    material: MaterialRow | null;
    onClose: () => void;
}

export function MaterialDetailModal({
    material,
    onClose,
}: MaterialDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handlePublishToggle = (nextPublished: boolean) => {
        if (!material) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateMateri.url(material.id),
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
            open={Boolean(material)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {material && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{material.judul}</DialogTitle>
                            <DialogDescription>
                                {material.kelas_nama} · {material.mapel_nama}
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
                                                material.is_dipublikasikan
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={material.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Tipe & Urutan
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink tabular-nums">
                                        {material.tipe_label} (#
                                        {material.urutan})
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Guru Pengampu
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {material.guru_nama}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Tanggal Publikasi
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {formatTanggalIndonesia(
                                            material.tanggal_publikasi,
                                        )}
                                    </dd>
                                </div>
                            </dl>

                            {material.deskripsi && (
                                <p className="text-xs text-ink-muted">
                                    Deskripsi:{' '}
                                    <span className="font-medium text-ink">
                                        {material.deskripsi}
                                    </span>
                                </p>
                            )}

                            {material.tautan_eksternal && (
                                <p className="text-xs break-all text-ink-muted">
                                    Tautan:{' '}
                                    <a
                                        href={material.tautan_eksternal}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-medium text-brand underline"
                                    >
                                        {material.tautan_eksternal}
                                    </a>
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

                            {!material.is_dipublikasikan ? (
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
