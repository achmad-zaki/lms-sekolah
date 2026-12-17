import { Head, Link } from '@inertiajs/react';
import {
    RiBarChartLine,
    RiBook2Line,
    RiFileList3Line,
    RiHistoryLine,
    RiTimerLine,
} from '@remixicon/react';
import { PortalEmptyState } from '@/components/portal/empty-state';
import { StudentLayout } from '@/layouts/student-layout';
import { show as siswaClass } from '@/routes/siswa/kelas';
import { index as materiIndex } from '@/routes/siswa/materi';
import { index as tugasIndex } from '@/routes/siswa/tugas';

export default function SiswaProgres({
    summary,
    bySubject,
    activities,
    pendingMaterials,
    pendingTasks,
}: {
    summary: {
        overall_percent: number;
        materi_done: number;
        materi_total: number;
        tugas_done: number;
        tugas_total: number;
        kuis_done: number;
        kuis_total: number;
    };
    bySubject: {
        id: number;
        nama_mapel: string;
        guru: string;
        materi_done: number;
        materi_total: number;
        tugas_done: number;
        tugas_total: number;
        kuis_done: number;
        kuis_total: number;
        percent: number;
    }[];
    activities: {
        id: string;
        jenis: string;
        judul: string;
        mapel: string;
        waktu_label: string;
    }[];
    pendingMaterials: {
        id: number;
        pengajaran_id: number;
        judul: string;
        mapel: string;
    }[];
    pendingTasks: {
        id: number;
        pengajaran_id: number;
        judul: string;
        mapel: string;
        deadline_label: string;
    }[];
}) {
    return (
        <StudentLayout title="Progres Belajar" activeNav="progres">
            <Head title="Progres Belajar" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <article className="rounded-[20px] border border-brand/35 bg-brand-tint p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-brand-hover">
                                Penyelesaian Total
                            </span>
                            <RiBarChartLine
                                className="size-5 text-brand"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-3 text-3xl font-bold text-ink tabular-nums">
                            {summary.overall_percent}%
                        </p>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-card">
                            <div
                                className="h-full rounded-full bg-brand"
                                style={{ width: `${summary.overall_percent}%` }}
                            />
                        </div>
                    </article>

                    <article className="rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-ink-muted">
                                Materi Dipelajari
                            </span>
                            <RiBook2Line
                                className="size-5 text-brand"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-3 text-3xl font-bold text-ink tabular-nums">
                            {summary.materi_done}/{summary.materi_total}
                        </p>
                    </article>

                    <article className="rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-ink-muted">
                                Tugas Dikumpulkan
                            </span>
                            <RiFileList3Line
                                className="size-5 text-brand"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-3 text-3xl font-bold text-ink tabular-nums">
                            {summary.tugas_done}/{summary.tugas_total}
                        </p>
                    </article>

                    <article className="rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-ink-muted">
                                Ujian &amp; Kuis Selesai
                            </span>
                            <RiTimerLine
                                className="size-5 text-brand"
                                aria-hidden="true"
                            />
                        </div>
                        <p className="mt-3 text-3xl font-bold text-ink tabular-nums">
                            {summary.kuis_done}/{summary.kuis_total}
                        </p>
                    </article>
                </section>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                    <section className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-7">
                        <h2 className="text-base font-bold text-ink">
                            Progres per Mata Pelajaran
                        </h2>
                        {bySubject.length === 0 ? (
                            <PortalEmptyState
                                title="Belum ada mata pelajaran aktif."
                                description="Progres belajar tiap mata pelajaran akan tampil setelah Anda terdaftar di kelas aktif."
                            />
                        ) : (
                            <ul className="mt-4 space-y-4">
                                {bySubject.map((item) => (
                                    <li
                                        key={item.id}
                                        className="rounded-xl bg-shell/60 p-4"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <Link
                                                    href={siswaClass.url(
                                                        item.id,
                                                    )}
                                                    className="text-sm font-bold text-ink hover:text-brand-hover hover:underline"
                                                >
                                                    {item.nama_mapel}
                                                </Link>
                                                <p className="text-xs text-ink-muted">
                                                    {item.guru}
                                                </p>
                                            </div>
                                            <span className="text-sm font-bold text-brand-hover tabular-nums">
                                                {item.percent}%
                                            </span>
                                        </div>
                                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-canvas">
                                            <div
                                                className="h-full rounded-full bg-brand"
                                                style={{
                                                    width: `${item.percent}%`,
                                                }}
                                            />
                                        </div>
                                        <p className="mt-2 text-xs text-ink-muted tabular-nums">
                                            Materi {item.materi_done}/
                                            {item.materi_total} · Tugas{' '}
                                            {item.tugas_done}/{item.tugas_total}{' '}
                                            · Kuis/Ujian {item.kuis_done}/
                                            {item.kuis_total}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <div className="flex flex-col gap-4 lg:col-span-5 lg:gap-5">
                        <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                                <RiHistoryLine
                                    className="size-5 text-brand"
                                    aria-hidden="true"
                                />
                                Riwayat Aktivitas
                            </h2>
                            {activities.length === 0 ? (
                                <PortalEmptyState
                                    title="Belum ada aktivitas pembelajaran tercatat."
                                    description="Materi yang diselesaikan, tugas terkumpul, dan kuis akan tercatat di sini."
                                />
                            ) : (
                                <ul className="mt-3 space-y-2">
                                    {activities.map((act) => (
                                        <li
                                            key={act.id}
                                            className="rounded-xl bg-shell/60 px-3.5 py-2.5 text-xs"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-semibold text-brand-hover">
                                                    {act.jenis}
                                                </span>
                                                <span className="text-ink-muted tabular-nums">
                                                    {act.waktu_label}
                                                </span>
                                            </div>
                                            <p className="mt-1 font-semibold text-ink">
                                                {act.judul}
                                            </p>
                                            <p className="text-ink-muted">
                                                {act.mapel}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                            <h2 className="text-base font-bold text-ink">
                                Belum Diselesaikan
                            </h2>

                            <div className="mt-3 space-y-3">
                                <div>
                                    <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                                        <span>Materi Belum Dipelajari</span>
                                        <Link
                                            href={materiIndex.url()}
                                            className="text-brand-hover underline"
                                        >
                                            Buka Materi
                                        </Link>
                                    </div>
                                    {pendingMaterials.length === 0 ? (
                                        <PortalEmptyState
                                            className="mt-2 py-5"
                                            title="Semua materi sudah dipelajari."
                                        />
                                    ) : (
                                        <ul className="mt-1.5 space-y-1.5 text-xs">
                                            {pendingMaterials.map((m) => (
                                                <li
                                                    key={m.id}
                                                    className="rounded-lg bg-shell px-3 py-2"
                                                >
                                                    <p className="font-semibold text-ink">
                                                        {m.judul}
                                                    </p>
                                                    <p className="text-ink-muted">
                                                        {m.mapel}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div>
                                    <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                                        <span>Tugas Belum Dikumpulkan</span>
                                        <Link
                                            href={tugasIndex.url()}
                                            className="text-brand-hover underline"
                                        >
                                            Buka Tugas
                                        </Link>
                                    </div>
                                    {pendingTasks.length === 0 ? (
                                        <PortalEmptyState
                                            className="mt-2 py-5"
                                            title="Semua tugas sudah dikumpulkan."
                                        />
                                    ) : (
                                        <ul className="mt-1.5 space-y-1.5 text-xs">
                                            {pendingTasks.map((t) => (
                                                <li
                                                    key={t.id}
                                                    className="rounded-lg bg-shell px-3 py-2"
                                                >
                                                    <p className="font-semibold text-ink">
                                                        {t.judul}
                                                    </p>
                                                    <p className="text-ink-muted tabular-nums">
                                                        {t.mapel} ·{' '}
                                                        {t.deadline_label}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
}
