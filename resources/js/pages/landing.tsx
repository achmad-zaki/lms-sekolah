import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
    CO_CURRICULAR_ACTIVITIES,
    CURRICULUM_ITEMS,
    HERO_FACTS,
    LANDING_NAV_LINKS,
    PRINCIPAL_MESSAGE,
    SCHOOL_PROFILE,
    TESTIMONIALS,
} from '@/components/landing/landing-data';
import type {
    ActivityItem,
    CurriculumItem,
} from '@/components/landing/landing-data';
import {
    ArrowRightIcon,
    ArtsIcon,
    AthleticsIcon,
    ClockIcon,
    ComputerIcon,
    HumanitiesIcon,
    LanguageIcon,
    MailIcon,
    MapPinIcon,
    MathIcon,
    PerformingArtsIcon,
    PhoneIcon,
    PublicationIcon,
    ScienceIcon,
} from '@/components/landing/landing-icons';
import { CheckCircleIcon, CloseIcon, MenuIcon } from '@/components/lms/icons';
import { formatNumber } from '@/lib/format';
import { dashboard, home, login } from '@/routes';
import { index as classesIndex } from '@/routes/admin/kelas';
import { index as studentsIndex } from '@/routes/admin/siswa';

interface LandingStats {
    active_students: number;
    active_classes: number;
    qualified_teachers: number;
    extracurricular_clubs: number;
}

interface LandingPageProps {
    stats: LandingStats;
}

function CurriculumIcon({ name }: { name: CurriculumItem['icon'] }) {
    const className = 'size-5';

    switch (name) {
        case 'computer':
            return <ComputerIcon className={className} />;
        case 'math':
            return <MathIcon className={className} />;
        case 'science':
            return <ScienceIcon className={className} />;
        case 'language':
            return <LanguageIcon className={className} />;
        case 'humanities':
            return <HumanitiesIcon className={className} />;
        case 'arts':
            return <ArtsIcon className={className} />;
    }
}

function ActivityIcon({ name }: { name: ActivityItem['icon'] }) {
    const className = 'size-5';

    switch (name) {
        case 'athletics':
            return <AthleticsIcon className={className} />;
        case 'publication':
            return <PublicationIcon className={className} />;
        case 'performing':
            return <PerformingArtsIcon className={className} />;
    }
}

export default function Landing({ stats }: LandingPageProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [inquiryName, setInquiryName] = useState('');
    const [inquiryContact, setInquiryContact] = useState('');
    const [inquiryGrade, setInquiryGrade] = useState('Kelas X');
    const [inquiryError, setInquiryError] = useState<string | null>(null);
    const [inquirySubmitted, setInquirySubmitted] = useState(false);

    const mobileTriggerRef = useRef<HTMLButtonElement>(null);
    const drawerCloseRef = useRef<HTMLButtonElement>(null);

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

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
    };

    const handleInquirySubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedName = inquiryName.trim();
        const trimmedContact = inquiryContact.trim();

        if (trimmedName.length < 2) {
            setInquiryError(
                'Masukkan nama lengkap orang tua atau calon siswa.',
            );
            return;
        }

        if (trimmedContact.length < 5) {
            setInquiryError(
                'Masukkan alamat email atau nomor WhatsApp yang aktif.',
            );
            return;
        }

        setInquiryError(null);
        setInquirySubmitted(true);
    };

    const resetInquiryForm = () => {
        setInquiryName('');
        setInquiryContact('');
        setInquiryGrade('Kelas X');
        setInquiryError(null);
        setInquirySubmitted(false);
    };

    const statItems = [
        {
            label: 'Siswa Aktif Semester Genap',
            value: formatNumber(stats.active_students),
            note: 'Terdaftar di sistem LMS',
        },
        {
            label: 'Rombongan Belajar Aktif',
            value: formatNumber(stats.active_classes),
            note: 'Kelas X, XI, dan XII IPA/IPS',
        },
        {
            label: 'Guru & Tenaga Pendidik',
            value: `${formatNumber(stats.qualified_teachers)}+`,
            note: 'Pendidik tersertifikasi',
        },
        {
            label: 'Klub & Ekstrakurikuler',
            value: formatNumber(stats.extracurricular_clubs),
            note: 'Olahraga, sains, seni & pers',
        },
    ];

    return (
        <div className="min-h-dvh bg-shell text-ink">
            <Head title={`${SCHOOL_PROFILE.name} — Portal & Profil Sekolah`} />

            <a href="#main-content" className="skip-link">
                Lewati ke konten utama
            </a>

            <header className="sticky top-0 z-40 border-b border-border-subtle bg-shell/95 backdrop-blur-xs">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                    <Link
                        href={home.url()}
                        className="flex items-center gap-2.5 rounded-lg py-1 text-ink"
                    >
                        <img
                            src={SCHOOL_PROFILE.logoImage}
                            alt={`Logo ${SCHOOL_PROFILE.name}`}
                            className="size-10 shrink-0 object-contain"
                        />
                        <span className="flex flex-col">
                            <span className="text-base leading-tight font-bold tracking-tight text-ink">
                                {SCHOOL_PROFILE.name}
                            </span>
                            <span className="text-xs font-medium text-ink-muted">
                                {SCHOOL_PROFILE.accreditation}
                            </span>
                        </span>
                    </Link>

                    <nav
                        aria-label="Navigasi halaman utama"
                        className="hidden items-center gap-1 lg:flex"
                    >
                        {LANDING_NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                className="inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-medium text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink"
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            href={login.url()}
                            prefetch
                            className="hidden min-h-11 items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover sm:inline-flex"
                        >
                            <span>Masuk Portal LMS</span>
                            <ArrowRightIcon className="size-4" />
                        </Link>

                        <button
                            ref={mobileTriggerRef}
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="landing-mobile-drawer"
                            aria-label="Buka menu navigasi"
                            className="inline-flex size-11 items-center justify-center rounded-xl border border-border-subtle bg-card text-ink transition-colors duration-150 hover:bg-canvas lg:hidden"
                        >
                            <MenuIcon className="size-5" />
                        </button>
                    </div>
                </div>
            </header>

            {mobileMenuOpen && (
                <div
                    id="landing-mobile-drawer"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu navigasi mobile"
                    className="fixed inset-0 z-50 lg:hidden"
                >
                    <button
                        type="button"
                        aria-label="Tutup menu navigasi"
                        onClick={closeMobileMenu}
                        className="absolute inset-0 bg-ink/45"
                    />
                    <div className="relative ml-auto flex h-full w-80 max-w-[85vw] flex-col justify-between border-l border-border-subtle bg-shell p-5 shadow-xl">
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between gap-3">
                                <span className="flex items-center gap-2.5">
                                    <img
                                        src={SCHOOL_PROFILE.logoImage}
                                        alt={`Logo ${SCHOOL_PROFILE.name}`}
                                        className="size-9 shrink-0 object-contain"
                                    />
                                    <span className="text-base font-bold tracking-tight text-ink">
                                        {SCHOOL_PROFILE.name}
                                    </span>
                                </span>
                                <button
                                    ref={drawerCloseRef}
                                    type="button"
                                    onClick={closeMobileMenu}
                                    aria-label="Tutup menu"
                                    className="inline-flex size-11 items-center justify-center rounded-xl border border-border-subtle bg-card text-ink hover:bg-canvas"
                                >
                                    <CloseIcon className="size-5" />
                                </button>
                            </div>

                            <nav
                                aria-label="Navigasi mobile"
                                className="flex flex-col gap-1"
                            >
                                {LANDING_NAV_LINKS.map((item) => (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold text-ink hover:bg-canvas"
                                    >
                                        {item.label}
                                    </a>
                                ))}
                            </nav>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
                            <Link
                                href={login.url()}
                                onClick={() => setMobileMenuOpen(false)}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
                            >
                                <span>Masuk Portal LMS</span>
                                <ArrowRightIcon className="size-4" />
                            </Link>
                            <p className="text-xs text-ink-muted">
                                {SCHOOL_PROFILE.phone} · {SCHOOL_PROFILE.hours}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <main id="main-content">
                <section
                    id="beranda"
                    className="relative overflow-hidden bg-ink"
                >
                    <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[650px]">
                        <img
                            src={SCHOOL_PROFILE.heroImage}
                            alt={SCHOOL_PROFILE.heroImageAlt}
                            fetchPriority="high"
                            className="absolute inset-0 size-full object-cover object-[66%_center]"
                        />

                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-b from-[#0d1f1a]/82 via-[#0d1f1a]/74 to-[#0d1f1a]/88 lg:bg-gradient-to-r lg:from-[#0d1f1a]/92 lg:via-[#0d1f1a]/68 lg:to-[#0d1f1a]/15"
                        />

                        <div className="relative mx-auto flex min-h-[540px] max-w-6xl flex-col justify-center px-4 py-16 sm:min-h-[600px] sm:px-6 sm:py-20 lg:min-h-[650px] lg:px-8">
                            <div className="max-w-xl">
                                <p className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-white/95 backdrop-blur-xs">
                                    {SCHOOL_PROFILE.academicYear} ·{' '}
                                    {SCHOOL_PROFILE.accreditation}
                                </p>

                                <h1 className="mt-5 text-4xl leading-[1.08] font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
                                    Membangun Generasi Kritis, Kolaboratif, dan
                                    Siap Masa Depan
                                </h1>

                                <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 sm:text-lg">
                                    Lingkungan belajar SMA yang hangat dan
                                    terarah, memadukan pendampingan guru di
                                    kelas dengan portal LMS untuk memantau
                                    absensi, tugas, dan perkembangan siswa.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3">
                                    <a
                                        href="#ppdb"
                                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
                                    >
                                        <span>Informasi PPDB 2025/2026</span>
                                        <ArrowRightIcon className="size-4" />
                                    </a>

                                    <Link
                                        href={login.url()}
                                        prefetch
                                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/35 bg-white/12 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition-colors duration-150 hover:bg-white/20"
                                    >
                                        <span>Buka Portal LMS</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative border-t border-border-subtle bg-card">
                        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-border-subtle px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
                            {HERO_FACTS.map((fact) => (
                                <div
                                    key={fact.label}
                                    className="py-4 md:px-6 md:first:pl-0 md:last:pr-0"
                                >
                                    <p className="text-xs font-semibold tracking-wide text-brand uppercase">
                                        {fact.label}
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-ink">
                                        {fact.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="tentang"
                    className="scroll-mt-24 py-16 sm:py-20 lg:py-24"
                >
                    <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
                        <div className="lg:col-span-6">
                            <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                                Tentang Kami
                            </p>
                            <h2 className="mt-2.5 text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
                                Belajar Dimulai Bersama Kami
                            </h2>
                            <p className="mt-5 text-base leading-relaxed text-ink-muted">
                                Di {SCHOOL_PROFILE.name}, setiap siswa didorong
                                untuk memahami konsep secara mendalam melalui
                                diskusi kelas, praktikum laboratorium, serta
                                bimbingan wali kelas yang mengenal potensi
                                masing-masing anak.
                            </p>
                            <p className="mt-4 text-base leading-relaxed text-ink-muted">
                                Kami memadukan pengajaran tatap muka dengan
                                Portal LMS Sekolah sehingga kehadiran harian,
                                pengumpulan tugas, dan administrasi SPP tersaji
                                transparan bagi guru maupun orang tua.
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-4">
                                <a
                                    href="#kurikulum"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-subtle bg-card px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-brand hover:text-brand"
                                >
                                    <span>Lihat Ringkasan Kurikulum</span>
                                    <ArrowRightIcon className="size-4" />
                                </a>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <article className="rounded-2xl border border-border-subtle bg-card p-6 sm:p-8">
                                <p className="text-xs font-semibold tracking-wider text-accent-ink uppercase">
                                    {PRINCIPAL_MESSAGE.eyebrow}
                                </p>

                                <blockquote className="mt-4 border-l-2 border-brand pl-4 text-base leading-relaxed font-medium text-ink sm:text-lg">
                                    “{PRINCIPAL_MESSAGE.quote}”
                                </blockquote>

                                <div className="mt-5 flex items-center gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-brand-hover"
                                    >
                                        HK
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-ink">
                                            {PRINCIPAL_MESSAGE.name}
                                        </p>
                                        <p className="text-xs text-ink-muted">
                                            {PRINCIPAL_MESSAGE.role}
                                        </p>
                                    </div>
                                </div>

                                <ul className="mt-6 space-y-2.5 border-t border-border-subtle pt-5">
                                    {PRINCIPAL_MESSAGE.pillars.map((pillar) => (
                                        <li
                                            key={pillar}
                                            className="flex items-start gap-2.5 text-sm text-ink-muted"
                                        >
                                            <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                                            <span>{pillar}</span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="stats-heading"
                    className="bg-brand py-14 text-white sm:py-16"
                >
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="text-xs font-semibold tracking-wider text-brand-soft uppercase">
                                    Sekolah dalam Angka
                                </p>
                                <h2
                                    id="stats-heading"
                                    className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
                                >
                                    Ringkasan Komunitas {SCHOOL_PROFILE.name}
                                </h2>
                            </div>
                            <Link
                                href={dashboard.url()}
                                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
                            >
                                <span>Lihat data lengkap di LMS</span>
                                <ArrowRightIcon className="size-4" />
                            </Link>
                        </div>

                        <dl className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {statItems.map((item) => (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-white/15 bg-white/10 p-5"
                                >
                                    <dt className="text-xs font-medium text-white/85">
                                        {item.label}
                                    </dt>
                                    <dd className="mt-2 text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
                                        {item.value}
                                    </dd>
                                    <p className="mt-1.5 text-xs text-white/80">
                                        {item.note}
                                    </p>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section
                    id="kurikulum"
                    className="scroll-mt-24 py-16 sm:py-20 lg:py-24"
                >
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl">
                            <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                                Ringkasan Kurikulum
                            </p>
                            <h2 className="mt-2.5 text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
                                Enam Bidang Utama yang Seimbang dan Terukur
                            </h2>
                            <p className="mt-3 text-base leading-relaxed text-ink-muted">
                                Kurikulum kami dirancang untuk memperkuat
                                pondasi akademik peminatan IPA dan IPS sekaligus
                                membuka ruang eksplorasi teknologi, bahasa, dan
                                seni.
                            </p>
                        </div>

                        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {CURRICULUM_ITEMS.map((item) => (
                                <article
                                    key={item.id}
                                    className="flex flex-col rounded-2xl border border-border-subtle bg-card p-6 transition-colors duration-150 hover:border-brand/60"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-brand-tint text-brand">
                                            <CurriculumIcon name={item.icon} />
                                        </span>
                                        <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-ink-muted">
                                            {item.gradeNote}
                                        </span>
                                    </div>

                                    <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                                        {item.description}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="kegiatan"
                    className="scroll-mt-24 border-y border-border-subtle bg-canvas/60 py-16 sm:py-20 lg:py-24"
                >
                    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
                        <div className="lg:col-span-5">
                            <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                                Kegiatan Kokurikuler
                            </p>
                            <h2 className="mt-2.5 text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
                                Bertumbuh Aktif di Luar Ruang Kelas
                            </h2>
                            <p className="mt-4 text-base leading-relaxed text-ink-muted">
                                Pembelajaran tidak berhenti saat bel terakhir
                                berbunyi. Melalui kegiatan kokurikuler dan
                                ekstrakurikuler terjadwal, siswa belajar
                                kepemimpinan, manajemen waktu, dan kerja tim.
                            </p>

                            <div className="mt-6 rounded-2xl border border-border-subtle bg-card p-5">
                                <p className="text-xs font-semibold tracking-wide text-accent-ink uppercase">
                                    Jadwal Rutin Mingguan
                                </p>
                                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                                    Setiap siswa kelas X dan XI memilih minimal
                                    satu klub minat bakat yang didampingi oleh
                                    pembina guru maupun pelatih eksternal.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 lg:col-span-7">
                            {CO_CURRICULAR_ACTIVITIES.map((activity) => (
                                <article
                                    key={activity.id}
                                    className="rounded-2xl border border-border-subtle bg-card p-6"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover">
                                            <ActivityIcon
                                                name={activity.icon}
                                            />
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h3 className="text-lg font-bold tracking-tight text-ink">
                                                    {activity.title}
                                                </h3>
                                                <span className="text-xs font-medium text-ink-muted">
                                                    {activity.schedule}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                                                {activity.description}
                                            </p>

                                            <ul className="mt-3.5 flex flex-wrap gap-2">
                                                {activity.highlights.map(
                                                    (tag) => (
                                                        <li
                                                            key={tag}
                                                            className="rounded-md border border-border-subtle bg-shell px-2.5 py-1 text-xs font-medium text-ink"
                                                        >
                                                            {tag}
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    aria-labelledby="testimonials-heading"
                    className="py-16 sm:py-20"
                >
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="max-w-2xl">
                            <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                                Suara Komunitas Sekolah
                            </p>
                            <h2
                                id="testimonials-heading"
                                className="mt-2.5 text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl"
                            >
                                Pengalaman Orang Tua dan Siswa
                            </h2>
                        </div>

                        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
                            {TESTIMONIALS.map((item) => (
                                <figure
                                    key={item.id}
                                    className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-card p-6 sm:p-7"
                                >
                                    <blockquote className="text-base leading-relaxed text-ink">
                                        “{item.quote}”
                                    </blockquote>
                                    <figcaption className="mt-6 border-t border-border-subtle pt-4">
                                        <p className="text-sm font-bold text-ink">
                                            {item.name}
                                        </p>
                                        <p className="text-xs text-ink-muted">
                                            {item.role}
                                        </p>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                </section>

                <section
                    id="ppdb"
                    className="scroll-mt-24 pb-16 sm:pb-20 lg:pb-24"
                >
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-brand-bar-border/40 bg-brand-tint p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-10">
                            <div className="lg:col-span-6">
                                <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                                    Penerimaan Peserta Didik Baru
                                </p>
                                <h2 className="mt-2.5 text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
                                    Ingin Tahu Lebih Lanjut Tentang PPDB &amp;
                                    Kunjungan Sekolah?
                                </h2>
                                <p className="mt-4 text-base leading-relaxed text-ink-muted">
                                    Tinggalkan kontak Anda untuk menerima brosur
                                    biaya pendidikan, jadwal observasi siswa,
                                    dan alur pendaftaran{' '}
                                    {SCHOOL_PROFILE.academicYear}.
                                </p>

                                <div className="mt-6 flex flex-wrap items-center gap-3">
                                    <Link
                                        href={login.url()}
                                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-control bg-card px-4 py-2.5 text-sm font-semibold text-ink transition-colors duration-150 hover:border-brand hover:text-brand"
                                    >
                                        <span>Masuk Portal LMS Sekolah</span>
                                        <ArrowRightIcon className="size-4" />
                                    </Link>
                                </div>
                            </div>

                            <div className="lg:col-span-6">
                                <div className="rounded-2xl border border-border-subtle bg-card p-6">
                                    {inquirySubmitted ? (
                                        <div
                                            role="status"
                                            className="flex flex-col gap-3"
                                        >
                                            <div className="flex items-center gap-2 text-brand">
                                                <CheckCircleIcon className="size-5 shrink-0" />
                                                <h3 className="text-base font-bold text-ink">
                                                    Permintaan Informasi
                                                    Tercatat
                                                </h3>
                                            </div>
                                            <p className="text-sm leading-relaxed text-ink-muted">
                                                Terima kasih,{' '}
                                                <span className="font-semibold text-ink">
                                                    {inquiryName.trim()}
                                                </span>
                                                . Brosur PPDB untuk pilihan{' '}
                                                <span className="font-semibold text-ink">
                                                    {inquiryGrade}
                                                </span>{' '}
                                                akan dikirimkan ke{' '}
                                                <span className="font-semibold text-ink">
                                                    {inquiryContact.trim()}
                                                </span>{' '}
                                                pada jam layanan tata usaha.
                                            </p>
                                            <div>
                                                <button
                                                    type="button"
                                                    onClick={resetInquiryForm}
                                                    className="inline-flex min-h-11 items-center rounded-xl border border-border-subtle bg-shell px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas"
                                                >
                                                    Kirim Permintaan Lain
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={handleInquirySubmit}
                                            noValidate
                                            className="flex flex-col gap-4"
                                        >
                                            <h3 className="text-base font-bold text-ink">
                                                Minta Brosur &amp; Jadwal PPDB
                                            </h3>

                                            <div>
                                                <label
                                                    htmlFor="inquiry-name"
                                                    className="block text-sm font-medium text-ink"
                                                >
                                                    Nama Orang Tua / Calon Siswa
                                                </label>
                                                <input
                                                    id="inquiry-name"
                                                    type="text"
                                                    value={inquiryName}
                                                    onChange={(event) =>
                                                        setInquiryName(
                                                            event.target.value,
                                                        )
                                                    }
                                                    placeholder="Contoh: Budi Santoso"
                                                    className="mt-1.5 min-h-11 w-full rounded-xl border border-border-control bg-card px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label
                                                        htmlFor="inquiry-contact"
                                                        className="block text-sm font-medium text-ink"
                                                    >
                                                        Email atau WhatsApp
                                                    </label>
                                                    <input
                                                        id="inquiry-contact"
                                                        type="text"
                                                        value={inquiryContact}
                                                        onChange={(event) =>
                                                            setInquiryContact(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        placeholder="0812-xxxx atau email"
                                                        className="mt-1.5 min-h-11 w-full rounded-xl border border-border-control bg-card px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/70"
                                                    />
                                                </div>

                                                <div>
                                                    <label
                                                        htmlFor="inquiry-grade"
                                                        className="block text-sm font-medium text-ink"
                                                    >
                                                        Jenjang Tujuan
                                                    </label>
                                                    <select
                                                        id="inquiry-grade"
                                                        value={inquiryGrade}
                                                        onChange={(event) =>
                                                            setInquiryGrade(
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        className="mt-1.5 min-h-11 w-full rounded-xl border border-border-control bg-card px-3.5 py-2 text-sm text-ink"
                                                    >
                                                        <option value="Kelas X">
                                                            Kelas X (Siswa Baru)
                                                        </option>
                                                        <option value="Kelas XI">
                                                            Kelas XI (Pindahan)
                                                        </option>
                                                        <option value="Kelas XII">
                                                            Kelas XII (Pindahan)
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>

                                            {inquiryError && (
                                                <p
                                                    role="alert"
                                                    className="rounded-lg bg-danger-soft px-3 py-2 text-xs font-semibold text-danger"
                                                >
                                                    {inquiryError}
                                                </p>
                                            )}

                                            <button
                                                type="submit"
                                                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-hover"
                                            >
                                                <span>
                                                    Kirim Permintaan Informasi
                                                </span>
                                                <ArrowRightIcon className="size-4" />
                                            </button>
                                        </form>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="bg-ink text-white">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1">
                                    <img
                                        src={SCHOOL_PROFILE.logoImage}
                                        alt={`Logo ${SCHOOL_PROFILE.name}`}
                                        className="size-full object-contain"
                                    />
                                </span>
                                <div>
                                    <p className="text-base font-bold text-white">
                                        {SCHOOL_PROFILE.name}
                                    </p>
                                    <p className="text-xs text-white/70">
                                        {SCHOOL_PROFILE.accreditation}
                                    </p>
                                </div>
                            </div>

                            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
                                Sekolah menengah atas dengan pendekatan akademik
                                terukur, pendampingan karakter, dan portal LMS
                                sekolah terintegrasi.
                            </p>
                        </div>

                        <div className="lg:col-span-2">
                            <h3 className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                                Navigasi
                            </h3>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                {LANDING_NAV_LINKS.map((item) => (
                                    <li key={item.href}>
                                        <a
                                            href={item.href}
                                            className="inline-flex min-h-8 items-center text-white/85 transition-colors hover:text-white"
                                        >
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="lg:col-span-3">
                            <h3 className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                                Portal Akademik LMS
                            </h3>
                            <ul className="mt-4 space-y-2.5 text-sm">
                                <li>
                                    <Link
                                        href={dashboard.url()}
                                        className="inline-flex min-h-8 items-center text-white/85 transition-colors hover:text-white"
                                    >
                                        Ringkasan Dashboard
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={studentsIndex.url()}
                                        className="inline-flex min-h-8 items-center text-white/85 transition-colors hover:text-white"
                                    >
                                        Direktori Siswa
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={classesIndex.url()}
                                        className="inline-flex min-h-8 items-center text-white/85 transition-colors hover:text-white"
                                    >
                                        Kelas &amp; Materi
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href={dashboard.url()}
                                        className="inline-flex min-h-8 items-center text-white/85 transition-colors hover:text-white"
                                    >
                                        Pembayaran SPP
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div className="lg:col-span-3">
                            <h3 className="text-xs font-semibold tracking-wider text-white/70 uppercase">
                                Kontak &amp; Jam Layanan
                            </h3>
                            <ul className="mt-4 space-y-3 text-sm text-white/80">
                                <li className="flex items-start gap-2.5">
                                    <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand-soft" />
                                    <span>{SCHOOL_PROFILE.address}</span>
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <PhoneIcon className="size-4 shrink-0 text-brand-soft" />
                                    <span>{SCHOOL_PROFILE.phone}</span>
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <MailIcon className="size-4 shrink-0 text-brand-soft" />
                                    <span>{SCHOOL_PROFILE.email}</span>
                                </li>
                                <li className="flex items-center gap-2.5">
                                    <ClockIcon className="size-4 shrink-0 text-brand-soft" />
                                    <span>{SCHOOL_PROFILE.hours}</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row sm:items-center">
                        <p>
                            © 2026 {SCHOOL_PROFILE.name}. Seluruh hak cipta
                            dilindungi.
                        </p>
                        <p>{SCHOOL_PROFILE.academicYear}</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
