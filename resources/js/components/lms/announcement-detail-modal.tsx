import { RiEditLine, RiPushpinLine } from '@remixicon/react';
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
import type { AnnouncementRow } from '@/types';

interface AnnouncementDetailModalProps {
    announcement: AnnouncementRow | null;
    onClose: () => void;
    onEdit: (announcement: AnnouncementRow) => void;
}

export function AnnouncementDetailModal({
    announcement,
    onClose,
    onEdit,
}: AnnouncementDetailModalProps) {
    if (!announcement) {
        return null;
    }

    return (
        <Dialog
            open={Boolean(announcement)}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
                <DialogHeader className="shrink-0 px-6 pt-6 pb-4">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <DialogTitle>{announcement.judul}</DialogTitle>
                            <DialogDescription className="mt-1">
                                {announcement.target_label} ·{' '}
                                {announcement.kelas_nama}
                            </DialogDescription>
                        </div>
                        {announcement.is_disematkan ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-ink">
                                <RiPushpinLine className="size-3.5" />
                                Disematkan
                            </span>
                        ) : (
                            <StatusBadge status="aktif" label="Terbit" />
                        )}
                    </div>
                </DialogHeader>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-2">
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 text-sm">
                        <div>
                            <p className="text-xs text-ink-muted">Pembuat</p>
                            <p className="mt-0.5 font-medium text-ink">
                                {announcement.pembuat_nama}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-ink-muted">
                                Waktu Publikasi
                            </p>
                            <p className="mt-0.5 font-medium text-ink">
                                {announcement.tanggal_publikasi
                                    ? `${formatTanggalIndonesia(announcement.tanggal_publikasi)}${announcement.tanggal_publikasi.length >= 16 ? ` · ${announcement.tanggal_publikasi.slice(11, 16)}` : ''}`
                                    : '-'}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl bg-muted/40 p-4">
                        <p className="text-xs text-ink-muted">Isi Pengumuman</p>
                        <p className="mt-1.5 text-sm whitespace-pre-line text-ink">
                            {announcement.isi}
                        </p>
                    </div>
                </div>

                <DialogFooter className="shrink-0 bg-muted/30 px-6 py-4">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Tutup
                    </Button>
                    <Button
                        type="button"
                        onClick={() => {
                            onClose();
                            onEdit(announcement);
                        }}
                    >
                        <RiEditLine className="mr-1.5 size-4" />
                        Edit Pengumuman
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
