import { useState } from 'react';
import { formatDelta, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { EnrollmentPoint, EnrollmentRange } from '@/types';

interface EnrollmentBarChartProps {
    data: EnrollmentPoint[];
    range: EnrollmentRange;
    onRangeChange: (range: EnrollmentRange) => void;
    onAddStudentClick?: () => void;
    isLoading?: boolean;
}

export function EnrollmentBarChart({
    data,
    range,
    onRangeChange,
    onAddStudentClick,
    isLoading = false,
}: EnrollmentBarChartProps) {
    const peakIndex = data.reduce(
        (bestIdx, item, idx, arr) =>
            item.count > (arr[bestIdx]?.count ?? -1) ? idx : bestIdx,
        0,
    );
    const [selectedKey, setSelectedKey] = useState<string | null>(null);

    const activeIndex = (() => {
        if (data.length === 0) {
            return -1;
        }

        if (selectedKey !== null) {
            const found = data.findIndex((item) => item.key === selectedKey);
            if (found >= 0) {
                return found;
            }
        }

        return peakIndex;
    })();

    const activePoint = activeIndex >= 0 ? data[activeIndex] : null;
    const maxCount = Math.max(...data.map((point) => point.count), 1);
    const niceMax = Math.max(10, Math.ceil(maxCount / 10) * 10);
    const ticks = [
        niceMax,
        Math.round(niceMax * 0.66),
        Math.round(niceMax * 0.33),
        0,
    ];
    const hasAnyData = data.some((point) => point.count > 0);

    return (
        <section
            aria-labelledby="enrollment-chart-title"
            className={cn(
                'flex h-full flex-col rounded-[20px] border border-border-subtle bg-card p-5 transition-opacity duration-150',
                isLoading && 'opacity-70',
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <h2
                        id="enrollment-chart-title"
                        className="text-base font-semibold tracking-tight text-ink"
                    >
                        Pendaftaran Siswa Baru per Bulan
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-muted">
                        Pilih batang bulan untuk melihat rincian perubahan
                        pendaftar.
                    </p>
                </div>

                <div className="flex shrink-0 items-center">
                    <label
                        htmlFor="enrollment-range-select"
                        className="sr-only"
                    >
                        Rentang bulan pendaftaran siswa
                    </label>
                    <select
                        id="enrollment-range-select"
                        value={range}
                        onChange={(event) =>
                            onRangeChange(event.target.value as EnrollmentRange)
                        }
                        className="min-h-11 rounded-xl border border-border-control bg-shell px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
                    >
                        <option value="6m">6 bulan</option>
                        <option value="12m">12 bulan</option>
                    </select>
                </div>
            </div>

            {!hasAnyData ? (
                <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-ink">
                        Belum ada pendaftaran siswa pada rentang{' '}
                        {range === '12m' ? '12' : '6'} bulan terakhir.
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-ink-muted">
                        Tambahkan siswa baru agar tren penerimaan bulanan muncul
                        di grafik ini.
                    </p>
                    {onAddStudentClick && (
                        <button
                            type="button"
                            onClick={onAddStudentClick}
                            className="mt-4 min-h-11 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                        >
                            Tambah Siswa Baru
                        </button>
                    )}
                </div>
            ) : (
                <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
                    {activePoint && (
                        <div
                            aria-live="polite"
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink px-3.5 py-2.5 text-xs text-white"
                        >
                            <div className="flex items-baseline gap-2">
                                <span className="font-medium text-white/80">
                                    {activePoint.full_label}:
                                </span>
                                <span className="text-sm font-bold tabular-nums">
                                    {formatNumber(activePoint.count)} siswa
                                </span>
                            </div>
                            <span className="font-semibold text-[#6EE7B7] tabular-nums">
                                {formatDelta(activePoint.delta_percent) !== null
                                    ? `${formatDelta(activePoint.delta_percent)} dibanding bulan sebelumnya`
                                    : 'Bulan pembanding belum tersedia'}
                            </span>
                        </div>
                    )}

                    <div className="grid grid-cols-[2.25rem_1fr] items-end gap-2 pt-2">
                        <div
                            aria-hidden="true"
                            className="flex h-52 flex-col justify-between pb-7 text-right text-[11px] font-medium text-ink-muted tabular-nums"
                        >
                            {ticks.map((tick) => (
                                <span key={tick}>{tick}</span>
                            ))}
                        </div>

                        <div className="relative h-52">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
                            >
                                {ticks.map((tick) => (
                                    <div
                                        key={tick}
                                        className="border-t border-dashed border-border-subtle"
                                    />
                                ))}
                            </div>

                            <div
                                role="group"
                                aria-label="Grafik batang pendaftaran siswa baru per bulan"
                                className="relative z-10 flex h-full items-end gap-1.5 sm:gap-2.5"
                            >
                                {data.map((point) => {
                                    const isActive =
                                        activePoint?.key === point.key;
                                    const heightPercent =
                                        point.count === 0
                                            ? 4
                                            : Math.max(
                                                  10,
                                                  Math.round(
                                                      (point.count / niceMax) *
                                                          100,
                                                  ),
                                              );
                                    const deltaLabel = formatDelta(
                                        point.delta_percent,
                                    );

                                    return (
                                        <button
                                            key={point.key}
                                            type="button"
                                            onClick={() =>
                                                setSelectedKey(point.key)
                                            }
                                            onMouseEnter={() =>
                                                setSelectedKey(point.key)
                                            }
                                            aria-pressed={isActive}
                                            aria-label={`${point.full_label}: ${point.count} siswa${deltaLabel ? `, ${deltaLabel} dari bulan sebelumnya` : ''}`}
                                            className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-lg focus-visible:outline-2"
                                        >
                                            <span className="flex h-[calc(100%-1.75rem)] w-full items-end justify-center">
                                                <span
                                                    style={{
                                                        height: `${heightPercent}%`,
                                                    }}
                                                    className={cn(
                                                        'block w-full max-w-11 rounded-t-xl border transition-colors duration-150',
                                                        isActive
                                                            ? 'border-brand bg-brand'
                                                            : 'border-brand-bar-border bg-brand-soft group-hover:border-brand group-hover:bg-brand/25',
                                                    )}
                                                />
                                            </span>
                                            <span
                                                className={cn(
                                                    'text-[11px] leading-none font-medium',
                                                    isActive
                                                        ? 'font-bold text-ink'
                                                        : 'text-ink-muted',
                                                )}
                                            >
                                                {point.label}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1 text-xs font-medium text-ink-muted">
                        <span
                            aria-hidden="true"
                            className="inline-block size-2.5 rounded-xs bg-brand"
                        />
                        <span>Total Pendaftar Siswa Baru</span>
                    </div>
                </div>
            )}
        </section>
    );
}
