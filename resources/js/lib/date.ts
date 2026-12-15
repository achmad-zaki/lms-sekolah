const DEFAULT_INDONESIA_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
};

const SHORT_INDONESIA_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
};

/**
 * Parse a `YYYY-MM-DD` string into a local Date without timezone day-shift.
 */
export function parseIsoDate(value?: string | null): Date | undefined {
    if (!value) {
        return undefined;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
    if (!match) {
        const parsed = new Date(value);

        return Number.isNaN(parsed.getTime()) ? undefined : parsed;
    }

    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);

    return new Date(year, month, day);
}

/**
 * Format a Date into a local `YYYY-MM-DD` string.
 */
export function toIsoDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

/**
 * Format a Date or ISO date string into Indonesian locale format (e.g. "15 Desember 2026").
 */
export function formatTanggalIndonesia(
    value: Date | string | null | undefined,
    options: Intl.DateTimeFormatOptions = DEFAULT_INDONESIA_DATE_OPTIONS,
): string {
    const date = value instanceof Date ? value : parseIsoDate(value);

    if (!date || Number.isNaN(date.getTime())) {
        return '-';
    }

    return new Intl.DateTimeFormat('id-ID', options).format(date);
}

/**
 * Format a Date or ISO date string into short Indonesian format (e.g. "15/12/2026").
 */
export function formatTanggalSingkat(
    value: Date | string | null | undefined,
): string {
    return formatTanggalIndonesia(value, SHORT_INDONESIA_DATE_OPTIONS);
}
