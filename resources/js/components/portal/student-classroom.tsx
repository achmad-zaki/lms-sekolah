import { Head, Link, router } from '@inertiajs/react';
import {
    RiArrowLeftLine,
    RiCheckboxCircleLine,
    RiPlayLine,
} from '@remixicon/react';
import { useState } from 'react';
import { PortalEmptyState } from '@/components/portal/empty-state';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import { index as mataPelajaranIndex } from '@/routes/siswa/mata-pelajaran';
import { toggleSelesai as toggleMateriComplete } from '@/routes/siswa/materi';
import {
    show as showAttempt,
    store as startQuiz,
} from '@/routes/siswa/pengerjaan-kuis';
import { store as submitAnswer } from '@/routes/siswa/pengumpulan-tugas';

type ClassroomTab = 'ringkasan' | 'materi' | 'tugas' | 'ujian' | 'nilai';

export interface StudentClassroomProps {
    classroom: {
        id: number;
        kelas: { nama_kelas: string };
        mata_pelajaran: { nama_mapel: string; kode_mapel?: string };
        guru: { nama_lengkap: string };
    };
    materials: {
        id: number;
        judul: string;
        deskripsi: string | null;
        tautan_eksternal: string | null;
        is_completed?: boolean;
    }[];
    tasks: {
        id: number;
        judul: string;
        instruksi: string | null;
        batas_pengumpulan_label: string;
        nilai_maksimal: number;
        can_submit: boolean;
        pengumpulan_tugas: {
            id: number;
            catatan_siswa: string | null;
            status: string;
            nilai: string | null;
            umpan_balik: string | null;
        }[];
    }[];
    quizzes: {
        id: number;
        judul: string;
        kategori?: string;
        durasi_menit?: number;
        soal_count?: number;
        pengerjaan_kuis: {
            id: number;
            percobaan_ke: number;
            status?: string;
            nilai_akhir: string | null;
        }[];
    }[];
    attendance: {
        id: number;
        status: string;
        sesi_absensi: { tanggal: string };
    }[];
}

export function StudentClassroom({
    classroom,
    materials,
    tasks,
    quizzes,
    attendance,
}: StudentClassroomProps) {
    const [activeTab, setActiveTab] = useState<ClassroomTab>('ringkasan');
    const [taskDrafts, setTaskDrafts] = useState<Record<number, string>>({});
    const [taskErrors, setTaskErrors] = useState<Record<number, string>>({});

    const title = `${classroom.mata_pelajaran.nama_mapel} · ${classroom.kelas.nama_kelas}`;

    const completedMateriCount = materials.filter((m) => m.is_completed).length;
    const submittedTaskCount = tasks.filter(
        (t) => t.pengumpulan_tugas.length > 0,
    ).length;

    const gradeRows = [
        ...tasks
            .filter((t) => t.pengumpulan_tugas[0]?.nilai !== null && t.pengumpulan_tugas[0]?.nilai !== undefined)
            .map((t) => ({
                id: `t-${t.id}`,
                jenis: 'Tugas',
                judul: t.judul,
                nilai: t.pengumpulan_tugas[0].nilai,
                umpan_balik: t.pengumpulan_tugas[0].umpan_balik,
            })),
        ...quizzes
            .flatMap((q) =>
                q.pengerjaan_kuis
                    .filter((a) => a.nilai_akhir !== null)
                    .map((a) => ({
                        id: `q-${a.id}`,
                        jenis: q.kategori === 'ujian' ? 'Ujian' : 'Kuis',
                        judul: `${q.judul} (Percobaan ${a.percobaan_ke})`,
                        nilai: a.nilai_akhir,
                        umpan_balik: null,
                    })),
            ),
    ];

    const submitTask = (taskId: number) => {
        const text = (taskDrafts[taskId] ?? '').trim();
        router.post(
            submitAnswer.url(taskId),
            { catatan_siswa: text },
            {
                preserveScroll: true,
                onError: (errs) => {
                    setTaskErrors((prev) => ({
                        ...prev,
                        [taskId]: errs.catatan_siswa ?? 'Gagal mengirim jawaban.',
                    }));
                },
                onSuccess: () => {
                    setTaskErrors((prev) => {
                        const next = { ...prev };
                        delete next[taskId];

                        return next;
                    });
                },
            },
        );
    };

    return (
        <StudentLayout title={title} activeNav="mata-pelajaran">
            <Head title={title} />

            <div className="flex flex-col gap-4 lg:gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={mataPelajaranIndex.url()}>
                            <RiArrowLeftLine data-icon="inline-start" />
                            Daftar Mata Pelajaran
                        </Link>
                    </Button>
                    <p className="text-xs text-ink-muted">
                        Pengajar:{' '}
                        <span className="font-semibold text-ink">
                            {classroom.guru.nama_lengkap}
                        </span>
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Tab detail mata pelajaran"
                    className="flex flex-wrap gap-1.5 rounded-2xl border border-border-subtle bg-card p-2"
                >
                    {(
                        [
                            ['ringkasan', 'Ringkasan'],
                            ['materi', `Materi (${materials.length})`],
                            ['tugas', `Tugas (${tasks.length})`],
                            ['ujian', `Kuis & Ujian (${quizzes.length})`],
                            ['nilai', `Nilai (${gradeRows.length})`],
                        ] as const
                    ).map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === key}
                            onClick={() => setActiveTab(key)}
                            className={cn(
                                'min-h-11 rounded-xl px-4 text-xs font-semibold transition-colors',
                                activeTab === key
                                    ? 'bg-brand text-white'
                                    : 'text-ink-muted hover:bg-shell hover:text-ink',
                            )}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {activeTab === 'ringkasan' && (
                    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <article className="rounded-[20px] border border-border-subtle bg-card p-5">
                            <p className="text-xs text-ink-muted">
                                Materi Dipelajari
                            </p>
                            <p className="mt-2 text-2xl font-bold text-ink tabular-nums">
                                {completedMateriCount} / {materials.length}
                            </p>
                        </article>
                        <article className="rounded-[20px] border border-border-subtle bg-card p-5">
                            <p className="text-xs text-ink-muted">
                                Tugas Dikumpulkan
                            </p>
                            <p className="mt-2 text-2xl font-bold text-ink tabular-nums">
                                {submittedTaskCount} / {tasks.length}
                            </p>
                        </article>
                        <article className="rounded-[20px] border border-border-subtle bg-card p-5">
                            <p className="text-xs text-ink-muted">
                                Catatan Kehadiran Kelas
                            </p>
                            <p className="mt-2 text-2xl font-bold text-ink tabular-nums">
                                {attendance.length} sesi
                            </p>
                        </article>
                    </section>
                )}

                {activeTab === 'materi' && (
                    <section className="space-y-3">
                        {materials.length === 0 ? (
                            <div className="rounded-2xl border border-border-subtle bg-card p-5">
                                <PortalEmptyState
                                    className="mt-0"
                                    title="Belum ada materi yang diterbitkan."
                                    description="Materi pembelajaran dari guru akan muncul di sini."
                                />
                            </div>
                        ) : (
                            materials.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-card p-5 sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <h2 className="text-base font-bold text-ink">
                                            {item.judul}
                                        </h2>
                                        {item.deskripsi && (
                                            <p className="mt-1 text-sm whitespace-pre-wrap text-ink-muted">
                                                {item.deskripsi}
                                            </p>
                                        )}
                                        {item.tautan_eksternal && (
                                            <a
                                                href={item.tautan_eksternal}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-2 inline-flex min-h-11 items-center text-xs font-semibold text-brand-hover underline"
                                            >
                                                Buka Tautan Materi
                                            </a>
                                        )}
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant={
                                            item.is_completed
                                                ? 'secondary'
                                                : 'default'
                                        }
                                        className="min-h-11 shrink-0"
                                        onClick={() =>
                                            router.post(
                                                toggleMateriComplete.url(
                                                    item.id,
                                                ),
                                                {},
                                                { preserveScroll: true },
                                            )
                                        }
                                    >
                                        <RiCheckboxCircleLine data-icon="inline-start" />
                                        {item.is_completed
                                            ? 'Selesai Dipelajari'
                                            : 'Tandai Selesai'}
                                    </Button>
                                </article>
                            ))
                        )}
                    </section>
                )}

                {activeTab === 'tugas' && (
                    <section className="space-y-3">
                        {tasks.length === 0 ? (
                            <div className="rounded-2xl border border-border-subtle bg-card p-5">
                                <PortalEmptyState
                                    className="mt-0"
                                    title="Belum ada tugas."
                                    description="Tugas dari guru untuk mata pelajaran ini akan muncul di sini."
                                />
                            </div>
                        ) : (
                            tasks.map((task) => {
                                const submission = task.pengumpulan_tugas[0];

                                return (
                                    <article
                                        key={task.id}
                                        className="space-y-3 rounded-2xl border border-border-subtle bg-card p-5"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h2 className="text-base font-bold text-ink">
                                                {task.judul}
                                            </h2>
                                            <span className="text-xs text-ink-muted tabular-nums">
                                                Batas:{' '}
                                                {task.batas_pengumpulan_label}
                                            </span>
                                        </div>
                                        {task.instruksi && (
                                            <p className="text-sm whitespace-pre-wrap text-ink-muted">
                                                {task.instruksi}
                                            </p>
                                        )}
                                        {submission ? (
                                            <div className="rounded-xl bg-shell p-3.5 text-xs">
                                                <p className="font-semibold text-ink">
                                                    Status: {submission.status}
                                                    {submission.nilai !== null
                                                        ? ` · Nilai: ${submission.nilai}/${task.nilai_maksimal}`
                                                        : ''}
                                                </p>
                                                {submission.catatan_siswa && (
                                                    <p className="mt-1 text-ink-muted">
                                                        {
                                                            submission.catatan_siswa
                                                        }
                                                    </p>
                                                )}
                                                {submission.umpan_balik && (
                                                    <p className="mt-1 text-brand-hover">
                                                        Feedback:{' '}
                                                        {submission.umpan_balik}
                                                    </p>
                                                )}
                                            </div>
                                        ) : task.can_submit ? (
                                            <div className="space-y-2">
                                                <Textarea
                                                    rows={3}
                                                    value={
                                                        taskDrafts[task.id] ??
                                                        ''
                                                    }
                                                    onChange={(event) =>
                                                        setTaskDrafts(
                                                            (prev) => ({
                                                                ...prev,
                                                                [task.id]:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    placeholder="Tulis jawaban tugas..."
                                                />
                                                {taskErrors[task.id] && (
                                                    <FieldError>
                                                        {taskErrors[task.id]}
                                                    </FieldError>
                                                )}
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() =>
                                                        submitTask(task.id)
                                                    }
                                                >
                                                    Kumpulkan Jawaban
                                                </Button>
                                            </div>
                                        ) : (
                                            <p className="text-xs text-ink-muted">
                                                Batas pengumpulan sudah lewat.
                                            </p>
                                        )}
                                    </article>
                                );
                            })
                        )}
                    </section>
                )}

                {activeTab === 'ujian' && (
                    <section className="space-y-3">
                        {quizzes.length === 0 ? (
                            <div className="rounded-2xl border border-border-subtle bg-card p-5">
                                <PortalEmptyState
                                    className="mt-0"
                                    title="Belum ada kuis atau ujian."
                                    description="Kuis dan ujian yang dipublikasikan guru akan muncul di sini."
                                />
                            </div>
                        ) : (
                            quizzes.map((quiz) => {
                                const ongoing = quiz.pengerjaan_kuis.find(
                                    (a) => a.status === 'sedang_mengerjakan',
                                );

                                return (
                                    <article
                                        key={quiz.id}
                                        className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-card p-5 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <h2 className="text-base font-bold text-ink">
                                                {quiz.judul}
                                            </h2>
                                            <p className="mt-1 text-xs text-ink-muted tabular-nums">
                                                {quiz.durasi_menit ?? 15} menit
                                                · {quiz.soal_count ?? 0} soal
                                            </p>
                                        </div>
                                        {ongoing ? (
                                            <Button size="sm" asChild>
                                                <Link
                                                    href={showAttempt.url(
                                                        ongoing.id,
                                                    )}
                                                >
                                                    <RiPlayLine data-icon="inline-start" />
                                                    Lanjutkan
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    router.post(
                                                        startQuiz.url(quiz.id),
                                                    )
                                                }
                                            >
                                                <RiPlayLine data-icon="inline-start" />
                                                Mulai Kuis
                                            </Button>
                                        )}
                                    </article>
                                );
                            })
                        )}
                    </section>
                )}

                {activeTab === 'nilai' && (
                    <section className="rounded-2xl border border-border-subtle bg-card p-5">
                        {gradeRows.length === 0 ? (
                            <PortalEmptyState
                                className="mt-0"
                                title="Belum ada nilai yang dipublikasikan."
                                description="Nilai tugas, kuis, dan ujian pada mata pelajaran ini akan tampil di sini."
                            />
                        ) : (
                            <ul className="space-y-2.5">
                                {gradeRows.map((row) => (
                                    <li
                                        key={row.id}
                                        className="flex items-center justify-between gap-3 rounded-xl bg-shell px-4 py-3 text-sm"
                                    >
                                        <div>
                                            <span className="text-xs font-semibold text-ink-muted">
                                                {row.jenis}
                                            </span>
                                            <p className="font-semibold text-ink">
                                                {row.judul}
                                            </p>
                                            {row.umpan_balik && (
                                                <p className="mt-0.5 text-xs text-ink-muted">
                                                    {row.umpan_balik}
                                                </p>
                                            )}
                                        </div>
                                        <span className="text-base font-bold text-brand-hover tabular-nums">
                                            {row.nilai}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                )}
            </div>
        </StudentLayout>
    );
}
