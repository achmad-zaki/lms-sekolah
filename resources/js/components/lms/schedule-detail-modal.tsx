import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { ScheduleRow } from '@/types';

interface ScheduleDetailModalProps {
    schedule: ScheduleRow | null;
    onClose: () => void;
}

export function ScheduleDetailModal({
    schedule,
    onClose,
}: ScheduleDetailModalProps) {
    return (
        <Dialog
            open={Boolean(schedule)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {schedule && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{schedule.mapel_nama}</DialogTitle>
                            <DialogDescription>
                                Kelas {schedule.kelas_nama} ·{' '}
                                {schedule.periode_label}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
                            <dl className="grid grid-cols-2 gap-3 text-sm">
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Hari
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {schedule.hari_label}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Waktu
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {schedule.jam_mulai} -{' '}
                                        {schedule.jam_selesai}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Ruangan
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {schedule.ruangan || '-'}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Kode Mapel
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {schedule.mapel_kode}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Guru Pengampu
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {schedule.guru_nama}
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
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
