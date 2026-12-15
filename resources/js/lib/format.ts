export function formatNumber(value: number): string {
    return new Intl.NumberFormat('id-ID').format(value);
}

export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDelta(delta: number | null): string | null {
    if (delta === null) {
        return null;
    }

    const prefix = delta > 0 ? '+' : '';

    return `${prefix}${delta.toFixed(1).replace('.', ',')}%`;
}
