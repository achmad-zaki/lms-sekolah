import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import {
    AlertIcon,
    ChevronRightIcon,
    ClassesIcon,
    CloseIcon,
    CollapseIcon,
    MenuIcon,
    OverviewIcon,
    StudentsIcon,
    TuitionIcon,
} from '@/components/lms/icons';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as classesIndex } from '@/routes/classes';
import { index as paymentsIndex } from '@/routes/payments';
import { index as studentsIndex } from '@/routes/students';
import type { Semester } from '@/types';

interface NavItem {
    id: 'dashboard' | 'students' | 'classes' | 'payments';
    label: string;
    href: string;
    Icon: typeof OverviewIcon;
}

interface NavGroup {
    title: string;
    items: NavItem[];
}

interface LmsLayoutProps {
    title: string;
    activeNav: 'dashboard' | 'students' | 'classes' | 'payments';
    semester: Semester;
    onSemesterChange: (semester: Semester) => void;
    headerAction?: ReactNode;
    isLoading?: boolean;
    children: ReactNode;
}

export function LmsLayout({
    title,
    activeNav,
    semester,
    onSemesterChange,
    headerAction,
    isLoading = false,
    children,
}: LmsLayoutProps) {
    const { flash } = usePage().props;
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);
    const [networkError, setNetworkError] = useState<string | null>(null);

    const mobileTriggerRef = useRef<HTMLButtonElement>(null);
    const drawerCloseRef = useRef<HTMLButtonElement>(null);

    const semesterQuery = { query: { semester } };
    const navGroups: NavGroup[] = [
        {
            title: 'Akademik',
            items: [
                {
                    id: 'dashboard',
                    label: 'Ringkasan',
                    href: dashboard.url(semesterQuery),
                    Icon: OverviewIcon,
                },
                {
                    id: 'students',
                    label: 'Siswa',
                    href: studentsIndex.url(semesterQuery),
                    Icon: StudentsIcon,
                },
                {
                    id: 'classes',
                    label: 'Kelas & Materi',
                    href: classesIndex.url(semesterQuery),
                    Icon: ClassesIcon,
                },
            ],
        },
        {
            title: 'Administrasi',
            items: [
                {
                    id: 'payments',
                    label: 'Pembayaran SPP',
                    href: paymentsIndex.url(semesterQuery),
                    Icon: TuitionIcon,
                },
            ],
        },
    ];

    useEffect(() => {
        const stopNetworkListener = router.on('networkError', () => {
            setNetworkError(
                'Koneksi ke server terputus saat memuat data. Periksa jaringan Anda lalu muat ulang.',
            );
        });
        const stopHttpListener = router.on('httpException', () => {
            setNetworkError(
                'Server mengalami kendala saat memproses permintaan. Silakan coba muat ulang.',
            );
        });

        return () => {
            stopNetworkListener();
            stopHttpListener();
        };
    }, []);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return;
        }

        drawerCloseRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
                mobileTriggerRef.current?.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [mobileMenuOpen]);

    const closeMobileDrawer = () => {
        setMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
    };

    const activeFlashText = flash?.success ?? flash?.error ?? null;
    const isFlashError = !flash?.success && Boolean(flash?.error);
    const showFlash = Boolean(
        activeFlashText && activeFlashText !== dismissedFlash,
    );

    const renderNavList = (collapsed: boolean, onNavigate?: () => void) => (
        <nav
            aria-label="Navigasi utama LMS Sekolah"
            className="flex flex-col gap-6"
        >
            {navGroups.map((group) => (
                <div key={group.title} className="flex flex-col gap-1.5">
                    {!collapsed && (
                        <p className="px-3 text-xs font-semibold text-ink-muted">
                            {group.title}
                        </p>
                    )}
                    <ul className="flex flex-col gap-1">
                        {group.items.map((item) => {
                            const isActive = item.id === activeNav;
                            const Icon = item.Icon;

                            return (
                                <li key={item.id}>
                                    <Link
                                        href={item.href}
                                        prefetch
                                        onClick={onNavigate}
                                        aria-current={
                                            isActive ? 'page' : undefined
                                        }
                                        title={
                                            collapsed ? item.label : undefined
                                        }
                                        className={cn(
                                            'flex min-h-11 items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors duration-150',
                                            collapsed && 'justify-center px-2',
                                            isActive
                                                ? 'bg-brand text-white shadow-xs'
                                                : 'text-ink-muted hover:bg-canvas hover:text-ink active:bg-brand-soft/70',
                                        )}
                                    >
                                        <Icon className="size-5 shrink-0" />
                                        {collapsed ? (
                                            <span className="sr-only">
                                                {item.label}
                                            </span>
                                        ) : (
                                            <>
                                                <span className="flex-1 truncate">
                                                    {item.label}
                                                </span>
                                                {!isActive && (
                                                    <ChevronRightIcon className="size-3.5 shrink-0 opacity-60" />
                                                )}
                                            </>
                                        )}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );

    return (
        <div className="min-h-dvh bg-shell text-ink">
            <a href="#main-content" className="skip-link">
                Lewati ke konten utama
            </a>

            <div className="mx-auto flex min-h-dvh max-w-[1600px]">
                <aside
                    aria-label="Sidebar navigasi"
                    className={cn(
                        'hidden shrink-0 flex-col justify-between bg-shell py-6 transition-[width] duration-150 lg:flex',
                        sidebarCollapsed ? 'w-[84px] px-3' : 'w-64 px-5',
                    )}
                >
                    <div className="flex flex-col gap-7">
                        <div
                            className={cn(
                                'flex items-center gap-2',
                                sidebarCollapsed
                                    ? 'flex-col'
                                    : 'justify-between',
                            )}
                        >
                            <Link
                                href={dashboard.url(semesterQuery)}
                                className={cn(
                                    'flex items-center gap-2.5 rounded-lg py-1 text-ink',
                                    sidebarCollapsed && 'justify-center',
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-bold tracking-tight text-white"
                                >
                                    LS
                                </span>
                                {!sidebarCollapsed && (
                                    <span className="flex flex-col">
                                        <span className="text-base leading-tight font-bold tracking-tight text-ink">
                                            LMS Sekolah
                                        </span>
                                        <span className="text-xs font-medium text-ink-muted">
                                            TA 2025/2026
                                        </span>
                                    </span>
                                )}
                            </Link>

                            <button
                                type="button"
                                onClick={() =>
                                    setSidebarCollapsed((prev) => !prev)
                                }
                                aria-expanded={!sidebarCollapsed}
                                aria-label={
                                    sidebarCollapsed
                                        ? 'Buka sidebar navigasi'
                                        : 'Ciutkan sidebar navigasi'
                                }
                                className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-transparent text-ink-muted transition-colors duration-150 hover:border-border-subtle hover:bg-card hover:text-ink active:bg-canvas"
                            >
                                <CollapseIcon className="size-5" />
                            </button>
                        </div>

                        {renderNavList(sidebarCollapsed)}
                    </div>

                    {!sidebarCollapsed && (
                        <div className="rounded-xl border border-border-subtle bg-card px-3.5 py-3 text-xs text-ink-muted">
                            <p className="font-semibold text-ink">
                                Semester Aktif
                            </p>
                            <p className="mt-0.5">
                                {semester === 'genap' ? 'Genap' : 'Ganjil'}{' '}
                                2025/2026
                            </p>
                        </div>
                    )}
                </aside>

                <div className="flex min-w-0 flex-1 flex-col lg:pr-5 lg:pb-5">
                    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-shell/95 px-4 py-3.5 backdrop-blur-xs sm:px-6 lg:static lg:bg-shell lg:px-2 lg:py-5 lg:backdrop-blur-none">
                        <div className="flex items-center gap-3">
                            <button
                                ref={mobileTriggerRef}
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-nav-drawer"
                                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-control bg-card px-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-canvas active:bg-brand-soft/60 lg:hidden"
                            >
                                <MenuIcon className="size-5" />
                                <span>Menu</span>
                            </button>

                            <h1 className="text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-semibold tracking-tight text-ink">
                                {title}
                            </h1>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="flex items-center">
                                <label
                                    htmlFor="semester-select"
                                    className="sr-only"
                                >
                                    Pilih semester tahun ajaran
                                </label>
                                <select
                                    id="semester-select"
                                    value={semester}
                                    onChange={(event) =>
                                        onSemesterChange(
                                            event.target.value as Semester,
                                        )
                                    }
                                    className="min-h-11 rounded-xl border border-border-control bg-card px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:bg-canvas"
                                >
                                    <option value="genap">
                                        Semester Genap 2025/2026
                                    </option>
                                    <option value="ganjil">
                                        Semester Ganjil 2025/2026
                                    </option>
                                </select>
                            </div>

                            {headerAction}
                        </div>
                    </header>

                    <main
                        id="main-content"
                        tabIndex={-1}
                        aria-busy={isLoading}
                        className="flex-1 bg-canvas p-3.5 sm:p-5 md:rounded-[24px] lg:p-6"
                    >
                        {networkError && (
                            <div
                                role="alert"
                                className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
                            >
                                <div className="flex items-center gap-2.5 font-medium">
                                    <AlertIcon className="size-4 shrink-0" />
                                    <span>{networkError}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setNetworkError(null);
                                        router.reload();
                                    }}
                                    className="min-h-11 rounded-lg bg-danger px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:opacity-90"
                                >
                                    Muat ulang data
                                </button>
                            </div>
                        )}

                        {showFlash && activeFlashText && (
                            <div
                                role={isFlashError ? 'alert' : 'status'}
                                aria-live="polite"
                                className={cn(
                                    'mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium',
                                    isFlashError
                                        ? 'border-danger/30 bg-danger-soft text-danger'
                                        : 'border-brand/30 bg-brand-tint text-brand-hover',
                                )}
                            >
                                <span>{activeFlashText}</span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setDismissedFlash(activeFlashText)
                                    }
                                    aria-label="Tutup notifikasi"
                                    className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
                                >
                                    <CloseIcon className="size-4" />
                                </button>
                            </div>
                        )}

                        {isLoading && (
                            <div
                                role="status"
                                aria-live="polite"
                                className="mb-4 rounded-xl border border-brand/25 bg-card px-4 py-2.5 text-sm font-medium text-brand-hover"
                            >
                                Memuat pembaruan data dari basis data sekolah...
                            </div>
                        )}

                        {children}
                    </main>
                </div>
            </div>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        aria-hidden="true"
                        onClick={closeMobileDrawer}
                        className="fixed inset-0 bg-ink/45"
                    />
                    <div
                        id="mobile-nav-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu navigasi LMS Sekolah"
                        className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-shell p-5 shadow-xl"
                    >
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <span
                                        aria-hidden="true"
                                        className="flex size-9 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white"
                                    >
                                        LS
                                    </span>
                                    <div>
                                        <p className="text-base leading-tight font-bold text-ink">
                                            LMS Sekolah
                                        </p>
                                        <p className="text-xs text-ink-muted">
                                            TA 2025/2026
                                        </p>
                                    </div>
                                </div>
                                <button
                                    ref={drawerCloseRef}
                                    type="button"
                                    onClick={closeMobileDrawer}
                                    aria-label="Tutup menu navigasi"
                                    className="flex size-11 items-center justify-center rounded-xl border border-border-control bg-card text-ink hover:bg-canvas"
                                >
                                    <CloseIcon className="size-5" />
                                </button>
                            </div>

                            {renderNavList(false, closeMobileDrawer)}
                        </div>

                        <p className="text-xs text-ink-muted">
                            Tekan Escape untuk menutup panel menu.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
