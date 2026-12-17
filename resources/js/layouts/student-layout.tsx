import { Link, router, usePage } from '@inertiajs/react';
import {
    RiArrowRightSLine,
    RiBookOpenLine,
    RiCalendarScheduleLine,
    RiDashboard2Line,
    RiGraduationCapLine,
    RiLogoutBoxRLine,
    RiMenuLine,
    RiSettings3Line,
    RiUser3Line,
    RiUserLine,
} from '@remixicon/react';
import type { RemixiconComponentType } from '@remixicon/react';
import type { ReactNode } from 'react';
import { Fragment, useState } from 'react';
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
import { dashboard as siswaDashboard } from '@/routes/siswa';
import { index as absensiIndex } from '@/routes/siswa/absensi';
import { index as jadwalIndex } from '@/routes/siswa/jadwal';
import { index as kuisIndex } from '@/routes/siswa/kuis';
import { index as mataPelajaranIndex } from '@/routes/siswa/mata-pelajaran';
import { index as materiIndex } from '@/routes/siswa/materi';
import { index as nilaiIndex } from '@/routes/siswa/nilai';
import { index as pengaturanIndex } from '@/routes/siswa/pengaturan';
import { index as pengumumanIndex } from '@/routes/siswa/pengumuman';
import { index as profilIndex } from '@/routes/siswa/profil';
import { index as progresIndex } from '@/routes/siswa/progres';
import { index as tugasIndex } from '@/routes/siswa/tugas';
import type { StudentProfileSummary } from '@/types';

export type StudentNavId =
    | 'dashboard'
    | 'jadwal'
    | 'pengumuman'
    | 'mata-pelajaran'
    | 'materi'
    | 'tugas'
    | 'kuis'
    | 'absensi'
    | 'nilai'
    | 'progres'
    | 'profil'
    | 'pengaturan';

interface StudentNavItem {
    id: StudentNavId;
    label: string;
    href: string;
    badge?: number;
}

interface StudentNavGroup {
    id: string;
    title: string;
    Icon: RemixiconComponentType;
    collapsible: boolean;
    standalone?: boolean;
    items: StudentNavItem[];
}

interface StudentLayoutProps {
    title?: string;
    activeNav?: StudentNavId;
    breadcrumbs?: { label: string; href?: string }[];
    profile?: StudentProfileSummary;
    headerAction?: ReactNode;
    children: ReactNode;
}

export function StudentLayout({
    title = 'Dashboard Siswa',
    activeNav = 'dashboard',
    breadcrumbs,
    profile,
    headerAction,
    children,
}: StudentLayoutProps) {
    const { auth, flash, studentContext } = usePage().props;
    const resolvedName =
        studentContext?.nama_lengkap ||
        profile?.nama_lengkap ||
        auth.user?.nama?.trim() ||
        'Siswa';
    const resolvedNis =
        studentContext?.nis || profile?.nis || auth.user?.username || '-';
    const resolvedKelas = studentContext?.kelas_nama ?? profile?.kelas_nama;
    const resolvedWali = studentContext?.wali_kelas ?? profile?.wali_kelas;
    const resolvedSemester =
        studentContext?.semester_label ||
        profile?.semester_label ||
        'Semester Aktif';
    const fotoUrl = studentContext?.foto_profil_url ?? null;
    const unreadAnnouncements = studentContext?.unread_announcements ?? 0;

    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);

    const activeFlashText = flash?.success ?? flash?.error ?? null;
    const isFlashError = !flash?.success && Boolean(flash?.error);
    const showFlash = Boolean(
        activeFlashText && activeFlashText !== dismissedFlash,
    );
    const resolvedBreadcrumbs =
        breadcrumbs ??
        (activeNav === 'dashboard'
            ? [{ label: 'Portal Siswa' }, { label: title }]
            : [
                  { label: 'Dashboard', href: siswaDashboard.url() },
                  { label: title },
              ]);

    const navGroups: StudentNavGroup[] = [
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
                    href: siswaDashboard.url(),
                },
            ],
        },
        {
            id: 'menu-utama',
            title: 'Informasi',
            Icon: RiCalendarScheduleLine,
            collapsible: true,
            items: [
                {
                    id: 'jadwal',
                    label: 'Jadwal Pelajaran',
                    href: jadwalIndex.url(),
                },
                {
                    id: 'pengumuman',
                    label: 'Pengumuman',
                    href: pengumumanIndex.url(),
                    badge:
                        unreadAnnouncements > 0
                            ? unreadAnnouncements
                            : undefined,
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
                    id: 'mata-pelajaran',
                    label: 'Mata Pelajaran',
                    href: mataPelajaranIndex.url(),
                },
                {
                    id: 'materi',
                    label: 'Materi Pembelajaran',
                    href: materiIndex.url(),
                },
                {
                    id: 'tugas',
                    label: 'Tugas',
                    href: tugasIndex.url(),
                },
                {
                    id: 'kuis',
                    label: 'Kuis & Ujian',
                    href: kuisIndex.url(),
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
                    id: 'absensi',
                    label: 'Absensi',
                    href: absensiIndex.url(),
                },
                {
                    id: 'nilai',
                    label: 'Nilai Akademik',
                    href: nilaiIndex.url(),
                },
                {
                    id: 'progres',
                    label: 'Progres Belajar',
                    href: progresIndex.url(),
                },
            ],
        },
        {
            id: 'akun',
            title: 'Akun',
            Icon: RiSettings3Line,
            collapsible: true,
            items: [
                {
                    id: 'profil',
                    label: 'Profil Saya',
                    href: profilIndex.url(),
                },
                {
                    id: 'pengaturan',
                    label: 'Pengaturan',
                    href: pengaturanIndex.url(),
                },
            ],
        },
    ];

    const [openGroupId, setOpenGroupId] = useState<string | null>(
        () =>
            navGroups.find(
                (group) =>
                    group.collapsible &&
                    group.items.some((item) => item.id === activeNav),
            )?.id ?? null,
    );

    const toggleGroup = (groupId: string) => {
        setOpenGroupId((previousGroupId) =>
            previousGroupId === groupId ? null : groupId,
        );
    };

    const renderNavList = (collapsed: boolean, onNavigate?: () => void) => (
        <nav
            aria-label="Navigasi portal siswa"
            className="flex flex-col gap-1.5"
        >
            {navGroups.map((group) => {
                const GroupIcon = group.Icon;
                const hasActiveItem = group.items.some(
                    (item) => item.id === activeNav,
                );
                const isGroupOpen =
                    !group.collapsible || openGroupId === group.id;
                const listId = `${onNavigate ? 'mobile' : 'desktop'}-student-sidebar-group-${group.id}`;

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
                    const isActive = directItem.id === activeNav;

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
                                <span className="truncate">{group.title}</span>
                            </span>
                            <RiArrowRightSLine
                                aria-hidden="true"
                                className={cn(
                                    'size-4 shrink-0 opacity-75 transition-transform duration-200 motion-reduce:transition-none',
                                    isGroupOpen && 'rotate-90',
                                )}
                            />
                        </button>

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
                                        const isActive = item.id === activeNav;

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
                                                    {item.badge !==
                                                        undefined && (
                                                        <span
                                                            className={cn(
                                                                'rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
                                                                isActive
                                                                    ? 'bg-white/20 text-white'
                                                                    : 'bg-brand-soft text-brand-hover',
                                                            )}
                                                        >
                                                            {item.badge}
                                                        </span>
                                                    )}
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
                    aria-label="Sidebar portal siswa"
                    className={cn(
                        'hidden h-full shrink-0 flex-col justify-between bg-shell py-6 transition-[width] duration-150 lg:flex',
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
                                href={siswaDashboard.url()}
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
                                            Portal Siswa
                                        </span>
                                        <span className="text-xs font-medium text-ink-muted">
                                            LMS Sekolah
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
                        <div className="mt-4 rounded-2xl border border-border-subtle bg-card p-3.5 text-xs">
                            <p className="font-semibold text-ink">
                                {resolvedKelas
                                    ? `Kelas ${resolvedKelas}`
                                    : 'Belum Ada Kelas'}
                            </p>
                            {resolvedWali && (
                                <p className="mt-1 truncate text-ink-muted">
                                    Wali: {resolvedWali}
                                </p>
                            )}
                            <p className="mt-1.5 inline-flex rounded-md bg-brand-tint px-2 py-0.5 font-medium text-brand-hover">
                                {resolvedSemester}
                            </p>
                        </div>
                    )}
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
                                aria-controls="student-mobile-nav"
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

                        <div className="flex items-center gap-2">
                            {headerAction}

                            <Select
                                value=""
                                onValueChange={(value) => {
                                    if (value === 'profil') {
                                        router.visit(profilIndex.url());
                                    } else if (value === 'pengaturan') {
                                        router.visit(pengaturanIndex.url());
                                    } else if (value === 'logout') {
                                        router.post(logout.url());
                                    }
                                }}
                            >
                                <SelectTrigger
                                    aria-label="Menu akun siswa"
                                    className="h-auto min-h-11 w-auto gap-2 border border-border bg-card px-2.5 shadow-none hover:bg-canvas focus-visible:ring-brand data-[state=open]:bg-canvas"
                                >
                                    {fotoUrl ? (
                                        <img
                                            src={fotoUrl}
                                            alt={resolvedName}
                                            className="size-8 shrink-0 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span
                                            aria-hidden="true"
                                            className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand-hover"
                                        >
                                            {resolvedName ? (
                                                resolvedName
                                                    .charAt(0)
                                                    .toUpperCase()
                                            ) : (
                                                <RiUserLine />
                                            )}
                                        </span>
                                    )}
                                    <span className="hidden flex-col items-start text-left sm:flex">
                                        <span className="max-w-36 truncate text-sm leading-tight font-medium text-ink">
                                            {resolvedName}
                                        </span>
                                        <span className="text-[11px] leading-tight text-ink-muted tabular-nums">
                                            NIS {resolvedNis}
                                        </span>
                                    </span>
                                </SelectTrigger>

                                <SelectContent align="end" className="min-w-52">
                                    <SelectGroup>
                                        <SelectLabel className="text-xs font-normal text-ink-muted">
                                            {resolvedName} · NIS {resolvedNis}
                                        </SelectLabel>
                                        <SelectItem value="profil">
                                            <RiUser3Line className="size-4" />
                                            Profil Saya
                                        </SelectItem>
                                        <SelectItem value="pengaturan">
                                            <RiSettings3Line className="size-4" />
                                            Pengaturan
                                        </SelectItem>
                                        <SelectSeparator />
                                        <SelectItem
                                            value="logout"
                                            className="text-danger focus:text-danger"
                                        >
                                            <RiLogoutBoxRLine className="size-4" />
                                            Keluar
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>
                    </header>

                    <main
                        id="main-content"
                        className="min-h-0 flex-1 overflow-y-auto bg-canvas px-4 py-5 sm:px-6 lg:mb-5 lg:rounded-3xl lg:p-6"
                    >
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
                                <div className="flex items-center gap-2">
                                    <AlertIcon className="size-4 shrink-0" />
                                    <span>{activeFlashText}</span>
                                </div>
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

                        {children}
                    </main>
                </div>
            </div>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetContent
                    id="student-mobile-nav"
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
                                        Portal Siswa
                                    </SheetTitle>
                                    <SheetDescription className="text-xs text-ink-muted">
                                        {resolvedKelas
                                            ? `Kelas ${resolvedKelas}`
                                            : 'LMS Sekolah'}
                                    </SheetDescription>
                                </div>
                            </div>
                        </SheetHeader>

                        {renderNavList(false, () => setMobileMenuOpen(false))}
                    </div>

                    <SheetFooter className="p-0">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full justify-start text-danger hover:text-danger"
                            onClick={() => router.post(logout.url())}
                        >
                            <RiLogoutBoxRLine data-icon="inline-start" />
                            Keluar
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
}
