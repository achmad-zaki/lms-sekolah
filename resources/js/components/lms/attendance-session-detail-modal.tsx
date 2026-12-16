import { Link } from '@inertiajs/react';
import { RiEditLine, RiUserFollowLine } from '@remixicon/react';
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
import { show as absensiShow } from '@/routes/admin/absensi';
import type { AttendanceSessionRow } from '@/types';

interface AttendanceSessionDetailModalProps {
    session: AttendanceSessionRow | null;
    onClose: () => void;
    onEdit: (session: AttendanceSessionRow) => void;
}

export function AttendanceSessionDetailModal({
    session,
    onClose,
    onEdit,
}: AttendanceSessionDetailModalProps) {
    if (!session) {
        return null;
    }

    return (
        <Dialog
            open={Boolean(session)}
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
                            <DialogTitle>
                                Pertemuan ke-{session.pertemuan_ke}
                            </DialogTitle>
                            <DialogDescription className="mt-1">
                                {session.kelas_nama} · {session.mapel_nama}
                            </DialogDescription>
                        </div>
                        <StatusBadge
                            status={session.is_terbuka ? 'aktif' : 'nonaktif'}
                            label={session.status_label}
                        />
                    </div>
                </DialogHeader>

                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-2">
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 text-sm">
                        <div>
                            <p className="text-xs text-ink-muted">Tanggal</p>
                            <p className="mt-0.5 font-medium text-ink">
                                {formatTanggalIndonesia(session.tanggal)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-ink-muted">
                                Guru Pengampu
                            </p>
                            <p className="mt-0.5 font-medium text-ink">
                                {session.guru_nama}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-ink-muted">Waktu Buka</p>
                            <p className="mt-0.5 font-medium text-ink">
                                {session.waktu_buka
                                    ? `${formatTanggalIndonesia(session.waktu_buka)}${session.waktu_buka.length >= 16 ? ` · ${session.waktu_buka.slice(11, 16)}` : ''}`
                                    : '-'}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-ink-muted">
                                Waktu Tutup
                            </p>
                            <p className="mt-0.5 font-medium text-ink">
                                {session.waktu_tutup
                                    ? `${formatTanggalIndonesia(session.waktu_tutup)}${session.waktu_tutup.length >= 16 ? ` · ${session.waktu_tutup.slice(11, 16)}` : ''}`
                                    : '-'}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-xl bg-muted/40 p-4">
                        <p className="text-xs text-ink-muted">Materi Bahasan</p>
                        <p className="mt-1 text-sm text-ink">
                            {session.materi_bahasan ||
                                'Belum ada materi bahasan.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                        <div className="rounded-lg bg-brand-soft/60 p-3 text-center">
                            <p className="text-[11px] font-medium text-brand-hover">
                                Hadir
                            </p>
                            <p className="mt-1 text-base font-bold text-ink">
                                {session.hadir_count}
                            </p>
                        </div>
                        <div className="rounded-lg bg-accent-soft/60 p-3 text-center">
                            <p className="text-[11px] font-medium text-accent-ink">
                                Izin
                            </p>
                            <p className="mt-1 text-base font-bold text-ink">
                                {session.izin_count}
                            </p>
                        </div>
                        <div className="rounded-lg bg-muted p-3 text-center">
                            <p className="text-[11px] font-medium text-ink-muted">
                                Sakit
                            </p>
                            <p className="mt-1 text-base font-bold text-ink">
                                {session.sakit_count}
                            </p>
                        </div>
                        <div className="rounded-lg bg-danger-soft/60 p-3 text-center">
                            <p className="text-[11px] font-medium text-danger">
                                Alpa
                            </p>
                            <p className="mt-1 text-base font-bold text-ink">
                                {session.alpa_count}
                            </p>
                        </div>
                    </div>
                </div>

                <DialogFooter className="shrink-0 bg-muted/30 px-6 py-4">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Tutup
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                            onClose();
                            onEdit(session);
                        }}
                    >
                        <RiEditLine className="mr-1.5 size-4" />
                        Edit Sesi
                    </Button>
                    <Button asChild>
                        <Link href={absensiShow.url(session.id)}>
                            <RiUserFollowLine className="mr-1.5 size-4" />
                            Kelola Kehadiran
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
