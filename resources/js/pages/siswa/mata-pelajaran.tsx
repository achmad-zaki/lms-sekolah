import { Head, Link } from '@inertiajs/react';
import { RiArrowRightLine, RiBookOpenLine } from '@remixicon/react';
import { StudentLayout } from '@/layouts/student-layout';
import { show as siswaClass } from '@/routes/siswa/kelas';

interface SubjectCard {
    id: number;
    nama_mapel: string;
    kode_mapel: string;
    kelas_nama: string;
    guru_nama: string;
    kkm: number;
    materi_count: number;
    tugas_count: number;
    kuis_count: number;
    completed_materi: number;
    completed_tugas: number;
    completed_kuis: number;
    progress_percent: number;
}

export default function SiswaMataPelajaran({
    subjects,
}: {
    subjects: SubjectCard[];
}) {
    return (
        <StudentLayout title="Mata Pelajaran" activeNav="mata-pelajaran">
            <Head title="Mata Pelajaran" />

            <div className="flex flex-col gap-4 lg:gap-5">
                {subjects.length === 0 ? (
                    <section className="rounded-[20px] border border-border-subtle bg-card p-8 text-center">
                        <RiBookOpenLine
                            className="mx-auto size-8 text-ink-muted"
                            aria-hidden="true"
                        />
                        <h2 className="mt-2 text-base font-bold text-ink">
                            Belum Ada Mata Pelajaran
                        </h2>
                        <p className="mt-1 text-xs text-ink-muted">
                            Anda belum terdaftar pada kelas dan pengajaran di
                            semester aktif.
                        </p>
                    </section>
                ) : (
                    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {subjects.map((subject) => (
                            <article
                                key={subject.id}
                                className="flex flex-col justify-between gap-4 rounded-[20px] border border-border-subtle bg-card p-5"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-md bg-shell px-2.5 py-1 font-mono text-xs font-semibold text-ink-muted">
                                            {subject.kode_mapel}
                                        </span>
                                        <span className="rounded-md bg-brand-tint px-2.5 py-1 text-xs font-semibold text-brand-hover tabular-nums">
                                            KKM {subject.kkm}
                                        </span>
                                    </div>

                                    <h2 className="mt-3 text-lg font-bold text-ink">
                                        {subject.nama_mapel}
                                    </h2>
                                    <p className="mt-1 text-xs text-ink-muted">
                                        Pengajar: {subject.guru_nama} · Kelas{' '}
                                        {subject.kelas_nama}
                                    </p>

                                    <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                                        <div className="rounded-xl bg-shell p-2.5">
                                            <p className="text-base font-bold text-ink tabular-nums">
                                                {subject.materi_count}
                                            </p>
                                            <p className="text-[11px] text-ink-muted">
                                                Materi
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-shell p-2.5">
                                            <p className="text-base font-bold text-ink tabular-nums">
                                                {subject.tugas_count}
                                            </p>
                                            <p className="text-[11px] text-ink-muted">
                                                Tugas
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-shell p-2.5">
                                            <p className="text-base font-bold text-ink tabular-nums">
                                                {subject.kuis_count}
                                            </p>
                                            <p className="text-[11px] text-ink-muted">
                                                Kuis/Ujian
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <div className="flex items-center justify-between text-xs font-semibold">
                                            <span className="text-ink-muted">
                                                Progres Belajar
                                            </span>
                                            <span className="text-brand-hover tabular-nums">
                                                {subject.progress_percent}%
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-canvas">
                                            <div
                                                className="h-full rounded-full bg-brand transition-all"
                                                style={{
                                                    width: `${subject.progress_percent}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <Link
                                    href={siswaClass.url(subject.id)}
                                    className="inline-flex min-h-11 items-center justify-between rounded-xl bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                                >
                                    <span>Buka Detail Mata Pelajaran</span>
                                    <RiArrowRightLine className="size-4" />
                                </Link>
                            </article>
                        ))}
                    </section>
                )}
            </div>
        </StudentLayout>
    );
}
