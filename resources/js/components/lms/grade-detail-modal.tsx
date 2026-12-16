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
import type { GradeRow } from '@/types';

interface GradeDetailModalProps {
    grade: GradeRow | null;
    onClose: () => void;
}

export function GradeDetailModal({ grade, onClose }: GradeDetailModalProps) {
    return (
        <Dialog
            open={Boolean(grade)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {grade && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{grade.siswa_nama}</DialogTitle>
                            <DialogDescription className="tabular-nums">
                                NIS {grade.siswa_nis} · {grade.kelas_nama}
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
                                                grade.status_key === 'dinilai'
                                                    ? 'aktif'
                                                    : 'pindah'
                                            }
                                            label={grade.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Nilai
                                    </dt>
                                    <dd className="mt-1.5 text-lg font-bold text-ink tabular-nums">
                                        {grade.nilai !== null
                                            ? grade.nilai
                                            : '-'}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Mata Pelajaran
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {grade.mapel_nama}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Tanggal
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {formatTanggalIndonesia(grade.tanggal)}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        {grade.sumber_label}
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {grade.judul}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Dinilai Oleh
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {grade.penilai}
                                    </dd>
                                </div>
                            </dl>

                            {grade.umpan_balik && (
                                <p className="text-xs text-ink-muted">
                                    Catatan / Umpan Balik:{' '}
                                    <span className="font-medium text-ink">
                                        {grade.umpan_balik}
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
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
