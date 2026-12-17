import { Head, Link } from '@inertiajs/react';
import { StudentDashboard } from '@/components/portal/student-dashboard';
import { logout } from '@/routes';
import { show as guruClass } from '@/routes/guru/kelas';
import { show as siswaClass } from '@/routes/siswa/kelas';
import type { StudentDashboardData } from '@/types';

export interface Teaching {
    id: number;
    kelas: { nama_kelas: string };
    mata_pelajaran: { nama_mapel: string };
    guru: { nama_lengkap: string };
}

export default function Portal({
    role,
    classes,
    announcements,
    studentDashboard = null,
}: {
    role: 'guru' | 'siswa';
    classes: (Teaching & {
        jadwal_pelajaran: {
            hari: string;
            jam_mulai: string;
            jam_selesai: string;
            ruangan: string | null;
        }[];
    })[];
    announcements: { id: number; judul: string; isi: string }[];
    studentDashboard?: StudentDashboardData | null;
}) {
    if (role === 'siswa' && studentDashboard) {
        return <StudentDashboard dashboard={studentDashboard} />;
    }

    const title = role === 'guru' ? 'Portal Guru' : 'Portal Siswa';
    const classroom = role === 'guru' ? guruClass : siswaClass;

    return (
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
            <Head title={title} />
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold">{title}</h1>
                <Link
                    {...logout()}
                    as="button"
                    className="min-h-11 px-3 underline"
                >
                    Keluar
                </Link>
            </header>
            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Kelas dan jadwal</h2>
                {classes.length === 0 && (
                    <p>Belum ada kelas untuk akun Anda pada semester aktif.</p>
                )}
                <ul className="grid gap-3 sm:grid-cols-2">
                    {classes.map((item) => (
                        <li
                            key={item.id}
                            className="rounded-xl border bg-card p-4"
                        >
                            <Link
                                href={classroom.url(item.id)}
                                className="inline-flex min-h-11 items-center font-semibold underline"
                            >
                                {item.mata_pelajaran.nama_mapel} ·{' '}
                                {item.kelas.nama_kelas}
                            </Link>
                            <p>{item.guru.nama_lengkap}</p>
                            <ul className="mt-2 space-y-1 text-sm">
                                {item.jadwal_pelajaran.map((slot) => (
                                    <li key={`${slot.hari}-${slot.jam_mulai}`}>
                                        {slot.hari} {slot.jam_mulai.slice(0, 5)}
                                        –{slot.jam_selesai.slice(0, 5)}
                                        {slot.ruangan && ` · ${slot.ruangan}`}
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            </section>
            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Pengumuman</h2>
                {announcements.length === 0 && <p>Belum ada pengumuman.</p>}
                {announcements.map((item) => (
                    <article
                        key={item.id}
                        className="rounded-xl border bg-card p-4"
                    >
                        <h3 className="font-semibold">{item.judul}</h3>
                        <p className="whitespace-pre-wrap">{item.isi}</p>
                    </article>
                ))}
            </section>
        </main>
    );
}
