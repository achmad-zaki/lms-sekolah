import { useState } from 'react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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

const seriesStyles = {
    X: { color: 'var(--chart-3)', dash: '5 3' },
    XI: { color: 'var(--chart-2)', dash: '2 2' },
    XII: { color: 'var(--chart-1)', dash: undefined },
};

const percentageFormat = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 2,
});

export function AttendanceLineChart({
    data,
    days,
    onDaysChange,
    isLoading = false,
}: AttendanceLineChartProps) {
    const [hiddenGrades, setHiddenGrades] = useState<GradeLevelValue[]>([]);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);

    const visibleSeries = data.series.filter(
        (series) => !hiddenGrades.includes(series.key),
    );
    const hasAnyValue = data.series.some((series) =>
        series.values.some((value) => value != null),
    );
    const selectedIndex = data.days.findIndex(
        (day) => day.date === selectedDate,
    );
    const activeIndex =
        selectedIndex < 0 ? data.days.length - 1 : selectedIndex;
    const activeDay = data.days[activeIndex];
    const chartData = data.days.map((day, index) => ({
        ...day,
        ...Object.fromEntries(
            data.series.map((series) => [series.key, series.values[index]]),
        ),
    }));

    const selectDay = ({ activeLabel }: { activeLabel?: string | number }) => {
        if (typeof activeLabel === 'string') {
            setSelectedDate(activeLabel);
        }
    };

    return (
        <section
            aria-labelledby="attendance-chart-title"
            aria-busy={isLoading}
            className={cn(
                'flex h-full min-w-0 flex-col rounded-[20px] border border-border-subtle bg-card p-5 transition-opacity duration-150',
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
                        Pilih tanggal atau tingkat kelas untuk membandingkan.
                    </p>
                </div>

                <Select
                    value={String(days)}
                    onValueChange={(value) =>
                        onDaysChange(Number(value) as AttendanceDays)
                    }
                >
                    <SelectTrigger
                        aria-label="Rentang hari kehadiran siswa"
                        className="min-h-11 shrink-0 cursor-pointer"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                        align="end"
                        className="motion-reduce:animate-none"
                    >
                        <SelectGroup>
                            <SelectItem
                                value="7"
                                className="min-h-11 cursor-pointer"
                            >
                                7 hari
                            </SelectItem>
                            <SelectItem
                                value="15"
                                className="min-h-11 cursor-pointer"
                            >
                                15 hari
                            </SelectItem>
                            <SelectItem
                                value="30"
                                className="min-h-11 cursor-pointer"
                            >
                                30 hari
                            </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>

            {!hasAnyValue ? (
                <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-ink">
                        Belum ada rekap kehadiran dalam {days} hari terakhir.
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
                                    const rate = series.values[activeIndex];

                                    return (
                                        <span
                                            key={series.key}
                                            className="font-semibold text-ink"
                                        >
                                            {series.label}:{' '}
                                            {rate == null
                                                ? '-'
                                                : `${percentageFormat.format(rate)}%`}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="h-52 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={chartData}
                                accessibilityLayer
                                aria-label={`Grafik kehadiran harian ${days} hari terakhir`}
                                onMouseMove={selectDay}
                                onClick={selectDay}
                                margin={{ top: 8, right: 12 }}
                                className="cursor-pointer"
                            >
                                <CartesianGrid
                                    vertical={false}
                                    stroke="var(--color-border-subtle)"
                                    strokeDasharray="3 3"
                                />
                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(date) =>
                                        data.days.find(
                                            (day) => day.date === date,
                                        )?.label ?? date
                                    }
                                    tick={{
                                        fill: 'var(--color-ink-muted)',
                                        fontSize: 11,
                                    }}
                                    tickLine={false}
                                    axisLine={false}
                                    minTickGap={12}
                                />
                                <YAxis
                                    domain={[0, 100]}
                                    ticks={[0, 25, 50, 75, 100]}
                                    width={44}
                                    tickFormatter={(value) => `${value}%`}
                                    tick={{
                                        fill: 'var(--color-ink-muted)',
                                        fontSize: 11,
                                    }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <ReferenceLine
                                    x={activeDay?.date}
                                    stroke="var(--color-border-control)"
                                />
                                <Tooltip
                                    cursor={false}
                                    filterNull={false}
                                    isAnimationActive={false}
                                    wrapperClassName="text-xs"
                                    contentStyle={{
                                        backgroundColor: 'var(--color-card)',
                                        borderColor:
                                            'var(--color-border-subtle)',
                                        borderRadius: 8,
                                        color: 'var(--color-ink)',
                                    }}
                                    labelFormatter={(date) =>
                                        data.days.find(
                                            (day) => day.date === date,
                                        )?.full_label
                                    }
                                    formatter={(rate) =>
                                        typeof rate === 'number'
                                            ? `${percentageFormat.format(rate)}%`
                                            : 'Belum dicatat'
                                    }
                                />
                                {visibleSeries.map((series) => {
                                    const style = seriesStyles[series.key];

                                    return (
                                        <Line
                                            key={series.key}
                                            dataKey={series.key}
                                            name={series.label}
                                            stroke={style.color}
                                            strokeDasharray={style.dash}
                                            strokeWidth={2}
                                            dot={{
                                                r: 3,
                                                fill: 'var(--color-card)',
                                                strokeDasharray: 'none',
                                            }}
                                            connectNulls={false}
                                            isAnimationActive={false}
                                        />
                                    );
                                })}
                            </LineChart>
                        </ResponsiveContainer>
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
                                        onClick={() =>
                                            setHiddenGrades((current) =>
                                                isHidden
                                                    ? current.filter(
                                                          (grade) =>
                                                              grade !==
                                                              series.key,
                                                      )
                                                    : [...current, series.key],
                                            )
                                        }
                                        aria-pressed={!isHidden}
                                        disabled={
                                            !isHidden &&
                                            visibleSeries.length === 1
                                        }
                                        className={cn(
                                            'inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60',
                                            isHidden
                                                ? 'border-border-subtle bg-shell text-ink-muted line-through'
                                                : 'border-border-control/40 bg-card text-ink hover:bg-shell',
                                        )}
                                    >
                                        <span
                                            aria-hidden="true"
                                            style={{
                                                backgroundColor:
                                                    seriesStyles[series.key]
                                                        .color,
                                            }}
                                            className={cn(
                                                'size-2.5 rounded-xs',
                                                isHidden && 'opacity-35',
                                            )}
                                        />
                                        {series.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedDate(
                                        data.days[activeIndex - 1].date,
                                    )
                                }
                                disabled={activeIndex <= 0}
                                aria-label="Lihat hari sebelumnya"
                                className="min-h-11 rounded-lg border border-border-control/50 bg-card px-3 text-xs font-semibold text-ink hover:bg-shell disabled:opacity-45"
                            >
                                Sebelumnya
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedDate(
                                        data.days[activeIndex + 1].date,
                                    )
                                }
                                disabled={activeIndex >= data.days.length - 1}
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
