import { Head, router } from '@inertiajs/react';
import { RiAwardLine, RiDownloadLine } from '@remixicon/react';
import { useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { PortalEmptyState } from '@/components/portal/empty-state';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import {
    index as nilaiIndex,
    pdf as downloadNilaiPdf,
} from '@/routes/siswa/nilai';

interface SubjectAverage {
    pengajaran_id: number;
    kode_mapel: string;
    nama_mapel: string;
    guru: string;
    kkm: number;
    jumlah_nilai: number;
    rata_rata: number | null;
    tuntas: boolean | null;
}

interface GradeItem {
    id: string;
    pengajaran_id: number | null;
    jenis: string;
    judul: string;
    mapel: string;
    nilai: number;
    nilai_maksimal: number;
    feedback: string | null;
    tanggal_label: string;
}

export default function SiswaNilai({
    filters,
    academicYears,
    semesters,
    subjects,
    overallAverage,
    subjectAverages,
    trend,
    items,
}: {
    filters: {
        tahun_ajaran_id: number | null;
        semester_id: number | null;
        pengajaran_id: number | null;
    };
    academicYears: { id: number; nama: string }[];
    semesters: { id: number; tahun_ajaran_id: number; jenis: string }[];
    subjects: { id: number; nama_mapel: string }[];
    overallAverage: number | null;
    subjectAverages: SubjectAverage[];
    trend: { label: string; judul: string; nilai: number }[];
    items: GradeItem[];
}) {
    const [selectedItem, setSelectedItem] = useState<GradeItem | null>(null);

    const buildQuery = (next?: {
        tahun_ajaran_id?: number | null;
        semester_id?: number | null;
        pengajaran_id?: number | null;
    }) => {
        const query: Record<string, number> = {};
        const ta =
            next && next.tahun_ajaran_id !== undefined
                ? next.tahun_ajaran_id
                : filters.tahun_ajaran_id;
        const sem =
            next && next.semester_id !== undefined
                ? next.semester_id
                : filters.semester_id;
        const sub =
            next && next.pengajaran_id !== undefined
                ? next.pengajaran_id
                : filters.pengajaran_id;

        if (ta !== null && ta > 0) {
            query.tahun_ajaran_id = ta;
        }
        if (sem !== null && sem > 0) {
            query.semester_id = sem;
        }
        if (sub !== null && sub > 0) {
            query.pengajaran_id = sub;
        }

        return query;
    };

    const applyFilters = (next: {
        tahun_ajaran_id?: number | null;
        semester_id?: number | null;
        pengajaran_id?: number | null;
    }) => {
        router.get(
            nilaiIndex.url({ query: buildQuery(next) }),
            {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <StudentLayout
            title="Nilai Akademik"
            activeNav="nilai"
            headerAction={
                <Button asChild>
                    <a href={downloadNilaiPdf.url({ query: buildQuery() })}>
                        <RiDownloadLine data-icon="inline-start" />
                        <span>Unduh PDF</span>
                    </a>
                </Button>
            }
        >
            <Head title="Nilai Akademik" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="flex flex-col gap-4 rounded-[20px] border border-border-subtle bg-card p-5 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-xs text-ink-muted">
                            Rata-rata Nilai Terpublikasi
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-3xl font-bold text-ink tabular-nums">
                            <RiAwardLine
                                className="size-7 text-brand"
                                aria-hidden="true"
                            />
                            {overallAverage !== null ? overallAverage : '-'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Select
                            value={
                                filters.tahun_ajaran_id
                                    ? String(filters.tahun_ajaran_id)
                                    : 'all'
                            }
                            onValueChange={(value) =>
                                applyFilters({
                                    tahun_ajaran_id:
                                        value === 'all' ? null : Number(value),
                                })
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter tahun ajaran"
                                className="min-h-11 w-44"
                            >
                                <SelectValue placeholder="Semua Tahun Ajaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">
                                        Semua Tahun Ajaran
                                    </SelectItem>
                                    {academicYears.map((ta) => (
                                        <SelectItem
                                            key={ta.id}
                                            value={String(ta.id)}
                                        >
                                            TA {ta.nama}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

                        <Select
                            value={
                                filters.semester_id
                                    ? String(filters.semester_id)
                                    : 'all'
                            }
                            onValueChange={(value) =>
                                applyFilters({
                                    semester_id:
                                        value === 'all' ? null : Number(value),
                                })
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter semester"
                                className="min-h-11 w-40"
                            >
                                <SelectValue placeholder="Semua Semester" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">
                                        Semua Semester
                                    </SelectItem>
                                    {semesters.map((s) => (
                                        <SelectItem
                                            key={s.id}
                                            value={String(s.id)}
                                        >
                                            Semester {s.jenis}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>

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
                                className="min-h-11 w-52"
                            >
                                <SelectValue placeholder="Semua Mata Pelajaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">
                                        Semua Mata Pelajaran
                                    </SelectItem>
                                    {subjects.map((sub) => (
                                        <SelectItem
                                            key={sub.id}
                                            value={String(sub.id)}
                                        >
                                            {sub.nama_mapel}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <h2 className="text-base font-bold text-ink">
                        Grafik Perkembangan Nilai
                    </h2>
                    {trend.length === 0 ? (
                        <PortalEmptyState
                            title="Belum ada nilai untuk ditampilkan pada grafik."
                            description="Grafik perkembangan nilai akan tampil otomatis setelah tugas atau ujian dinilai."
                        />
                    ) : (
                        <div className="mt-4 h-60 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={trend}
                                    margin={{
                                        top: 10,
                                        right: 12,
                                        left: -20,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--border-subtle)"
                                    />
                                    <XAxis
                                        dataKey="label"
                                        tick={{
                                            fontSize: 11,
                                            fill: 'var(--ink-muted)',
                                        }}
                                    />
                                    <YAxis
                                        domain={[0, 100]}
                                        tick={{
                                            fontSize: 11,
                                            fill: 'var(--ink-muted)',
                                        }}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'var(--card)',
                                            borderColor:
                                                'var(--border-subtle)',
                                            borderRadius: '12px',
                                            color: 'var(--ink)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="nilai"
                                        name="Nilai"
                                        stroke="var(--brand)"
                                        fill="var(--brand-soft)"
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </section>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <section className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-5">
                        <h2 className="text-base font-bold text-ink">
                            Rata-rata per Mata Pelajaran
                        </h2>
                        {subjectAverages.length === 0 ? (
                            <PortalEmptyState
                                title="Belum ada mata pelajaran."
                                description="Rata-rata nilai per mata pelajaran akan tampil di sini."
                            />
                        ) : (
                            <ul className="mt-3 space-y-2.5">
                                {subjectAverages.map((row) => (
                                    <li
                                        key={row.pengajaran_id}
                                        className="flex items-center justify-between gap-3 rounded-xl bg-shell/60 px-3.5 py-2.5 text-sm"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-ink">
                                                {row.nama_mapel}
                                            </p>
                                            <p className="text-xs text-ink-muted tabular-nums">
                                                KKM {row.kkm} ·{' '}
                                                {row.jumlah_nilai} penilaian
                                            </p>
                                        </div>
                                        <span
                                            className={cn(
                                                'shrink-0 rounded-md px-2.5 py-1 text-xs font-bold tabular-nums',
                                                row.tuntas === true
                                                    ? 'bg-brand-soft text-brand-hover'
                                                    : row.tuntas === false
                                                      ? 'bg-danger-soft text-danger'
                                                      : 'bg-canvas text-ink-muted',
                                            )}
                                        >
                                            {row.rata_rata ?? '-'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-7">
                        <h2 className="text-base font-bold text-ink">
                            Rincian Nilai Tugas, Kuis &amp; Ujian
                        </h2>
                        {items.length === 0 ? (
                            <PortalEmptyState
                                title="Belum ada rincian nilai yang dipublikasikan."
                                description="Nilai tugas, kuis, dan ujian yang sudah dinilai guru akan muncul di sini."
                            />
                        ) : (
                            <ul className="mt-3 space-y-2.5">
                                {items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-shell/60 px-3.5 py-2.5 text-sm"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 text-[11px]">
                                                <span className="rounded bg-card px-2 py-0.5 font-semibold text-ink-muted">
                                                    {item.mapel}
                                                </span>
                                                <span className="rounded bg-navy-soft px-2 py-0.5 font-semibold text-navy-ink">
                                                    {item.jenis}
                                                </span>
                                                <span className="text-ink-muted tabular-nums">
                                                    {item.tanggal_label}
                                                </span>
                                            </div>
                                            <p className="mt-1 truncate font-semibold text-ink">
                                                {item.judul}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-base font-bold text-brand-hover tabular-nums">
                                                {item.nilai}/
                                                {item.nilai_maksimal}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setSelectedItem(item)
                                                }
                                            >
                                                Detail
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>

            <Dialog
                open={Boolean(selectedItem)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setSelectedItem(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    {selectedItem && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{selectedItem.judul}</DialogTitle>
                                <DialogDescription>
                                    {selectedItem.mapel} · {selectedItem.jenis}{' '}
                                    · {selectedItem.tanggal_label}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-3 py-2 text-sm">
                                <div className="rounded-xl bg-brand-tint p-4 text-center">
                                    <p className="text-xs font-semibold text-brand-hover">
                                        Nilai Diperoleh
                                    </p>
                                    <p className="mt-1 text-3xl font-bold text-ink tabular-nums">
                                        {selectedItem.nilai} /{' '}
                                        {selectedItem.nilai_maksimal}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-shell p-3.5">
                                    <p className="text-xs font-semibold text-ink-muted">
                                        Catatan / Feedback Guru
                                    </p>
                                    <p className="mt-1 text-ink">
                                        {selectedItem.feedback ||
                                            'Tidak ada catatan tambahan dari guru.'}
                                    </p>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    type="button"
                                    onClick={() => setSelectedItem(null)}
                                >
                                    Tutup
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </StudentLayout>
    );
}
