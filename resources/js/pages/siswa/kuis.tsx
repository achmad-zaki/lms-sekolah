import { Head, Link, router } from '@inertiajs/react';
import { RiPlayLine, RiTimerLine } from '@remixicon/react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import { index as kuisIndex } from '@/routes/siswa/kuis';
import {
    show as showAttempt,
    store as startAttempt,
} from '@/routes/siswa/pengerjaan-kuis';

interface QuizRow {
    id: number;
    pengajaran_id: number;
    judul: string;
    kategori: 'kuis' | 'ujian';
    deskripsi: string | null;
    mapel: string;
    guru: string;
    durasi_menit: number;
    soal_count: number;
    maksimal_percobaan: number;
    tampilkan_nilai: boolean;
    waktu_mulai_label: string;
    waktu_selesai_label: string;
    status:
        | 'sedang_mengerjakan'
        | 'tersedia'
        | 'akan_datang'
        | 'sudah_dikerjakan'
        | 'selesai';
    can_start: boolean;
    ongoing_attempt_id: number | null;
    attempts: {
        id: number;
        percobaan_ke: number;
        status: string;
        waktu_selesai_label: string | null;
        nilai_akhir: string | null;
    }[];
}

function quizBadge(status: QuizRow['status']) {
    switch (status) {
        case 'sedang_mengerjakan':
            return {
                label: 'Sedang Dikerjakan',
                className: 'bg-accent-soft text-accent-ink',
            };
        case 'tersedia':
            return {
                label: 'Tersedia',
                className: 'bg-brand-soft text-brand-hover',
            };
        case 'akan_datang':
            return {
                label: 'Akan Datang',
                className: 'bg-navy-soft text-navy-ink',
            };
        case 'sudah_dikerjakan':
            return {
                label: 'Sudah Dikerjakan',
                className: 'bg-canvas text-ink',
            };
        default:
            return {
                label: 'Selesai',
                className: 'bg-canvas text-ink-muted',
            };
    }
}

export default function SiswaKuis({
    filters,
    subjects,
    quizzes,
}: {
    filters: { pengajaran_id: number | null; kategori: string };
    subjects: { id: number; nama_mapel: string }[];
    quizzes: QuizRow[];
}) {
    const applyFilters = (next: {
        pengajaran_id?: number | null;
        kategori?: string;
    }) => {
        const query: Record<string, string | number> = {};
        const p =
            next.pengajaran_id !== undefined
                ? next.pengajaran_id
                : filters.pengajaran_id;
        const k = next.kategori !== undefined ? next.kategori : filters.kategori;

        if (p !== null && p > 0) {
            query.pengajaran_id = p;
        }
        if (k && k !== 'semua') {
            query.kategori = k;
        }

        router.get(
            kuisIndex.url({ query }),
            {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <StudentLayout title="Kuis & Ujian" activeNav="kuis">
            <Head title="Kuis & Ujian" />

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
                            {[
                                { key: 'semua', label: 'Semua' },
                                { key: 'kuis', label: 'Kuis' },
                                { key: 'ujian', label: 'Ujian' },
                            ].map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() =>
                                        applyFilters({ kategori: opt.key })
                                    }
                                    className={cn(
                                        'min-h-11 rounded-xl px-4 text-xs font-semibold transition-colors',
                                        filters.kategori === opt.key
                                            ? 'bg-brand text-white'
                                            : 'bg-shell text-ink-muted hover:bg-canvas hover:text-ink',
                                    )}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {quizzes.length === 0 ? (
                        <div className="rounded-2xl bg-shell p-8 text-center">
                            <RiTimerLine
                                className="mx-auto size-8 text-ink-muted"
                                aria-hidden="true"
                            />
                            <p className="mt-2 text-sm font-medium text-ink">
                                Belum ada kuis atau ujian yang dipublikasikan
                            </p>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {quizzes.map((quiz) => {
                                const badge = quizBadge(quiz.status);

                                return (
                                    <li
                                        key={quiz.id}
                                        className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-shell/60 p-4"
                                    >
                                        <div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="rounded-md bg-card px-2 py-0.5 font-semibold text-ink-muted">
                                                        {quiz.mapel}
                                                    </span>
                                                    <span className="rounded-md bg-navy-soft px-2 py-0.5 font-semibold text-navy-ink uppercase">
                                                        {quiz.kategori}
                                                    </span>
                                                </div>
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
                                                {quiz.judul}
                                            </h2>
                                            {quiz.deskripsi && (
                                                <p className="mt-1 text-xs text-ink-muted">
                                                    {quiz.deskripsi}
                                                </p>
                                            )}

                                            <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-card p-3 text-xs">
                                                <div>
                                                    <dt className="text-ink-muted">
                                                        Durasi &amp; Soal
                                                    </dt>
                                                    <dd className="font-semibold text-ink tabular-nums">
                                                        {quiz.durasi_menit} menit
                                                        · {quiz.soal_count} soal
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-ink-muted">
                                                        Percobaan
                                                    </dt>
                                                    <dd className="font-semibold text-ink tabular-nums">
                                                        {quiz.attempts.length}/
                                                        {
                                                            quiz.maksimal_percobaan
                                                        }
                                                    </dd>
                                                </div>
                                                <div className="col-span-2">
                                                    <dt className="text-ink-muted">
                                                        Jadwal
                                                    </dt>
                                                    <dd className="font-medium text-ink tabular-nums">
                                                        {quiz.waktu_mulai_label}{' '}
                                                        –{' '}
                                                        {
                                                            quiz.waktu_selesai_label
                                                        }
                                                    </dd>
                                                </div>
                                            </dl>

                                            {quiz.attempts.length > 0 && (
                                                <div className="mt-3 space-y-1 text-xs">
                                                    {quiz.attempts.map((a) => (
                                                        <div
                                                            key={a.id}
                                                            className="flex items-center justify-between rounded-lg bg-card px-3 py-1.5"
                                                        >
                                                            <span className="text-ink-muted tabular-nums">
                                                                Percobaan{' '}
                                                                {a.percobaan_ke}
                                                            </span>
                                                            <span className="font-semibold text-brand-hover tabular-nums">
                                                                {a.nilai_akhir !==
                                                                null
                                                                    ? `Nilai: ${a.nilai_akhir}`
                                                                    : a.status ===
                                                                        'sedang_mengerjakan'
                                                                      ? 'Sedang berjalan'
                                                                      : 'Terkirim'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                                            <span className="text-xs text-ink-muted">
                                                {quiz.guru}
                                            </span>
                                            {quiz.ongoing_attempt_id ? (
                                                <Button size="sm" asChild>
                                                    <Link
                                                        href={showAttempt.url(
                                                            quiz.ongoing_attempt_id,
                                                        )}
                                                    >
                                                        <RiPlayLine data-icon="inline-start" />
                                                        Lanjutkan
                                                    </Link>
                                                </Button>
                                            ) : quiz.can_start ? (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() =>
                                                        router.post(
                                                            startAttempt.url(
                                                                quiz.id,
                                                            ),
                                                        )
                                                    }
                                                >
                                                    <RiPlayLine data-icon="inline-start" />
                                                    Mulai Kerjakan
                                                </Button>
                                            ) : null}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </StudentLayout>
    );
}
