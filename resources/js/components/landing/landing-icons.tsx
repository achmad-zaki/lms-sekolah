import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

export function ComputerIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4" strokeLinecap="round" />
            <path
                d="m9.5 8.5-2 1.5 2 1.5M14.5 8.5l2 1.5-2 1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function MathIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path
                d="M7.5 9h3M9 7.5v3M14 9h3M7.75 15.75l2.5-2.5m0 2.5-2.5-2.5M14 14h3M14 16.5h3"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function ScienceIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M9.5 3h5M10.5 3v5.4L5.6 17a2.5 2.5 0 0 0 2.15 3.75h8.5A2.5 2.5 0 0 0 18.4 17l-4.9-8.6V3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M7.5 14.5h9" strokeLinecap="round" />
        </svg>
    );
}

export function LanguageIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="12" cy="12" r="9" />
            <path
                d="M3.6 9h16.8M3.6 15h16.8M12 3c2.5 2.6 3.75 5.6 3.75 9S14.5 18.4 12 21c-2.5-2.6-3.75-5.6-3.75-9S9.5 5.6 12 3Z"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function HumanitiesIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15Z"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M8.5 7h7M8.5 11h5" strokeLinecap="round" />
        </svg>
    );
}

export function ArtsIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M12 3a9 9 0 0 0 0 18h1.2a2.3 2.3 0 0 0 1.63-3.93 2.3 2.3 0 0 1 1.62-3.92H18a3 3 0 0 0 3-3A7.15 7.15 0 0 0 12 3Z"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="8" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle
                cx="11.5"
                cy="7.5"
                r="1"
                fill="currentColor"
                stroke="none"
            />
            <circle cx="15.5" cy="9" r="1" fill="currentColor" stroke="none" />
            <circle
                cx="8.5"
                cy="14.5"
                r="1"
                fill="currentColor"
                stroke="none"
            />
        </svg>
    );
}

export function AthleticsIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="12" cy="12" r="9" />
            <path
                d="M4.8 7.5c2.6 2 4.2 5.2 4.2 8.7 0 1.4-.2 2.7-.6 3.9M19.2 16.5c-2.6-2-4.2-5.2-4.2-8.7 0-1.4.2-2.7.6-3.9M3.2 12h17.6"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function PublicationIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V19a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V5.5Z"
                strokeLinejoin="round"
            />
            <path
                d="M18 8h1.5A1.5 1.5 0 0 1 21 9.5v9A2 2 0 0 1 19 20.5h-2.5M7.5 8.5h7M7.5 12h7M7.5 15.5h4.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function PerformingArtsIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <path
                d="M9 18V6.5l10-2V16"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle cx="6.5" cy="18" r="2.5" />
            <circle cx="16.5" cy="16" r="2.5" />
        </svg>
    );
}

export function ArrowRightIcon(props: IconProps) {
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
                d="M4.5 10h11m0 0-4.25-4.25M15.5 10l-4.25 4.25"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function MapPinIcon(props: IconProps) {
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
                d="M10 17.25s5.5-4.7 5.5-9a5.5 5.5 0 1 0-11 0c0 4.3 5.5 9 5.5 9Z"
                strokeLinejoin="round"
            />
            <circle cx="10" cy="8.25" r="1.75" />
        </svg>
    );
}

export function PhoneIcon(props: IconProps) {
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
                d="M4.5 3.5h3l1.25 3.5-1.75 1.25a9.5 9.5 0 0 0 4.75 4.75L13 11.25l3.5 1.25v3a1.5 1.5 0 0 1-1.65 1.5A12.5 12.5 0 0 1 3 5.15 1.5 1.5 0 0 1 4.5 3.5Z"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function MailIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <rect x="2.75" y="4.5" width="14.5" height="11" rx="2" />
            <path
                d="m3.5 5.75 6.5 4.75 6.5-4.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function ClockIcon(props: IconProps) {
    return (
        <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden="true"
            {...props}
        >
            <circle cx="10" cy="10" r="7" />
            <path
                d="M10 6.25V10l2.5 1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function ArrowLeftIcon(props: IconProps) {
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
                d="M15.5 10h-11m0 0 4.25-4.25M4.5 10l4.25 4.25"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function EyeIcon(props: IconProps) {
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
                d="M2.5 10s2.75-4.75 7.5-4.75S17.5 10 17.5 10s-2.75 4.75-7.5 4.75S2.5 10 2.5 10Z"
                strokeLinejoin="round"
            />
            <circle cx="10" cy="10" r="2.25" />
        </svg>
    );
}

export function EyeOffIcon(props: IconProps) {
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
                d="M3.25 3.25 16.75 16.75M8.4 8.4a2.25 2.25 0 0 0 3.2 3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M6.2 6.2C4.05 7.45 2.5 10 2.5 10s2.75 4.75 7.5 4.75c1.45 0 2.75-.42 3.85-1.08M9.1 5.3c.3-.03.6-.05.9-.05 4.75 0 7.5 4.75 7.5 4.75a12.8 12.8 0 0 1-1.92 2.45"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
