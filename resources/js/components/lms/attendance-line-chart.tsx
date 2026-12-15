import { useState } from 'react';
import { cn } from '@/lib/utils';
import type {
    AttendanceChartData,
    AttendanceDays,
    GradeLevelValue,
} from '@/types';

interface AttendanceLineChartProps {
    data: AttendanceChartData;
    days: AttendanceDays;
    onDaysChange: (days: AttendanceDays) => void;
    isLoading?: boolean;
}

const SERIES_STYLE: Record<
    GradeLevelValue,
    { stroke: string; dotClass: string }
> = {
    X: { stroke: '#B45309', dotClass: 'bg-chart-3' },
    XI: { stroke: '#1D4E89', dotClass: 'bg-navy' },
    XII: { stroke: '#0F6E56', dotClass: 'bg-brand' },
};

export function AttendanceLineChart({
    data,
    days,
    onDaysChange,
    isLoading = false,
}: AttendanceLineChartProps) {
    const [hiddenGrades, setHiddenGrades] = useState<GradeLevelValue[]>([]);
    const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(
        null,
    );

    const toggleGrade = (grade: GradeLevelValue) => {
        setHiddenGrades((prev) => {
            if (prev.includes(grade)) {
                return prev.filter((item) => item !== grade);
            }

            if (prev.length >= data.series.length - 1) {
                return prev;
            }

            return [...prev, grade];
        });
    };

    const visibleSeries = data.series.filter(
        (item) => !hiddenGrades.includes(item.key),
    );
    const hasAnyValue = data.series.some((series) =>
        series.values.some((value) => value !== null),
    );

    const activeDayIdx = (() => {
        if (data.days.length === 0) {
            return -1;
        }

        if (selectedDayIndex !== null && selectedDayIndex < data.days.length) {
            return selectedDayIndex;
        }

        return data.days.length - 1;
    })();

    const activeDay = activeDayIdx >= 0 ? data.days[activeDayIdx] : null;

    const svgWidth = 560;
    const svgHeight = 205;
    const padLeft = 36;
    const padRight = 14;
    const padTop = 14;
    const padBottom = 26;
    const plotWidth = svgWidth - padLeft - padRight;
    const plotHeight = svgHeight - padTop - padBottom;

    const yMin = 70;
    const yMax = 100;
    const yTicks = [100, 90, 80, 70];

    const xFor = (index: number): number => {
        if (data.days.length <= 1) {
            return padLeft + plotWidth / 2;
        }

        return padLeft + (index / (data.days.length - 1)) * plotWidth;
    };

    const yFor = (value: number): number => {
        const clamped = Math.max(yMin, Math.min(yMax, value));
        const ratio = (clamped - yMin) / (yMax - yMin);

        return padTop + plotHeight - ratio * plotHeight;
    };

    const labelStep = data.days.length > 18 ? 3 : data.days.length > 10 ? 2 : 1;

    return (
        <section
            aria-labelledby="attendance-chart-title"
            className={cn(
                'flex h-full flex-col rounded-[20px] border border-border-subtle bg-card p-5 transition-opacity duration-150',
                isLoading && 'opacity-70',
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <h2
                        id="attendance-chart-title"
                        className="text-base font-semibold tracking-tight text-ink"
                    >
                        Kehadiran Harian per Tingkat Kelas (%)
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-muted">
                        Ketuk titik tanggal atau tombol tingkat kelas di bawah
                        untuk membandingkan.
                    </p>
                </div>

                <div className="flex shrink-0 items-center">
                    <label htmlFor="attendance-days-select" className="sr-only">
                        Rentang hari kehadiran siswa
                    </label>
                    <select
                        id="attendance-days-select"
                        value={days}
                        onChange={(event) =>
                            onDaysChange(
                                Number(event.target.value) as AttendanceDays,
                            )
                        }
                        className="min-h-11 rounded-xl border border-border-control bg-shell px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas"
                    >
                        <option value={7}>7 hari</option>
                        <option value={15}>15 hari</option>
                        <option value={30}>30 hari</option>
                    </select>
                </div>
            </div>

            {!hasAnyValue ? (
                <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-ink">
                        Belum ada rekap kehadiran harian pada semester ini.
                    </p>
                    <p className="mt-1 max-w-sm text-xs text-ink-muted">
                        Data kehadiran per tingkat kelas akan muncul setelah
                        absensi harian dicatat.
                    </p>
                </div>
            ) : (
                <div className="mt-4 flex flex-1 flex-col justify-between gap-3">
                    {activeDay && (
                        <div
                            aria-live="polite"
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-shell px-3.5 py-2 text-xs"
                        >
                            <span className="font-semibold text-ink">
                                {activeDay.full_label}
                            </span>
                            <div className="flex flex-wrap items-center gap-3 tabular-nums">
                                {visibleSeries.map((series) => {
                                    const rate = series.values[activeDayIdx];

                                    return (
                                        <span
                                            key={series.key}
                                            className="inline-flex items-center gap-1.5 font-semibold text-ink"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-2 rounded-full',
                                                    SERIES_STYLE[series.key]
                                                        .dotClass,
                                                )}
                                            />
                                            <span>{series.label}:</span>
                                            <span>
                                                {rate !== null &&
                                                rate !== undefined
                                                    ? `${rate.toFixed(1).replace('.', ',')}%`
                                                    : '-'}
                                            </span>
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="w-full">
                        <svg
                            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                            role="img"
                            aria-label={`Grafik garis persentase kehadiran harian ${days} hari terakhir untuk Kelas X, XI, dan XII`}
                            className="h-auto w-full overflow-visible"
                        >
                            {yTicks.map((tick) => {
                                const y = yFor(tick);

                                return (
                                    <g key={tick}>
                                        <line
                                            x1={padLeft}
                                            y1={y}
                                            x2={svgWidth - padRight}
                                            y2={y}
                                            stroke="#D5DBD7"
                                            strokeDasharray="3 3"
                                            strokeWidth={1}
                                        />
                                        <text
                                            x={padLeft - 8}
                                            y={y + 4}
                                            textAnchor="end"
                                            fill="#4A5954"
                                            fontSize="11"
                                            fontWeight="500"
                                        >
                                            {tick}%
                                        </text>
                                    </g>
                                );
                            })}

                            {activeDayIdx >= 0 && (
                                <line
                                    x1={xFor(activeDayIdx)}
                                    y1={padTop}
                                    x2={xFor(activeDayIdx)}
                                    y2={padTop + plotHeight}
                                    stroke="#0F6E56"
                                    strokeOpacity={0.35}
                                    strokeWidth={1.5}
                                />
                            )}

                            {visibleSeries.map((series) => {
                                const color = SERIES_STYLE[series.key].stroke;
                                const coordinates = series.values
                                    .map((value, idx) =>
                                        value !== null
                                            ? {
                                                  x: xFor(idx),
                                                  y: yFor(value),
                                                  idx,
                                                  value,
                                              }
                                            : null,
                                    )
                                    .filter(
                                        (
                                            point,
                                        ): point is {
                                            x: number;
                                            y: number;
                                            idx: number;
                                            value: number;
                                        } => point !== null,
                                    );

                                const pathData = coordinates
                                    .map(
                                        (pt, i) =>
                                            `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`,
                                    )
                                    .join(' ');

                                return (
                                    <g key={series.key}>
                                        {pathData && (
                                            <path
                                                d={pathData}
                                                fill="none"
                                                stroke={color}
                                                strokeWidth={2}
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        )}
                                        {coordinates.map((pt) => {
                                            const isSelected =
                                                pt.idx === activeDayIdx;

                                            return (
                                                <circle
                                                    key={`${series.key}-${pt.idx}`}
                                                    cx={pt.x}
                                                    cy={pt.y}
                                                    r={isSelected ? 4.5 : 3}
                                                    fill="#FFFFFF"
                                                    stroke={color}
                                                    strokeWidth={
                                                        isSelected ? 2.5 : 1.75
                                                    }
                                                />
                                            );
                                        })}
                                    </g>
                                );
                            })}

                            {data.days.map((day, idx) => {
                                const x = xFor(idx);
                                const showLabel =
                                    idx === 0 ||
                                    idx === data.days.length - 1 ||
                                    idx % labelStep === 0;

                                return (
                                    <g key={day.date}>
                                        {showLabel && (
                                            <text
                                                x={x}
                                                y={svgHeight - 6}
                                                textAnchor="middle"
                                                fill={
                                                    idx === activeDayIdx
                                                        ? '#14231F'
                                                        : '#4A5954'
                                                }
                                                fontSize="11"
                                                fontWeight={
                                                    idx === activeDayIdx
                                                        ? '700'
                                                        : '500'
                                                }
                                            >
                                                {day.label}
                                            </text>
                                        )}
                                        <rect
                                            x={
                                                x -
                                                plotWidth /
                                                    Math.max(
                                                        data.days.length * 2,
                                                        2,
                                                    )
                                            }
                                            y={padTop}
                                            width={
                                                plotWidth /
                                                Math.max(data.days.length, 1)
                                            }
                                            height={plotHeight + padBottom}
                                            fill="transparent"
                                            className="cursor-pointer"
                                            onMouseEnter={() =>
                                                setSelectedDayIndex(idx)
                                            }
                                            onClick={() =>
                                                setSelectedDayIndex(idx)
                                            }
                                        />
                                    </g>
                                );
                            })}
                        </svg>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                            {data.series.map((series) => {
                                const isHidden = hiddenGrades.includes(
                                    series.key,
                                );

                                return (
                                    <button
                                        key={series.key}
                                        type="button"
                                        onClick={() => toggleGrade(series.key)}
                                        aria-pressed={!isHidden}
                                        className={cn(
                                            'inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors duration-150',
                                            isHidden
                                                ? 'border-border-subtle bg-shell text-ink-muted line-through'
                                                : 'border-border-control/40 bg-card text-ink hover:bg-shell',
                                        )}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'size-2.5 rounded-xs',
                                                SERIES_STYLE[series.key]
                                                    .dotClass,
                                                isHidden && 'opacity-35',
                                            )}
                                        />
                                        <span>{series.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedDayIndex((prev) => {
                                        const current =
                                            prev ?? data.days.length - 1;
                                        return Math.max(0, current - 1);
                                    })
                                }
                                disabled={activeDayIdx <= 0}
                                aria-label="Lihat hari sebelumnya"
                                className="min-h-11 rounded-lg border border-border-control/50 bg-card px-3 text-xs font-semibold text-ink hover:bg-shell disabled:opacity-45"
                            >
                                Sebelumnya
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedDayIndex((prev) => {
                                        const current =
                                            prev ?? data.days.length - 1;
                                        return Math.min(
                                            data.days.length - 1,
                                            current + 1,
                                        );
                                    })
                                }
                                disabled={activeDayIdx >= data.days.length - 1}
                                aria-label="Lihat hari berikutnya"
                                className="min-h-11 rounded-lg border border-border-control/50 bg-card px-3 text-xs font-semibold text-ink hover:bg-shell disabled:opacity-45"
                            >
                                Berikutnya
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
