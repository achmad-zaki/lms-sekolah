import { AlertIcon, CheckCircleIcon, ClockIcon } from '@/components/lms/icons';
import { cn } from '@/lib/utils';
import type { PaymentStatusValue, StudentStatusValue } from '@/types';

interface StatusBadgeProps {
    status: StudentStatusValue | PaymentStatusValue;
    label: string;
    className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    const config = {
        active: {
            tone: 'bg-brand-soft text-brand-hover',
            Icon: CheckCircleIcon,
        },
        aktif: {
            tone: 'bg-brand-soft text-brand-hover',
            Icon: CheckCircleIcon,
        },
        paid: {
            tone: 'bg-brand-soft text-brand-hover',
            Icon: CheckCircleIcon,
        },
        lulus: {
            tone: 'bg-brand-soft text-brand-hover',
            Icon: CheckCircleIcon,
        },
        pending: {
            tone: 'bg-accent-soft text-accent-ink',
            Icon: ClockIcon,
        },
        pindah: {
            tone: 'bg-accent-soft text-accent-ink',
            Icon: ClockIcon,
        },
        overdue: {
            tone: 'bg-danger-soft text-danger',
            Icon: AlertIcon,
        },
        inactive: {
            tone: 'bg-canvas text-ink-muted',
            Icon: AlertIcon,
        },
        nonaktif: {
            tone: 'bg-canvas text-ink-muted',
            Icon: AlertIcon,
        },
    }[status];

    const Icon = config.Icon;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
                config.tone,
                className,
            )}
        >
            <Icon className="size-3.5 shrink-0" />
            <span>{label}</span>
        </span>
    );
}
