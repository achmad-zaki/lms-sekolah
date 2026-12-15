import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function OverviewIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="2.75" y="2.75" width="5.75" height="5.75" rx="1.5" />
            <rect x="11.5" y="2.75" width="5.75" height="5.75" rx="1.5" />
            <rect x="2.75" y="11.5" width="5.75" height="5.75" rx="1.5" />
            <rect x="11.5" y="11.5" width="5.75" height="5.75" rx="1.5" />
        </svg>
    );
}

export function StudentsIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="7.5" cy="6.5" r="2.75" />
            <path
                d="M2.75 16.25c.6-2.75 2.4-4.25 4.75-4.25s4.15 1.5 4.75 4.25"
                strokeLinecap="round"
            />
            <circle cx="13.75" cy="7.25" r="2" />
            <path
                d="M13.5 12.25c1.75.2 3.15 1.35 3.75 3.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function ClassesIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path d="M3.25 4.75A1.75 1.75 0 0 1 5 3h10.25a1.5 1.5 0 0 1 1.5 1.5v10.75a1.5 1.5 0 0 1-1.5 1.5H5a1.75 1.75 0 0 1-1.75-1.75V4.75Z" />
            <path d="M7 3v13.75M10 7.25h4M10 10.75h3" strokeLinecap="round" />
        </svg>
    );
}

export function AssignmentIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="4" y="3" width="12" height="14" rx="2" />
            <path
                d="M7.25 7.5h5.5M7.25 10.75h5.5M7.25 14h3.25"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function TuitionIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
            <path d="M2.5 8.5h15M6 12.25h3" strokeLinecap="round" />
        </svg>
    );
}

export function MenuIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M3.25 5.5h13.5M3.25 10h13.5M3.25 14.5h13.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function CloseIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
        </svg>
    );
}

export function CollapseIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="2.75" y="3.5" width="14.5" height="13" rx="2" />
            <path d="M7.5 3.5v13" />
        </svg>
    );
}

export function ChevronRightIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="m6 3.5 4.5 4.5L6 12.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function PlusIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
            {...props}
        >
            <path d="M8 3v10M3 8h10" strokeLinecap="round" />
        </svg>
    );
}

export function CheckCircleIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="8" cy="8" r="6" />
            <path
                d="m5.5 8.1 1.7 1.7 3.3-3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="8" cy="8" r="6" />
            <path
                d="M8 4.75V8l2.25 1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function AlertIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path d="M8 2.5 14 13H2L8 2.5Z" strokeLinejoin="round" />
            <path d="M8 6.25v3M8 11.25h.01" strokeLinecap="round" />
        </svg>
    );
}

export function SearchIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="7.25" cy="7.25" r="4.5" />
            <path d="m10.75 10.75 2.75 2.75" strokeLinecap="round" />
        </svg>
    );
}
