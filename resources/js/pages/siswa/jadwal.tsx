import { Head, Link } from '@inertiajs/react';
import {
    RiCalendarScheduleLine,
    RiMapPinLine,
    RiTimeLine,
    RiUserLine,
} from '@remixicon/react';
import { useMemo, useState } from 'react';
import { PortalEmptyState } from '@/components/portal/empty-state';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import { show as siswaClass } from '@/routes/siswa/kelas';

interface ScheduleSlot {
    id: number;
    pengajaran_id: number;
    hari: string;
    hari_label: string;
    jam_mulai: string;
    jam_selesai: string;
    ruangan: string | null;
    mapel: string;
    kode_mapel: string;
    kelas_nama: string;
    guru: string;
    sedang_berlangsung: boolean;
}

const DAYS = [
    { key: 'senin', label: 'Senin' },
    { key: 'selasa', label: 'Selasa' },
    { key: 'rabu', label: 'Rabu' },
    { key: 'kamis', label: 'Kamis' },
    { key: 'jumat', label: 'Jumat' },
    { key: 'sabtu', label: 'Sabtu' },
] as const;

export default function SiswaJadwal({
    today_day: todayDay,
    today_label: todayLabel,
    current_time: currentTime,
    schedule,
}: {
    today_day: string;
    today_label: string;
    current_time: string;
    schedule: ScheduleSlot[];
}) {
    const [viewMode, setViewMode] = useState<'harian' | 'mingguan'>('harian');
    const [selectedDay, setSelectedDay] = useState<string>(
        DAYS.some((d) => d.key === todayDay) ? todayDay : 'senin',
    );

    const dailySlots = useMemo(
        () => schedule.filter((slot) => slot.hari === selectedDay),
        [schedule, selectedDay],
    );

    const ongoingCount = useMemo(
        () => schedule.filter((slot) => slot.sedang_berlangsung).length,
        [schedule],
    );

    return (
        <StudentLayout title="Jadwal Pelajaran" activeNav="jadwal">
            <Head title="Jadwal Pelajaran" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="flex flex-col justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-xs font-medium text-ink-muted">
                            {todayLabel} · Pukul {currentTime} WIB
                        </p>
                        <h2 className="mt-1 text-lg font-bold text-ink">
                            Jadwal Pelajaran Kelas
                        </h2>
                        <p className="text-xs text-ink-muted">
                            {ongoingCount > 0
                                ? `${ongoingCount} mata pelajaran sedang berlangsung saat ini.`
                                : 'Pantau jadwal harian dan mingguan mata pelajaran Anda.'}
                        </p>
                    </div>

                    <div
                        role="tablist"
                        aria-label="Mode tampilan jadwal"
                        className="inline-flex rounded-xl bg-shell p-1"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={viewMode === 'harian'}
                            onClick={() => setViewMode('harian')}
                            className={cn(
                                'min-h-11 rounded-lg px-4 text-xs font-semibold transition-colors',
                                viewMode === 'harian'
                                    ? 'bg-card text-ink shadow-xs'
                                    : 'text-ink-muted hover:text-ink',
                            )}
                        >
                            Tampilan Harian
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={viewMode === 'mingguan'}
                            onClick={() => setViewMode('mingguan')}
                            className={cn(
                                'min-h-11 rounded-lg px-4 text-xs font-semibold transition-colors',
                                viewMode === 'mingguan'
                                    ? 'bg-card text-ink shadow-xs'
                                    : 'text-ink-muted hover:text-ink',
                            )}
                        >
                            Tampilan Mingguan
                        </button>
                    </div>
                </section>

                {viewMode === 'harian' ? (
                    <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="flex flex-wrap gap-2">
                            {DAYS.map((day) => {
                                const isToday = day.key === todayDay;

                                return (
                                    <button
                                        key={day.key}
                                        type="button"
                                        onClick={() => setSelectedDay(day.key)}
                                        className={cn(
                                            'inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors',
                                            selectedDay === day.key
                                                ? 'bg-brand text-white'
                                                : 'bg-shell text-ink-muted hover:bg-canvas hover:text-ink',
                                        )}
                                    >
                                        <span>{day.label}</span>
                                        {isToday && (
                                            <span
                                                className={cn(
                                                    'rounded px-1.5 py-0.5 text-[10px]',
                                                    selectedDay === day.key
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-brand-soft text-brand-hover',
                                                )}
                                            >
                                                Hari ini
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {dailySlots.length === 0 ? (
                            <PortalEmptyState
                                title={`Tidak ada jadwal pelajaran pada hari ${DAYS.find((d) => d.key === selectedDay)?.label ?? ''}.`}
                                description="Pilih hari lain atau lihat tampilan mingguan untuk seluruh jadwal."
                            />
                        ) : (
                            <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                                {dailySlots.map((slot) => (
                                    <li key={slot.id}>
                                        <Link
                                            href={siswaClass.url(
                                                slot.pengajaran_id,
                                            )}
                                            className={cn(
                                                'flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors',
                                                slot.sedang_berlangsung
                                                    ? 'border-brand bg-brand-tint'
                                                    : 'border-border-subtle bg-shell/60 hover:border-brand',
                                            )}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <span className="font-mono text-[11px] font-semibold text-ink-muted">
                                                        {slot.kode_mapel} ·{' '}
                                                        {slot.kelas_nama}
                                                    </span>
                                                    <h3 className="mt-1 text-base font-bold text-ink">
                                                        {slot.mapel}
                                                    </h3>
                                                </div>
                                                {slot.sedang_berlangsung && (
                                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">
                                                        Sedang Berlangsung
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                                                <span className="inline-flex items-center gap-1.5 font-semibold text-brand-hover tabular-nums">
                                                    <RiTimeLine
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    {slot.jam_mulai}–
                                                    {slot.jam_selesai} WIB
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <RiUserLine
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    {slot.guru}
                                                </span>
                                                {slot.ruangan && (
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <RiMapPinLine
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        {slot.ruangan}
                                                    </span>
                                                )}
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                ) : (
                    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {DAYS.map((day) => {
                            const slots = schedule.filter(
                                (slot) => slot.hari === day.key,
                            );
                            const isToday = day.key === todayDay;

                            return (
                                <article
                                    key={day.key}
                                    className={cn(
                                        'flex flex-col rounded-[20px] border bg-card p-5',
                                        isToday
                                            ? 'border-brand'
                                            : 'border-border-subtle',
                                    )}
                                >
                                    <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
                                        <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                                            <RiCalendarScheduleLine
                                                className="size-4 text-brand"
                                                aria-hidden="true"
                                            />
                                            {day.label}
                                        </h3>
                                        {isToday && (
                                            <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-hover">
                                                Hari Ini
                                            </span>
                                        )}
                                    </div>

                                    {slots.length === 0 ? (
                                        <PortalEmptyState
                                            className="mt-3 py-6"
                                            title="Tidak ada jadwal."
                                            description="Belum ada mata pelajaran terjadwal pada hari ini."
                                        />
                                    ) : (
                                        <ul className="mt-3 flex flex-col gap-2.5">
                                            {slots.map((slot) => (
                                                <li key={slot.id}>
                                                    <Link
                                                        href={siswaClass.url(
                                                            slot.pengajaran_id,
                                                        )}
                                                        className={cn(
                                                            'block rounded-xl border p-3 transition-colors',
                                                            slot.sedang_berlangsung
                                                                ? 'border-brand bg-brand-tint'
                                                                : 'border-border-subtle bg-shell/60 hover:border-brand',
                                                        )}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="text-xs font-semibold text-brand-hover tabular-nums">
                                                                {slot.jam_mulai}
                                                                –
                                                                {
                                                                    slot.jam_selesai
                                                                }
                                                            </span>
                                                            {slot.sedang_berlangsung && (
                                                                <span className="rounded bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                                    Aktif
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="mt-1 text-sm font-semibold text-ink">
                                                            {slot.mapel}
                                                        </p>
                                                        <p className="text-xs text-ink-muted">
                                                            {slot.guru}
                                                            {slot.ruangan
                                                                ? ` · ${slot.ruangan}`
                                                                : ''}
                                                        </p>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </article>
                            );
                        })}
                    </section>
                )}
            </div>
        </StudentLayout>
    );
}
