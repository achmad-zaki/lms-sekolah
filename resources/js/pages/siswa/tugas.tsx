import { Head, router, useForm } from '@inertiajs/react';
import {
    RiAttachmentLine,
    RiDownloadLine,
    RiFileList3Line,
    RiHistoryLine,
    RiTimeLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import { store as submitTaskAnswer } from '@/routes/siswa/pengumpulan-tugas';
import {
    index as tugasIndex,
    lampiran as downloadTaskAttachment,
} from '@/routes/siswa/tugas';

interface TaskSubmissionHistory {
    id: number;
    catatan_siswa: string | null;
    has_file: boolean;
    file_url: string | null;
    waktu_label: string;
}

interface TaskRow {
    id: number;
    pengajaran_id: number;
    judul: string;
    instruksi: string | null;
    mapel: string;
    guru: string;
    batas_pengumpulan_label: string;
    nilai_maksimal: number;
    izinkan_terlambat: boolean;
    izinkan_pengumpulan_ulang: boolean;
    has_attachment: boolean;
    status: 'belum' | 'dikumpulkan' | 'terlambat' | 'dinilai' | 'revisi';
    can_submit: boolean;
    submission: {
        id: number;
        catatan_siswa: string | null;
        file_url: string | null;
        has_file: boolean;
        waktu_pengumpulan_label: string;
        status: string;
        nilai: string | null;
        umpan_balik: string | null;
        riwayat: TaskSubmissionHistory[];
    } | null;
}

const STATUS_OPTIONS = [
    { key: 'semua', label: 'Semua Status' },
    { key: 'belum', label: 'Belum Dikerjakan' },
    { key: 'dikumpulkan', label: 'Dikumpulkan' },
    { key: 'dinilai', label: 'Sudah Dinilai' },
    { key: 'revisi', label: 'Perlu Revisi' },
    { key: 'terlambat', label: 'Terlambat' },
] as const;

function statusBadge(status: TaskRow['status']) {
    switch (status) {
        case 'dinilai':
            return {
                label: 'Dinilai',
                className: 'bg-brand-soft text-brand-hover',
            };
        case 'dikumpulkan':
            return {
                label: 'Dikumpulkan',
                className: 'bg-navy-soft text-navy-ink',
            };
        case 'revisi':
            return {
                label: 'Perlu Revisi',
                className: 'bg-accent-soft text-accent-ink',
            };
        case 'terlambat':
            return {
                label: 'Terlambat',
                className: 'bg-danger-soft text-danger',
            };
        default:
            return {
                label: 'Belum Dikerjakan',
                className: 'bg-accent-soft text-accent-ink',
            };
    }
}

export default function SiswaTugas({
    filters,
    subjects,
    tasks,
}: {
    filters: { pengajaran_id: number | null; status: string };
    subjects: { id: number; nama_mapel: string }[];
    tasks: TaskRow[];
}) {
    const [activeTask, setActiveTask] = useState<TaskRow | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            catatan_siswa: string;
            file_jawaban: File | null;
        }>({
            catatan_siswa: '',
            file_jawaban: null,
        });

    const applyFilters = (next: {
        pengajaran_id?: number | null;
        status?: string;
    }) => {
        const query: Record<string, string | number> = {};
        const p =
            next.pengajaran_id !== undefined
                ? next.pengajaran_id
                : filters.pengajaran_id;
        const s = next.status !== undefined ? next.status : filters.status;

        if (p !== null && p > 0) {
            query.pengajaran_id = p;
        }
        if (s && s !== 'semua') {
            query.status = s;
        }

        router.get(
            tugasIndex.url({ query }),
            {},
            { preserveState: true, replace: true },
        );
    };

    const openTaskModal = (task: TaskRow) => {
        setActiveTask(task);
        setData({
            catatan_siswa: task.submission?.catatan_siswa ?? '',
            file_jawaban: null,
        });
        clearErrors();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!activeTask) {
            return;
        }

        post(submitTaskAnswer.url(activeTask.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setActiveTask(null);
            },
        });
    };

    return (
        <StudentLayout title="Tugas" activeNav="tugas">
            <Head title="Tugas" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="flex flex-col gap-4 rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <Select
                            value={
                                filters.pengajaran_id
                                    ? String(filters.pengajaran_id)
                                    : 'all'
                            }
                            onValueChange={(value) =>
                                applyFilters({
                                    pengajaran_id:
                                        value === 'all' ? null : Number(value),
                                })
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter mata pelajaran"
                                className="min-h-11 w-full md:w-64"
                            >
                                <SelectValue placeholder="Semua Mata Pelajaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">
                                        Semua Mata Pelajaran
                                    </SelectItem>
                                    {subjects.map((subject) => (
                                        <SelectItem
                                            key={subject.id}
                                            value={String(subject.id)}
                                        >
                                            {subject.nama_mapel}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <div className="flex flex-wrap gap-1.5">
                            {STATUS_OPTIONS.map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() =>
                                        applyFilters({ status: opt.key })
                                    }
                                    className={cn(
                                        'min-h-11 rounded-xl px-3 text-xs font-semibold transition-colors',
                                        filters.status === opt.key
                                            ? 'bg-brand text-white'
                                            : 'bg-shell text-ink-muted hover:bg-canvas hover:text-ink',
                                    )}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="rounded-2xl bg-shell p-8 text-center">
                            <RiFileList3Line
                                className="mx-auto size-8 text-ink-muted"
                                aria-hidden="true"
                            />
                            <p className="mt-2 text-sm font-medium text-ink">
                                Tidak ada tugas untuk filter ini
                            </p>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {tasks.map((task) => {
                                const badge = statusBadge(task.status);

                                return (
                                    <li
                                        key={task.id}
                                        className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-shell/60 p-4"
                                    >
                                        <div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                <span className="rounded-md bg-card px-2 py-0.5 font-semibold text-ink-muted">
                                                    {task.mapel}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'rounded-md px-2 py-0.5 font-semibold',
                                                        badge.className,
                                                    )}
                                                >
                                                    {badge.label}
                                                </span>
                                            </div>

                                            <h2 className="mt-2 text-base font-bold text-ink">
                                                {task.judul}
                                            </h2>
                                            {task.instruksi && (
                                                <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                                                    {task.instruksi}
                                                </p>
                                            )}

                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-muted tabular-nums">
                                                <RiTimeLine
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                Deadline:{' '}
                                                {task.batas_pengumpulan_label}
                                            </p>

                                            {task.submission?.nilai !== null &&
                                                task.submission?.nilai !==
                                                    undefined && (
                                                    <p className="mt-1.5 text-xs font-semibold text-brand-hover tabular-nums">
                                                        Nilai:{' '}
                                                        {task.submission.nilai}/
                                                        {task.nilai_maksimal}
                                                    </p>
                                                )}
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                                            <span className="text-xs text-ink-muted">
                                                {task.guru}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                {task.has_attachment && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="min-h-11"
                                                        asChild
                                                    >
                                                        <a
                                                            href={downloadTaskAttachment.url(
                                                                task.id,
                                                            )}
                                                        >
                                                            <RiDownloadLine data-icon="inline-start" />
                                                            Lampiran
                                                        </a>
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="min-h-11"
                                                    onClick={() =>
                                                        openTaskModal(task)
                                                    }
                                                >
                                                    {task.can_submit
                                                        ? task.submission
                                                            ? 'Kumpulkan Ulang'
                                                            : 'Kerjakan Tugas'
                                                        : 'Lihat Detail'}
                                                </Button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>

            <Dialog
                open={Boolean(activeTask)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setActiveTask(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-xl">
                    {activeTask && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{activeTask.judul}</DialogTitle>
                                <DialogDescription>
                                    {activeTask.mapel} · Batas:{' '}
                                    {activeTask.batas_pengumpulan_label}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="max-h-[70dvh] space-y-4 overflow-y-auto py-1">
                                {activeTask.instruksi && (
                                    <div className="rounded-xl bg-shell p-3.5 text-sm whitespace-pre-wrap text-ink">
                                        {activeTask.instruksi}
                                    </div>
                                )}

                                {activeTask.has_attachment && (
                                    <Button variant="outline" asChild>
                                        <a
                                            href={downloadTaskAttachment.url(
                                                activeTask.id,
                                            )}
                                        >
                                            <RiAttachmentLine data-icon="inline-start" />
                                            Unduh Lampiran Soal
                                        </a>
                                    </Button>
                                )}

                                {activeTask.submission && (
                                    <div className="space-y-2 rounded-xl border border-border-subtle bg-shell/60 p-3.5 text-xs">
                                        <p className="font-semibold text-ink">
                                            Pengumpulan Terakhir (
                                            {
                                                activeTask.submission
                                                    .waktu_pengumpulan_label
                                            }
                                            )
                                        </p>
                                        {activeTask.submission.catatan_siswa && (
                                            <p className="whitespace-pre-wrap text-ink-muted">
                                                {
                                                    activeTask.submission
                                                        .catatan_siswa
                                                }
                                            </p>
                                        )}
                                        {activeTask.submission.file_url && (
                                            <a
                                                href={
                                                    activeTask.submission
                                                        .file_url
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 font-semibold text-brand-hover underline"
                                            >
                                                <RiDownloadLine className="size-3.5" />
                                                Lihat File Jawaban
                                            </a>
                                        )}
                                        {activeTask.submission.nilai !==
                                            null && (
                                            <p className="font-semibold text-brand-hover">
                                                Nilai:{' '}
                                                {activeTask.submission.nilai}/
                                                {activeTask.nilai_maksimal}
                                            </p>
                                        )}
                                        {activeTask.submission.umpan_balik && (
                                            <p className="rounded-lg bg-card p-2 text-ink">
                                                <strong>Catatan Guru:</strong>{' '}
                                                {
                                                    activeTask.submission
                                                        .umpan_balik
                                                }
                                            </p>
                                        )}
                                    </div>
                                )}

                                {activeTask.submission &&
                                    activeTask.submission.riwayat.length >
                                        0 && (
                                        <div className="space-y-2">
                                            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                                                <RiHistoryLine className="size-3.5" />
                                                Riwayat Pengumpulan Sebelumnya
                                            </p>
                                            <ul className="space-y-1.5 text-xs">
                                                {activeTask.submission.riwayat.map(
                                                    (item) => (
                                                        <li
                                                            key={item.id}
                                                            className="rounded-lg bg-shell p-2.5 text-ink-muted"
                                                        >
                                                            <p className="font-medium text-ink">
                                                                {
                                                                    item.waktu_label
                                                                }
                                                            </p>
                                                            {item.catatan_siswa && (
                                                                <p className="mt-1">
                                                                    {
                                                                        item.catatan_siswa
                                                                    }
                                                                </p>
                                                            )}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}

                                {activeTask.can_submit && (
                                    <form
                                        id="task-submit-form"
                                        onSubmit={handleSubmit}
                                        className="space-y-3 border-t border-border-subtle pt-3"
                                    >
                                        <Field
                                            data-invalid={Boolean(
                                                errors.catatan_siswa,
                                            )}
                                        >
                                            <FieldLabel htmlFor="task-answer-text">
                                                Jawaban Teks
                                            </FieldLabel>
                                            <Textarea
                                                id="task-answer-text"
                                                rows={4}
                                                value={data.catatan_siswa}
                                                onChange={(event) => {
                                                    setData(
                                                        'catatan_siswa',
                                                        event.target.value,
                                                    );
                                                    clearErrors(
                                                        'catatan_siswa',
                                                    );
                                                }}
                                                placeholder="Tulis jawaban atau ringkasan tugas Anda di sini..."
                                            />
                                            {errors.catatan_siswa && (
                                                <FieldError>
                                                    {errors.catatan_siswa}
                                                </FieldError>
                                            )}
                                        </Field>

                                        <Field
                                            data-invalid={Boolean(
                                                errors.file_jawaban,
                                            )}
                                        >
                                            <FieldLabel htmlFor="task-answer-file">
                                                Unggah File Jawaban (opsional,
                                                maks 10 MB)
                                            </FieldLabel>
                                            <Input
                                                id="task-answer-file"
                                                type="file"
                                                accept=".pdf,.doc,.docx,.zip,.png,.jpg,.jpeg"
                                                onChange={(event) => {
                                                    setData(
                                                        'file_jawaban',
                                                        event.target
                                                            .files?.[0] ?? null,
                                                    );
                                                    clearErrors('file_jawaban');
                                                }}
                                            />
                                            {errors.file_jawaban && (
                                                <FieldError>
                                                    {errors.file_jawaban}
                                                </FieldError>
                                            )}
                                        </Field>
                                    </form>
                                )}
                            </div>

                            <DialogFooter className="gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setActiveTask(null)}
                                >
                                    Tutup
                                </Button>
                                {activeTask.can_submit && (
                                    <Button
                                        type="submit"
                                        form="task-submit-form"
                                        disabled={processing}
                                    >
                                        {processing && (
                                            <Spinner data-icon="inline-start" />
                                        )}
                                        {activeTask.submission
                                            ? 'Kirim Pengumpulan Ulang'
                                            : 'Kumpulkan Tugas'}
                                    </Button>
                                )}
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </StudentLayout>
    );
}
