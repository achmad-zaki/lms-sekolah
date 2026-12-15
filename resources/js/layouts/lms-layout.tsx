import {
    AlertIcon,
    CloseIcon,
    CollapseIcon,
    MenuIcon,
} from '@/components/lms/icons';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as absensiIndex } from '@/routes/admin/absensi';
import { index as akunIndex } from '@/routes/admin/akun';
import { index as beritaIndex } from '@/routes/admin/berita';
import { index as fasilitasIndex } from '@/routes/admin/fasilitas';
import { index as galeriIndex } from '@/routes/admin/galeri';
import { index as guruIndex } from '@/routes/admin/guru';
import { index as jadwalPelajaranIndex } from '@/routes/admin/jadwal-pelajaran';
import { index as kelasIndex } from '@/routes/admin/kelas';
import { index as kuisIndex } from '@/routes/admin/kuis';
import { index as mataPelajaranIndex } from '@/routes/admin/mata-pelajaran';
import { index as materiIndex } from '@/routes/admin/materi';
import { index as pengajaranIndex } from '@/routes/admin/pengajaran';
import { index as pengaturanIndex } from '@/routes/admin/pengaturan';
import { index as pengumumanIndex } from '@/routes/admin/pengumuman';
import { index as penilaianIndex } from '@/routes/admin/penilaian';
import { index as prestasiIndex } from '@/routes/admin/prestasi';
import { index as profilSekolahIndex } from '@/routes/admin/profil-sekolah';
import { index as rekapAbsensiIndex } from '@/routes/admin/rekap-absensi';
import { index as rekapNilaiIndex } from '@/routes/admin/rekap-nilai';
import { index as semesterIndex } from '@/routes/admin/semester';
import { index as siswaIndex } from '@/routes/admin/siswa';
import { index as tahunAjaranIndex } from '@/routes/admin/tahun-ajaran';
import { index as tugasIndex } from '@/routes/admin/tugas';
import type { Semester } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import type { RemixiconComponentType } from '@remixicon/react';
import {
    RiArrowDownSLine,
    RiArrowRightSLine,
    RiBarChartBoxLine,
    RiBookOpenLine,
    RiDashboard2Line,
    RiDatabase2Line,
    RiGlobalLine,
    RiGraduationCapLine,
    RiMegaphoneLine,
    RiSettings3Line,
} from '@remixicon/react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

type AdminNavId =
    | 'dashboard'
    | 'data-siswa'
    | 'data-guru'
    | 'mata-pelajaran'
    | 'tahun-ajaran'
    | 'semester'
    | 'kelas'
    | 'penugasan-mengajar'
    | 'jadwal-pelajaran'
    | 'materi-pembelajaran'
    | 'tugas'
    | 'kuis-ujian'
    | 'penilaian'
    | 'absensi'
    | 'pengumuman'
    | 'profil-sekolah'
    | 'berita'
    | 'fasilitas'
    | 'prestasi'
    | 'galeri'
    | 'rekap-absensi'
    | 'rekap-nilai'
    | 'manajemen-akun'
    | 'pengaturan';

type LegacyNavId = 'students' | 'classes' | 'payments';

interface NavItem {
    id: AdminNavId;
    label: string;
    href: string;
}

interface NavGroup {
    id: string;
    title: string;
    Icon: RemixiconComponentType;
    collapsible: boolean;
    standalone?: boolean;
    items: NavItem[];
}

interface LmsLayoutProps {
    title: string;
    activeNav: AdminNavId | LegacyNavId;
    semester: Semester;
    onSemesterChange: (semester: Semester) => void;
    headerAction?: ReactNode;
    isLoading?: boolean;
    children: ReactNode;
}

function resolveActiveNavId(activeNav: AdminNavId | LegacyNavId): AdminNavId {
    switch (activeNav) {
        case 'students':
            return 'data-siswa';
        case 'classes':
            return 'kelas';
        case 'payments':
            return 'dashboard';
        default:
            return activeNav;
    }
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

    const resolvedActiveNav = resolveActiveNavId(activeNav);
    const semesterQuery = { query: { semester } };
    const navGroups: NavGroup[] = [
        {
            id: 'utama',
            title: 'Dashboard',
            Icon: RiDashboard2Line,
            collapsible: false,
            standalone: true,
            items: [
                {
                    id: 'dashboard',
                    label: 'Dashboard',
                    href: dashboard.url(semesterQuery),
                },
            ],
        },
        {
            id: 'master-data',
            title: 'Master Data',
            Icon: RiDatabase2Line,
            collapsible: true,
            items: [
                {
                    id: 'data-siswa',
                    label: 'Data Siswa',
                    href: siswaIndex.url(semesterQuery),
                },
                {
                    id: 'data-guru',
                    label: 'Data Guru',
                    href: guruIndex.url(),
                },
                {
                    id: 'mata-pelajaran',
                    label: 'Mata Pelajaran',
                    href: mataPelajaranIndex.url(),
                },
            ],
        },
        {
            id: 'akademik',
            title: 'Akademik',
            Icon: RiGraduationCapLine,
            collapsible: true,
            items: [
                {
                    id: 'tahun-ajaran',
                    label: 'Tahun Ajaran',
                    href: tahunAjaranIndex.url(),
                },
                {
                    id: 'semester',
                    label: 'Semester',
                    href: semesterIndex.url(),
                },
                {
                    id: 'kelas',
                    label: 'Kelas',
                    href: kelasIndex.url(semesterQuery),
                },
                {
                    id: 'penugasan-mengajar',
                    label: 'Penugasan Mengajar',
                    href: pengajaranIndex.url(),
                },
                {
                    id: 'jadwal-pelajaran',
                    label: 'Jadwal Pelajaran',
                    href: jadwalPelajaranIndex.url(),
                },
            ],
        },
        {
            id: 'pembelajaran',
            title: 'Pembelajaran',
            Icon: RiBookOpenLine,
            collapsible: true,
            items: [
                {
                    id: 'materi-pembelajaran',
                    label: 'Materi Pembelajaran',
                    href: materiIndex.url(),
                },
                {
                    id: 'tugas',
                    label: 'Tugas',
                    href: tugasIndex.url(),
                },
                {
                    id: 'kuis-ujian',
                    label: 'Kuis & Ujian',
                    href: kuisIndex.url(),
                },
                {
                    id: 'penilaian',
                    label: 'Penilaian',
                    href: penilaianIndex.url(),
                },
                {
                    id: 'absensi',
                    label: 'Absensi',
                    href: absensiIndex.url(),
                },
            ],
        },
        {
            id: 'informasi',
            title: 'Informasi',
            Icon: RiMegaphoneLine,
            collapsible: false,
            items: [
                {
                    id: 'pengumuman',
                    label: 'Pengumuman',
                    href: pengumumanIndex.url(),
                },
            ],
        },
        {
            id: 'website-sekolah',
            title: 'Website Sekolah',
            Icon: RiGlobalLine,
            collapsible: true,
            items: [
                {
                    id: 'profil-sekolah',
                    label: 'Profil Sekolah',
                    href: profilSekolahIndex.url(),
                },
                {
                    id: 'berita',
                    label: 'Berita',
                    href: beritaIndex.url(),
                },
                {
                    id: 'fasilitas',
                    label: 'Fasilitas',
                    href: fasilitasIndex.url(),
                },
                {
                    id: 'prestasi',
                    label: 'Prestasi',
                    href: prestasiIndex.url(),
                },
                {
                    id: 'galeri',
                    label: 'Galeri',
                    href: galeriIndex.url(),
                },
            ],
        },
        {
            id: 'laporan',
            title: 'Laporan',
            Icon: RiBarChartBoxLine,
            collapsible: true,
            items: [
                {
                    id: 'rekap-absensi',
                    label: 'Rekap Absensi',
                    href: rekapAbsensiIndex.url(),
                },
                {
                    id: 'rekap-nilai',
                    label: 'Rekap Nilai',
                    href: rekapNilaiIndex.url(),
                },
            ],
        },
        {
            id: 'sistem',
            title: 'Sistem',
            Icon: RiSettings3Line,
            collapsible: true,
            items: [
                {
                    id: 'manajemen-akun',
                    label: 'Manajemen Akun',
                    href: akunIndex.url(),
                },
                {
                    id: 'pengaturan',
                    label: 'Pengaturan',
                    href: pengaturanIndex.url(),
                },
            ],
        },
    ];

    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
        () => {
            const initial: Record<string, boolean> = {};

            for (const group of navGroups) {
                if (group.items.some((item) => item.id === resolvedActiveNav)) {
                    initial[group.id] = true;
                }
            }

            return initial;
        },
    );

    const toggleGroup = (groupId: string) => {
        setOpenGroups((prev) => ({
            ...prev,
            [groupId]: !prev[groupId],
        }));
    };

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
            className="flex flex-col gap-3"
        >
            {navGroups.map((group) => {
                const GroupIcon = group.Icon;
                const hasActiveItem = group.items.some(
                    (item) => item.id === resolvedActiveNav,
                );
                const isGroupOpen =
                    !group.collapsible || Boolean(openGroups[group.id]);
                const listId = `sidebar-group-${group.id}`;

                if (collapsed) {
                    const firstItem = group.items[0];
                    if (!group.collapsible && firstItem) {
                        return (
                            <Link
                                key={group.id}
                                href={firstItem.href}
                                prefetch
                                title={firstItem.label}
                                aria-current={
                                    hasActiveItem ? 'page' : undefined
                                }
                                className={cn(
                                    'flex min-h-11 items-center justify-center rounded-full px-2 py-2 text-sm font-medium transition-colors duration-150',
                                    hasActiveItem
                                        ? 'bg-brand text-white shadow-xs'
                                        : 'text-ink-muted hover:bg-canvas hover:text-ink active:bg-brand-soft/70',
                                )}
                            >
                                <GroupIcon
                                    aria-hidden="true"
                                    className="size-5 shrink-0"
                                />
                                <span className="sr-only">
                                    {firstItem.label}
                                </span>
                            </Link>
                        );
                    }

                    return (
                        <button
                            key={group.id}
                            type="button"
                            title={group.title}
                            onClick={() => {
                                setSidebarCollapsed(false);
                                setOpenGroups((prev) => ({
                                    ...prev,
                                    [group.id]: true,
                                }));
                            }}
                            className={cn(
                                'flex min-h-11 items-center justify-center rounded-full px-2 py-2 text-sm font-medium transition-colors duration-150',
                                hasActiveItem
                                    ? 'bg-brand-soft text-brand-hover'
                                    : 'text-ink-muted hover:bg-canvas hover:text-ink active:bg-brand-soft/70',
                            )}
                        >
                            <GroupIcon
                                aria-hidden="true"
                                className="size-5 shrink-0"
                            />
                            <span className="sr-only">{group.title}</span>
                        </button>
                    );
                }

                if (group.standalone && group.items[0]) {
                    const directItem = group.items[0];
                    const isActive = directItem.id === resolvedActiveNav;

                    return (
                        <Link
                            key={group.id}
                            href={directItem.href}
                            prefetch
                            onClick={onNavigate}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                                'flex min-h-11 items-center gap-3 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                                isActive
                                    ? 'bg-brand text-white shadow-xs'
                                    : 'text-ink-muted hover:bg-canvas hover:text-ink active:bg-brand-soft/70',
                            )}
                        >
                            <GroupIcon
                                aria-hidden="true"
                                className="size-5 shrink-0"
                            />
                            <span className="flex-1 truncate">
                                {directItem.label}
                            </span>
                        </Link>
                    );
                }

                return (
                    <div key={group.id} className="flex flex-col gap-1">
                        {group.collapsible ? (
                            <button
                                type="button"
                                onClick={() => toggleGroup(group.id)}
                                aria-expanded={isGroupOpen}
                                aria-controls={listId}
                                className="flex min-h-9 w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-xs font-semibold text-ink-muted transition-colors duration-150 hover:bg-canvas/70 hover:text-ink"
                            >
                                <span className="flex min-w-0 items-center gap-2.5">
                                    <GroupIcon
                                        aria-hidden="true"
                                        className="size-4 shrink-0"
                                    />
                                    <span className="truncate">
                                        {group.title}
                                    </span>
                                </span>
                                {isGroupOpen ? (
                                    <RiArrowDownSLine
                                        aria-hidden="true"
                                        className="size-4 shrink-0 opacity-75"
                                    />
                                ) : (
                                    <RiArrowRightSLine
                                        aria-hidden="true"
                                        className="size-4 shrink-0 opacity-75"
                                    />
                                )}
                            </button>
                        ) : (
                            <div className="flex items-center gap-2.5 px-3 py-1 text-xs font-semibold text-ink-muted">
                                <GroupIcon
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                                <span>{group.title}</span>
                            </div>
                        )}

                        {isGroupOpen && (
                            <ul id={listId} className="flex flex-col gap-1">
                                {group.items.map((item) => {
                                    const isActive =
                                        item.id === resolvedActiveNav;

                                    return (
                                        <li key={item.id}>
                                            <Link
                                                href={item.href}
                                                prefetch
                                                onClick={onNavigate}
                                                aria-current={
                                                    isActive
                                                        ? 'page'
                                                        : undefined
                                                }
                                                className={cn(
                                                    'flex min-h-10 items-center gap-3 rounded-full py-2 pr-3.5 pl-4 text-sm font-medium transition-colors duration-150',
                                                    isActive
                                                        ? 'bg-brand text-white shadow-xs'
                                                        : 'text-ink-muted hover:bg-canvas hover:text-ink active:bg-brand-soft/70',
                                                )}
                                            >
                                                <div
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-1.5 shrink-0 rounded-full',
                                                        isActive
                                                            ? 'bg-white'
                                                            : 'bg-current opacity-60',
                                                    )}
                                                />
                                                <span className="flex-1 truncate">
                                                    {item.label}
                                                </span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                );
            })}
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
                        'hidden shrink-0 flex-col justify-between gap-4 bg-shell py-6 transition-[width] duration-150 lg:sticky lg:top-0 lg:flex lg:max-h-dvh',
                        sidebarCollapsed ? 'w-[84px] px-3' : 'w-64 px-5',
                    )}
                >
                    <div className="flex min-h-0 flex-1 flex-col gap-5">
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
                                <img
                                    src="/images/logo.png"
                                    alt="Logo LMS Sekolah"
                                    className="size-9 shrink-0 object-contain"
                                />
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

                        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                            {renderNavList(sidebarCollapsed)}
                        </div>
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
                        className="relative z-10 flex max-h-dvh w-72 max-w-[85vw] flex-col justify-between gap-4 overflow-y-auto bg-shell p-5 shadow-xl"
                    >
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <img
                                        src="/images/logo.png"
                                        alt="Logo LMS Sekolah"
                                        className="size-9 shrink-0 object-contain"
                                    />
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
