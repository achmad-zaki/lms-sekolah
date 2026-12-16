import { useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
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

    const activePoint =
        data.find((point) => point.key === selectedKey) ?? data[peakIndex];
    const delta = activePoint ? formatDelta(activePoint.delta_percent) : null;
    const hasAnyData = data.some((point) => point.count > 0);
    const selectMonth = ({
        activeLabel,
    }: {
        activeLabel?: string | number;
    }) => {
        if (typeof activeLabel === 'string') {
            setSelectedKey(activeLabel);
        }
    };

    return (
        <section
            aria-labelledby="enrollment-chart-title"
            aria-busy={isLoading}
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

                <Select
                    value={range}
                    onValueChange={(value) =>
                        onRangeChange(value as EnrollmentRange)
                    }
                >
                    <SelectTrigger
                        aria-label="Rentang bulan pendaftaran siswa"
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
                                value="6m"
                                className="min-h-11 cursor-pointer"
                            >
                                6 bulan
                            </SelectItem>
                            <SelectItem
                                value="12m"
                                className="min-h-11 cursor-pointer"
                            >
                                12 bulan
                            </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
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
                                {delta !== null
                                    ? `${delta} dibanding bulan sebelumnya`
                                    : 'Bulan pembanding belum tersedia'}
                            </span>
                        </div>
                    )}

                    <div className="h-52 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={data}
                                accessibilityLayer
                                aria-label="Grafik batang pendaftaran siswa baru per bulan"
                                onMouseMove={selectMonth}
                                onClick={selectMonth}
                                margin={{ top: 5, right: 8 }}
                                className="cursor-pointer"
                            >
                                <CartesianGrid
                                    vertical={false}
                                    stroke="var(--color-border-subtle)"
                                    strokeDasharray="3 3"
                                />
                                <XAxis
                                    dataKey="key"
                                    tickFormatter={(key) =>
                                        data.find((point) => point.key === key)
                                            ?.label ?? key
                                    }
                                    tick={{
                                        fill: 'var(--color-ink-muted)',
                                        fontSize: 11,
                                    }}
                                    tickLine={false}
                                    axisLine={false}
                                    minTickGap={8}
                                />
                                <YAxis
                                    width={40}
                                    allowDecimals={false}
                                    tickFormatter={(value) =>
                                        formatNumber(value)
                                    }
                                    tick={{
                                        fill: 'var(--color-ink-muted)',
                                        fontSize: 11,
                                    }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    isAnimationActive={false}
                                    cursor={{ fill: 'var(--color-brand-soft)' }}
                                    wrapperClassName="text-xs"
                                    contentStyle={{
                                        backgroundColor: 'var(--color-card)',
                                        borderColor:
                                            'var(--color-border-subtle)',
                                        borderRadius: 8,
                                        color: 'var(--color-ink)',
                                    }}
                                    labelFormatter={(key) => {
                                        const point = data.find(
                                            (item) => item.key === key,
                                        );
                                        if (!point) {
                                            return undefined;
                                        }

                                        const change = formatDelta(
                                            point.delta_percent,
                                        );

                                        return change
                                            ? `${point.full_label} (${change})`
                                            : point.full_label;
                                    }}
                                    formatter={(value) =>
                                        typeof value === 'number'
                                            ? `${formatNumber(value)} siswa`
                                            : ''
                                    }
                                />
                                <Bar
                                    dataKey="count"
                                    name="Pendaftar"
                                    fill="var(--chart-1)"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={44}
                                    isAnimationActive={false}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1 text-xs font-medium text-ink-muted">
                        <span
                            aria-hidden="true"
                            className="inline-block size-2.5 rounded-xs bg-chart-1"
                        />
                        <span>Total Pendaftar Siswa Baru</span>
                    </div>
                </div>
            )}
        </section>
    );
}
