import { Head, Link, router } from '@inertiajs/react';
import {
    RiArrowLeftLine,
    RiFlagLine,
    RiSaveLine,
    RiTimeLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { show } from '@/routes/siswa/kelas';
import {
    autosave as autosaveAttempt,
    update as submitAttempt,
} from '@/routes/siswa/pengerjaan-kuis';

interface QuizQuestion {
    id: number;
    tipe: 'pilihan_ganda' | 'benar_salah' | 'esai';
    pertanyaan: string;
    bobot: string;
    pilihan_jawaban: { id: number; label: string; teks_pilihan: string }[];
}

interface SavedAnswer {
    pilihan_jawaban_id: number | null;
    jawaban_esai: string | null;
    is_ragu: boolean;
}

function formatRemaining(ms: number): string {
    if (ms <= 0) {
        return '00:00';
    }

    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (hours > 0) {
        return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Quiz({
    attempt,
    classroom,
    title,
    kategori = 'kuis',
    deskripsi = null,
    open,
    status = 'sedang_mengerjakan',
    deadline,
    deadline_iso: deadlineIso = null,
    score,
    saved_answers: savedAnswers = {},
    questions,
}: {
    attempt: number;
    classroom: number;
    title: string;
    kategori?: string;
    deskripsi?: string | null;
    open: boolean;
    status?: string;
    deadline: string | null;
    deadline_iso?: string | null;
    score: string | null;
    saved_answers?: Record<number, SavedAnswer>;
    questions: QuizQuestion[];
}) {
    const initialChoices: Record<number, number> = {};
    const initialEssays: Record<number, string> = {};
    const initialFlagged: Record<number, boolean> = {};

    for (const [qIdStr, saved] of Object.entries(savedAnswers)) {
        const qId = Number(qIdStr);
        if (saved.pilihan_jawaban_id !== null) {
            initialChoices[qId] = saved.pilihan_jawaban_id;
        }
        if (saved.jawaban_esai !== null) {
            initialEssays[qId] = saved.jawaban_esai;
        }
        if (saved.is_ragu) {
            initialFlagged[qId] = true;
        }
    }

    const [answers, setAnswers] = useState<Record<number, number>>(initialChoices);
    const [essays, setEssays] = useState<Record<number, string>>(initialEssays);
    const [flagged, setFlagged] = useState<Record<number, boolean>>(initialFlagged);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
    const [remainingMs, setRemainingMs] = useState<number>(() =>
        deadlineIso ? Math.max(0, Date.parse(deadlineIso) - Date.now()) : 0,
    );

    useEffect(() => {
        if (!open || !deadlineIso) {
            return;
        }

        const targetMs = Date.parse(deadlineIso);
        const timer = window.setInterval(() => {
            setRemainingMs(Math.max(0, targetMs - Date.now()));
        }, 1000);

        return () => window.clearInterval(timer);
    }, [open, deadlineIso]);

    const saveDraft = useCallback(async () => {
        if (!open) {
            return;
        }

        const csrf =
            document
                .querySelector('meta[name="csrf-token"]')
                ?.getAttribute('content') ?? '';
        const xsrfMatch = document.cookie.match(/XSRF-TOKEN=([^;]+)/);

        try {
            const response = await fetch(autosaveAttempt.url(attempt), {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrf ? { 'X-CSRF-TOKEN': csrf } : {}),
                    ...(xsrfMatch
                        ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrfMatch[1]) }
                        : {}),
                },
                body: JSON.stringify({ answers, essays, flagged }),
            });

            if (response.ok) {
                const body = (await response.json()) as { saved_at?: string };
                if (body.saved_at) {
                    setLastSavedAt(body.saved_at);
                }
            }
        } catch {
            // Silent retry on next interval
        }
    }, [open, attempt, answers, essays, flagged]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const interval = window.setInterval(() => {
            void saveDraft();
        }, 20000);

        return () => window.clearInterval(interval);
    }, [open, saveDraft]);

    const answeredCount = useMemo(
        () =>
            questions.filter((q) =>
                q.tipe === 'esai'
                    ? Boolean((essays[q.id] ?? '').trim())
                    : answers[q.id] !== undefined,
            ).length,
        [questions, answers, essays],
    );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);
        setSubmitError(null);

        router.patch(
            submitAttempt.url(attempt),
            { answers, essays, flagged },
            {
                onError: (errors) => {
                    setSubmitError(
                        errors.answers ??
                            'Pastikan seluruh soal sudah terjawab sebelum mengirim.',
                    );
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <main className="mx-auto max-w-4xl space-y-5 px-4 py-8">
            <Head title={title} />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" size="sm" asChild>
                    <Link href={show.url(classroom)}>
                        <RiArrowLeftLine data-icon="inline-start" />
                        Kembali ke kelas
                    </Link>
                </Button>

                {open && (
                    <div className="flex flex-wrap items-center gap-2">
                        {lastSavedAt && (
                            <span className="text-xs text-ink-muted tabular-nums">
                                Tersimpan otomatis {lastSavedAt}
                            </span>
                        )}
                        <span className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-tint px-3.5 text-sm font-bold text-brand-hover tabular-nums">
                            <RiTimeLine className="size-4" aria-hidden="true" />
                            {deadlineIso ? formatRemaining(remainingMs) : deadline}
                        </span>
                    </div>
                )}
            </div>

            <div className="rounded-[20px] border border-border-subtle bg-card p-5">
                <span className="rounded-md bg-navy-soft px-2 py-0.5 text-[11px] font-semibold text-navy-ink uppercase">
                    {kategori}
                </span>
                <h1 className="mt-2 text-2xl font-bold text-ink">{title}</h1>
                {deskripsi && (
                    <p className="mt-1 text-sm text-ink-muted">{deskripsi}</p>
                )}

                {!open && (
                    <div className="mt-4 rounded-xl bg-shell p-4 text-sm">
                        {score !== null ? (
                            <p className="text-lg font-bold text-brand-hover tabular-nums">
                                Nilai Anda: {score}/100
                            </p>
                        ) : status === 'selesai' ? (
                            <p className="font-medium text-ink">
                                Jawaban telah dikumpulkan dan menunggu penilaian
                                guru.
                            </p>
                        ) : (
                            <p className="font-medium text-ink-muted">
                                Pengerjaan sudah berakhir.
                            </p>
                        )}
                    </div>
                )}
            </div>

            {open && (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="rounded-2xl border border-border-subtle bg-card p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-ink tabular-nums">
                                Terjawab {answeredCount} dari {questions.length}{' '}
                                soal
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => void saveDraft()}
                            >
                                <RiSaveLine data-icon="inline-start" />
                                Simpan Sementara
                            </Button>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {questions.map((q, index) => {
                                const isAnswered =
                                    q.tipe === 'esai'
                                        ? Boolean((essays[q.id] ?? '').trim())
                                        : answers[q.id] !== undefined;
                                const isRagu = Boolean(flagged[q.id]);

                                return (
                                    <a
                                        key={q.id}
                                        href={`#soal-${q.id}`}
                                        className={cn(
                                            'inline-flex size-9 items-center justify-center rounded-lg text-xs font-bold tabular-nums',
                                            isRagu
                                                ? 'bg-accent-soft text-accent-ink'
                                                : isAnswered
                                                  ? 'bg-brand text-white'
                                                  : 'bg-shell text-ink-muted',
                                        )}
                                    >
                                        {index + 1}
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    {questions.map((item, index) => {
                        const isRagu = Boolean(flagged[item.id]);

                        return (
                            <fieldset
                                key={item.id}
                                id={`soal-${item.id}`}
                                className="rounded-2xl border border-border-subtle bg-card p-5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <legend className="text-base font-semibold text-ink">
                                        {index + 1}. {item.pertanyaan}
                                    </legend>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setFlagged((prev) => ({
                                                ...prev,
                                                [item.id]: !prev[item.id],
                                            }))
                                        }
                                        className={cn(
                                            'inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-3 text-xs font-semibold',
                                            isRagu
                                                ? 'bg-accent-soft text-accent-ink'
                                                : 'bg-shell text-ink-muted hover:text-ink',
                                        )}
                                    >
                                        <RiFlagLine className="size-3.5" />
                                        {isRagu ? 'Ditandai Ragu' : 'Ragu-ragu'}
                                    </button>
                                </div>

                                {item.tipe === 'esai' ? (
                                    <div className="mt-3">
                                        <Textarea
                                            rows={4}
                                            value={essays[item.id] ?? ''}
                                            onChange={(event) =>
                                                setEssays((prev) => ({
                                                    ...prev,
                                                    [item.id]:
                                                        event.target.value,
                                                }))
                                            }
                                            placeholder="Tulis jawaban esai Anda di sini..."
                                        />
                                    </div>
                                ) : (
                                    <div className="mt-3 space-y-2">
                                        {item.pilihan_jawaban.map((choice) => (
                                            <label
                                                key={choice.id}
                                                className={cn(
                                                    'flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2 text-sm transition-colors',
                                                    answers[item.id] ===
                                                        choice.id
                                                        ? 'border-brand bg-brand-tint text-ink'
                                                        : 'border-border-subtle bg-shell/60 text-ink hover:border-brand',
                                                )}
                                            >
                                                <input
                                                    type="radio"
                                                    name={`answers[${item.id}]`}
                                                    value={choice.id}
                                                    checked={
                                                        answers[item.id] ===
                                                        choice.id
                                                    }
                                                    onChange={() =>
                                                        setAnswers((prev) => ({
                                                            ...prev,
                                                            [item.id]:
                                                                choice.id,
                                                        }))
                                                    }
                                                />
                                                <span>
                                                    <strong>
                                                        {choice.label}.
                                                    </strong>{' '}
                                                    {choice.teks_pilihan}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </fieldset>
                        );
                    })}

                    {submitError && <FieldError>{submitError}</FieldError>}

                    <div className="flex items-center justify-end gap-3">
                        <Button
                            type="submit"
                            size="lg"
                            disabled={submitting}
                            className="min-h-11"
                        >
                            {submitting
                                ? 'Mengirim jawaban...'
                                : 'Kumpulkan Jawaban Ujian'}
                        </Button>
                    </div>
                </form>
            )}
        </main>
    );
}
