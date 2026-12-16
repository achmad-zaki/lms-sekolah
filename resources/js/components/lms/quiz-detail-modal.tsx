import { router } from '@inertiajs/react';
import { useState } from 'react';
import { update as updateKuis } from '@/actions/App/Http/Controllers/Admin/KuisController';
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
import type { QuizRow } from '@/types';

interface QuizDetailModalProps {
    quiz: QuizRow | null;
    onClose: () => void;
}

export function QuizDetailModal({ quiz, onClose }: QuizDetailModalProps) {
    const [submitting, setSubmitting] = useState(false);

    const handlePublishToggle = (nextPublished: boolean) => {
        if (!quiz) {
            return;
        }

        setSubmitting(true);
        router.patch(
            updateKuis.url(quiz.id),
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
            open={Boolean(quiz)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
                {quiz && (
                    <>
                        <DialogHeader className="shrink-0 px-6 py-4">
                            <DialogTitle>{quiz.judul}</DialogTitle>
                            <DialogDescription>
                                {quiz.kelas_nama} · {quiz.mapel_nama}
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
                                                quiz.is_dipublikasikan
                                                    ? 'aktif'
                                                    : 'nonaktif'
                                            }
                                            label={quiz.status_label}
                                        />
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Durasi / Percobaan
                                    </dt>
                                    <dd className="mt-1.5 font-semibold text-ink tabular-nums">
                                        {quiz.durasi_menit} menit · maks{' '}
                                        {quiz.maksimal_percobaan}x
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Soal / Pengerjaan
                                    </dt>
                                    <dd className="mt-1 font-semibold text-ink tabular-nums">
                                        {quiz.soal_count} soal ·{' '}
                                        {quiz.pengerjaan_count} kali
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-shell p-3">
                                    <dt className="text-xs font-medium text-ink-muted">
                                        Periode
                                    </dt>
                                    <dd className="mt-1 text-xs font-semibold text-ink tabular-nums">
                                        {quiz.waktu_mulai
                                            ? formatTanggalIndonesia(
                                                  quiz.waktu_mulai,
                                              )
                                            : '-'}{' '}
                                        s/d{' '}
                                        {quiz.waktu_selesai
                                            ? formatTanggalIndonesia(
                                                  quiz.waktu_selesai,
                                              )
                                            : '-'}
                                    </dd>
                                </div>
                            </dl>

                            {quiz.deskripsi && (
                                <p className="text-xs text-ink-muted">
                                    Deskripsi:{' '}
                                    <span className="font-medium text-ink">
                                        {quiz.deskripsi}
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

                            {!quiz.is_dipublikasikan ? (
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
