import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PortalEmptyState({
    title,
    description,
    action,
    className,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-8 text-center',
                className,
            )}
        >
            <p className="text-sm font-semibold text-ink">{title}</p>
            {description && (
                <p className="mt-1 text-xs text-ink-muted">{description}</p>
            )}
            {action}
        </div>
    );
}
