import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateKelas } from '@/actions/App/Http/Controllers/Admin/KelasController';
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
import type { KelasRow } from '@/types';

interface ClassDetailModalProps {
    schoolClass: KelasRow | null;
    onClose: () => void;
}

export function ClassDetailModal({
    schoolClass,
    onClose,
}: ClassDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handleStatusToggle = (nextActive: boolean) => {
        if (!schoolClass) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateKelas.url(schoolClass.id),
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
            open={Boolean(schoolClass)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {schoolClass && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{schoolClass.nama_kelas}</DialogTitle>
                            <DialogDescription className="tabular-nums">
                                Kode {schoolClass.kode_kelas} ·{' '}
                                {schoolClass.tingkat_label}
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
                                                schoolClass.is_aktif
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={schoolClass.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Periode
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink">
                                        {schoolClass.tahun_ajaran_nama} (
                                        {schoolClass.semester_label})
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Jurusan
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {schoolClass.jurusan || '-'}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Kapasitas / Terisi
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {schoolClass.siswa_count} /{' '}
                                        {schoolClass.kapasitas} siswa
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Wali Kelas
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {schoolClass.wali_kelas_nama}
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

                            {!schoolClass.is_aktif ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusToggle(true)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Aktifkan Kelas'}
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
                                        : 'Nonaktifkan Kelas'}
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
