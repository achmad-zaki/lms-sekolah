import { router } from '@inertiajs/react';
import { RiKey2Line } from '@remixicon/react';
import { useState } from 'react';
import {
    resetPassword as resetTeacherPassword,
    update as updateGuru,
} from '@/actions/App/Http/Controllers/Admin/GuruController';
import { ResetAccountPasswordModal } from '@/components/lms/reset-account-password-modal';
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
import type { TeacherRow } from '@/types';

interface TeacherDetailModalProps {
    teacher: TeacherRow | null;
    onClose: () => void;
}

export function TeacherDetailModal({
    teacher,
    onClose,
}: TeacherDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);
    const [resetTarget, setResetTarget] = useState<TeacherRow | null>(null);

    const handleStatusToggle = (nextActive: boolean) => {
        if (!teacher) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateGuru.url(teacher.id),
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
        <>
        <Dialog
            open={Boolean(teacher)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {teacher && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{teacher.nama_lengkap}</DialogTitle>
                            <DialogDescription className="tabular-nums">
                                {teacher.nip
                                    ? `NIP ${teacher.nip}`
                                    : teacher.nuptk
                                      ? `NUPTK ${teacher.nuptk}`
                                      : 'Belum memiliki NIP/NUPTK'}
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
                                                teacher.is_aktif
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={teacher.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Kepegawaian
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink">
                                        {teacher.status_kepegawaian_label}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Bidang Keahlian
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {teacher.bidang_keahlian || '-'}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Pendidikan
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {teacher.pendidikan_terakhir || '-'}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Jenis Kelamin
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink">
                                        {teacher.jenis_kelamin_label}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        No. Telepon
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {teacher.no_telepon || '-'}
                                    </dd>
                                </div>
                                <div className="col-span-2 rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Username Login
                                    </dt>
                                    <dd className="mt-1 font-mono text-xs font-semibold text-ink">
                                        {teacher.username ??
                                            teacher.nip ??
                                            'Belum tersedia'}
                                    </dd>
                                </div>
                            </dl>

                            {teacher.email && (
                                <p className="text-xs text-ink-muted">
                                    Email:{' '}
                                    <span className="font-medium text-ink">
                                        {teacher.email}
                                    </span>
                                </p>
                            )}

                            {teacher.alamat && (
                                <p className="text-xs text-ink-muted">
                                    Alamat:{' '}
                                    <span className="font-medium text-ink">
                                        {teacher.alamat}
                                    </span>
                                </p>
                            )}
                        </div>

                        <DialogFooter className="shrink-0 flex-wrap gap-2 bg-popover px-6 py-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                            >
                                Tutup
                            </Button>

                            <Button
                                type="button"
                                variant="secondary"
                                disabled={submitting}
                                onClick={() => {
                                    const current = teacher;
                                    onClose();
                                    setResetTarget(current);
                                }}
                            >
                                <RiKey2Line data-icon="inline-start" />
                                Reset Kata Sandi
                            </Button>

                            {!teacher.is_aktif ? (
                                <Button
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleStatusToggle(true)}
                                >
                                    {submitting
                                        ? 'Memperbarui...'
                                        : 'Aktifkan Guru'}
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
                                        : 'Nonaktifkan Guru'}
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>

        <ResetAccountPasswordModal
            open={Boolean(resetTarget)}
            targetName={resetTarget?.nama_lengkap ?? ''}
            username={resetTarget?.username ?? resetTarget?.nip}
            actionUrl={
                resetTarget ? resetTeacherPassword.url(resetTarget.id) : null
            }
            onClose={() => setResetTarget(null)}
        />
        </>
    );
}
