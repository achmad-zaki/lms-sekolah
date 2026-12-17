import { CredentialDialog } from '@/components/lms/credential-dialog';
import { AlertIcon, CloseIcon, CollapseIcon } from '@/components/lms/icons';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { dashboard } from '@/routes/admin';
import { index as absensiIndex } from '@/routes/admin/absensi';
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
    RiArrowRightSLine,
    RiBarChartBoxLine,
    RiBookOpenLine,
    RiDashboard2Line,
    RiDatabase2Line,
    RiGlobalLine,
    RiGraduationCapLine,
    RiLogoutBoxRLine,
    RiMegaphoneLine,
    RiMenuLine,
    RiSettings3Line,
    RiUserLine,
} from '@remixicon/react';
import type { ReactNode } from 'react';
import { Fragment, useEffect, useState } from 'react';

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

export interface BreadcrumbEntry {
    label: string;
    href?: string;
}

interface LmsLayoutProps {
    title: string;
    activeNav: AdminNavId | LegacyNavId;
    semester: Semester;
    onSemesterChange?: (semester: Semester) => void;
    headerAction?: ReactNode;
    breadcrumbs?: BreadcrumbEntry[];
    isLoading?: boolean;
    children: ReactNode;
}

function buildDefaultBreadcrumbs(
    navGroups: NavGroup[],
    activeNavId: AdminNavId,
    dashboardHref: string,
    pageTitle: string,
): BreadcrumbEntry[] {
    if (activeNavId === 'dashboard') {
        return [{ label: 'Dashboard' }];
    }

    for (const group of navGroups) {
        const matchedItem = group.items.find((item) => item.id === activeNavId);
        if (matchedItem) {
            return [
                { label: 'Dashboard', href: dashboardHref },
                { label: group.title },
                { label: matchedItem.label },
            ];
        }
    }

    return [{ label: 'Dashboard', href: dashboardHref }, { label: pageTitle }];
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
    breadcrumbs,
    isLoading = false,
    children,
}: LmsLayoutProps) {
    const { auth, flash } = usePage().props;
    const userName = auth.user?.nama.trim();
    const userEmail = auth.user?.email?.trim();
    const userRoleLabel =
        auth.user?.role === 'admin'
            ? 'Admin'
            : auth.user?.role === 'guru'
              ? 'Guru'
              : auth.user?.role === 'siswa'
                ? 'Siswa'
                : undefined;
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);
    const [dismissedCredential, setDismissedCredential] = useState<string | null>(
        null,
    );
    const [networkError, setNetworkError] = useState<string | null>(null);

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
                    href: dashboard.url(),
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
                    href: siswaIndex.url(),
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
            title: 'Pengumuman',
            Icon: RiMegaphoneLine,
            collapsible: false,
            standalone: true,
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
    ];

    const [openGroupId, setOpenGroupId] = useState<string | null>(
        () =>
            navGroups.find((group) =>
                group.items.some((item) => item.id === resolvedActiveNav),
            )?.id ?? null,
    );

    const toggleGroup = (groupId: string) => {
        setOpenGroupId((previousGroupId) =>
            previousGroupId === groupId ? null : groupId,
        );
    };

    const resolvedBreadcrumbs =
        breadcrumbs ??
        buildDefaultBreadcrumbs(
            navGroups,
            resolvedActiveNav,
            dashboard.url(),
            title,
        );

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

    const activeFlashText = flash?.success ?? flash?.error ?? null;
    const isFlashError = !flash?.success && Boolean(flash?.error);
    const showFlash = Boolean(
        activeFlashText && activeFlashText !== dismissedFlash,
    );
    const credentialKey = flash?.credential
        ? `${flash.credential.role}:${flash.credential.username}:${flash.credential.password}`
        : null;
    const activeCredential =
        flash?.credential && credentialKey !== dismissedCredential
            ? flash.credential
            : null;

    const renderNavList = (collapsed: boolean, onNavigate?: () => void) => (
        <nav
            aria-label="Navigasi utama LMS Sekolah"
            className="flex flex-col gap-1.5"
        >
            {navGroups.map((group) => {
                const GroupIcon = group.Icon;
                const hasActiveItem = group.items.some(
                    (item) => item.id === resolvedActiveNav,
                );
                const isGroupOpen =
                    !group.collapsible || openGroupId === group.id;
                const listId = `${onNavigate ? 'mobile' : 'desktop'}-sidebar-group-${group.id}`;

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
                                    'flex min-h-11 items-center justify-center rounded-lg px-2 py-2 text-sm font-medium transition-colors duration-150',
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
                                setOpenGroupId(group.id);
                            }}
                            className={cn(
                                'flex min-h-11 items-center justify-center rounded-lg px-2 py-2 text-sm font-medium transition-colors duration-150',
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
                                'flex min-h-10 items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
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
                    <div key={group.id} className="flex flex-col">
                        {group.collapsible ? (
                            <button
                                type="button"
                                onClick={() => toggleGroup(group.id)}
                                aria-expanded={isGroupOpen}
                                aria-controls={listId}
                                className={cn(
                                    'flex min-h-10 w-full items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-left text-sm font-medium transition-colors duration-150',
                                    hasActiveItem
                                        ? 'text-ink'
                                        : 'text-ink-muted hover:bg-canvas hover:text-ink',
                                )}
                            >
                                <span className="flex min-w-0 items-center gap-3">
                                    <GroupIcon
                                        aria-hidden="true"
                                        className="size-5 shrink-0"
                                    />
                                    <span className="truncate">
                                        {group.title}
                                    </span>
                                </span>
                                <RiArrowRightSLine
                                    aria-hidden="true"
                                    className={cn(
                                        'size-4 shrink-0 opacity-75 transition-transform duration-200 motion-reduce:transition-none',
                                        isGroupOpen && 'rotate-90',
                                    )}
                                />
                            </button>
                        ) : (
                            <div className="flex min-h-10 items-center gap-3 px-3.5 py-2 text-sm font-medium text-ink-muted">
                                <GroupIcon
                                    aria-hidden="true"
                                    className="size-5 shrink-0"
                                />
                                <span className="truncate">{group.title}</span>
                            </div>
                        )}

                        <div
                            className={cn(
                                'grid transition-[grid-template-rows] ease-out motion-reduce:transition-none',
                                isGroupOpen
                                    ? 'grid-rows-[1fr] duration-200'
                                    : 'grid-rows-[0fr] duration-150',
                            )}
                        >
                            <div className="min-h-0 overflow-hidden">
                                <ul
                                    id={listId}
                                    inert={!isGroupOpen}
                                    className="mt-1 ml-6 flex flex-col gap-1 pl-3"
                                >
                                    {group.items.map((item) => {
                                        const isActive =
                                            item.id === resolvedActiveNav;

                                        return (
                                            <li
                                                key={item.id}
                                                className="relative before:absolute before:-top-1 before:bottom-0 before:-left-3 before:border-l before:border-brand-bar-border after:absolute after:top-1/2 after:-left-3 after:w-3 after:border-t after:border-brand-bar-border first:before:top-0 last:before:bottom-1/2"
                                            >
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
                                                        'flex min-h-9 items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:-outline-offset-2 focus-visible:outline-current',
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
                            </div>
                        </div>
                    </div>
                );
            })}
        </nav>
    );

    return (
        <div className="fixed inset-0 overflow-hidden overscroll-none bg-shell text-ink">
            <a href="#main-content" className="skip-link">
                Lewati ke konten utama
            </a>

            <div className="mx-auto flex h-full max-w-[1600px]">
                <aside
                    aria-label="Sidebar navigasi"
                    className={cn(
                        'hidden h-full shrink-0 flex-col bg-shell py-6 transition-[width] duration-150 lg:flex',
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
                                href={dashboard.url()}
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
                </aside>

                <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:pr-5">
                    <header className="flex shrink-0 items-center justify-between gap-3 bg-shell px-4 py-3.5 sm:px-6 lg:px-2 lg:py-5">
                        <div className="flex min-w-0 items-center gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-nav-drawer"
                                aria-label="Buka menu navigasi"
                                className="shrink-0 lg:hidden"
                            >
                                <RiMenuLine />
                            </Button>

                            <div className="flex min-w-0 flex-col gap-1">
                                <Breadcrumb>
                                    <BreadcrumbList className="text-xs sm:gap-1.5">
                                        {resolvedBreadcrumbs.map(
                                            (entry, index) => {
                                                const isLast =
                                                    index ===
                                                    resolvedBreadcrumbs.length -
                                                        1;

                                                return (
                                                    <Fragment
                                                        key={`${entry.label}-${index}`}
                                                    >
                                                        {index > 0 && (
                                                            <BreadcrumbSeparator />
                                                        )}
                                                        <BreadcrumbItem>
                                                            {isLast ? (
                                                                <BreadcrumbPage>
                                                                    {
                                                                        entry.label
                                                                    }
                                                                </BreadcrumbPage>
                                                            ) : entry.href ? (
                                                                <BreadcrumbLink
                                                                    asChild
                                                                >
                                                                    <Link
                                                                        href={
                                                                            entry.href
                                                                        }
                                                                    >
                                                                        {
                                                                            entry.label
                                                                        }
                                                                    </Link>
                                                                </BreadcrumbLink>
                                                            ) : (
                                                                <span>
                                                                    {
                                                                        entry.label
                                                                    }
                                                                </span>
                                                            )}
                                                        </BreadcrumbItem>
                                                    </Fragment>
                                                );
                                            },
                                        )}
                                    </BreadcrumbList>
                                </Breadcrumb>

                                <h1 className="truncate text-[clamp(1.25rem,2vw,1.625rem)] leading-tight font-semibold tracking-tight text-ink">
                                    {title}
                                </h1>
                            </div>
                        </div>
                        <Select
                            value=""
                            onValueChange={(value) => {
                                if (value === 'pengaturan') {
                                    router.visit(
                                        pengaturanIndex.url(semesterQuery),
                                    );
                                } else if (value === 'logout') {
                                    router.post(logout.url());
                                }
                            }}
                        >
                            <SelectTrigger
                                aria-label="Menu akun"
                                className="h-auto min-h-11 w-auto gap-2 border border-border bg-transparent px-2 shadow-none hover:bg-canvas focus-visible:ring-brand data-[state=open]:bg-canvas"
                            >
                                <span
                                    aria-hidden="true"
                                    className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand-hover"
                                >
                                    {userName ? (
                                        userName.charAt(0).toUpperCase()
                                    ) : (
                                        <RiUserLine />
                                    )}
                                </span>
                                {userName && (
                                    <span className="hidden max-w-36 truncate text-sm leading-tight font-medium text-ink sm:block">
                                        {userName}
                                    </span>
                                )}
                            </SelectTrigger>
                            <SelectContent
                                align="end"
                                className="w-64 max-w-[calc(100vw-2rem)] motion-reduce:animate-none"
                            >
                                <SelectGroup>
                                    {auth.user && (
                                        <>
                                            <SelectLabel className="flex flex-col gap-1">
                                                <span className="text-sm font-semibold wrap-anywhere text-popover-foreground">
                                                    {userName}
                                                </span>
                                                {userEmail && (
                                                    <span className="wrap-anywhere">
                                                        {userEmail}
                                                    </span>
                                                )}
                                                {userRoleLabel && (
                                                    <span>{userRoleLabel}</span>
                                                )}
                                            </SelectLabel>
                                            <SelectSeparator />
                                        </>
                                    )}
                                    <SelectItem value="pengaturan">
                                        <RiSettings3Line aria-hidden="true" />
                                        Pengaturan
                                    </SelectItem>
                                </SelectGroup>
                                <SelectSeparator />
                                <SelectGroup>
                                    <SelectItem
                                        value="logout"
                                        className="text-danger focus:text-danger"
                                    >
                                        <RiLogoutBoxRLine aria-hidden="true" />
                                        Logout
                                    </SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </header>

                    <main
                        id="main-content"
                        tabIndex={-1}
                        aria-busy={isLoading}
                        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-canvas p-3.5 sm:p-5 md:rounded-[24px] lg:mb-5 lg:p-6"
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

            <CredentialDialog
                credential={activeCredential}
                onClose={() => {
                    if (credentialKey) {
                        setDismissedCredential(credentialKey);
                    }
                }}
            />

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetContent
                    id="mobile-nav-drawer"
                    side="left"
                    className="flex w-72 max-w-[85vw] flex-col justify-between gap-4 overflow-y-auto bg-shell p-5"
                >
                    <div className="flex flex-col gap-6">
                        <SheetHeader className="p-0">
                            <div className="flex items-center gap-2.5 pr-8">
                                <img
                                    src="/images/logo.png"
                                    alt="Logo LMS Sekolah"
                                    className="size-9 shrink-0 object-contain"
                                />
                                <div>
                                    <SheetTitle className="text-base leading-tight font-bold text-ink">
                                        LMS Sekolah
                                    </SheetTitle>
                                    <SheetDescription className="text-xs text-ink-muted">
                                        TA 2025/2026
                                    </SheetDescription>
                                </div>
                            </div>
                        </SheetHeader>

                        {renderNavList(false, () => setMobileMenuOpen(false))}
                    </div>

                    <SheetFooter className="p-0">
                        <p className="text-xs text-ink-muted">
                            Tekan Escape untuk menutup panel menu.
                        </p>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
}
