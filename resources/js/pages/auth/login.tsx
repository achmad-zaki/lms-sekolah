import { SCHOOL_PROFILE } from '@/components/landing/landing-data';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import { home } from '@/routes';
import { store as loginStore } from '@/routes/login';
import { request } from '@/routes/password';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    RiArrowLeftLine,
    RiArrowRightLine,
    RiCheckboxCircleLine,
    RiEyeCloseLine,
    RiEyeLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useState } from 'react';

const PORTAL_HIGHLIGHTS = [
    'Pantau kehadiran harian siswa per tingkat kelas',
    'Kelola data rombel, mata pelajaran, dan pengumpulan tugas',
] as const;

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            username: '',
            password: '',
            remember: true,
        });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post(loginStore.url(), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-2">
            <Head title={`Masuk Portal LMS — ${SCHOOL_PROFILE.name}`} />

            <a href="#login-form-area" className="skip-link">
                Lewati ke form masuk
            </a>

            <aside
                aria-label="Informasi sekolah"
                className="relative hidden overflow-hidden bg-ink lg:flex lg:flex-col lg:justify-between"
            >
                <img
                    src={SCHOOL_PROFILE.heroImage}
                    alt={SCHOOL_PROFILE.heroImageAlt}
                    fetchPriority="high"
                    className="absolute inset-0 size-full object-cover object-[66%_center]"
                />

                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0d1f1a]/95 via-[#0d1f1a]/68 to-[#0d1f1a]/52"
                />

                <div className="relative z-10 p-10">
                    <Link
                        href={home.url()}
                        className="inline-flex items-center gap-3 rounded-xl py-1 text-white"
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/95 p-1">
                            <img
                                src={SCHOOL_PROFILE.logoImage}
                                alt={`Logo ${SCHOOL_PROFILE.name}`}
                                className="size-full object-contain"
                            />
                        </span>
                        <span className="flex flex-col">
                            <span className="text-base leading-tight font-bold tracking-tight text-white">
                                {SCHOOL_PROFILE.name}
                            </span>
                            <span className="text-xs font-medium text-white/80">
                                {SCHOOL_PROFILE.accreditation}
                            </span>
                        </span>
                    </Link>
                </div>

                <div className="relative z-10 p-10">
                    <p className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white/95 backdrop-blur-xs">
                        {SCHOOL_PROFILE.academicYear}
                    </p>

                    <h2 className="mt-4 max-w-md text-3xl leading-tight font-bold tracking-tight text-white">
                        Satu portal terpadu untuk aktivitas belajar dan
                        administrasi sekolah.
                    </h2>

                    <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">
                        Lihat ringkasan kelas, data siswa, dan laporan
                        kehadiran.
                    </p>

                    <ul className="mt-6 flex flex-col gap-2.5 border-t border-white/15 pt-5">
                        {PORTAL_HIGHLIGHTS.map((item) => (
                            <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm text-white/90"
                            >
                                <RiCheckboxCircleLine
                                    aria-hidden="true"
                                    className="mt-0.5 size-4 shrink-0 text-brand-soft"
                                />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </aside>

            <div className="flex min-h-dvh flex-col justify-between px-4 py-6 sm:px-8 lg:px-12">
                <header className="mx-auto flex w-full max-w-md items-center justify-between gap-3">
                    <Button variant="ghost" asChild>
                        <Link href={home.url()}>
                            <RiArrowLeftLine data-icon="inline-start" />
                            Kembali ke Beranda
                        </Link>
                    </Button>

                    <span className="inline-flex items-center gap-2 lg:hidden">
                        <img
                            src={SCHOOL_PROFILE.logoImage}
                            alt={`Logo ${SCHOOL_PROFILE.name}`}
                            className="size-8 shrink-0 object-contain"
                        />
                        <span className="text-xs font-bold text-foreground">
                            LMS Sekolah
                        </span>
                    </span>
                </header>

                <main
                    id="login-form-area"
                    className="mx-auto my-8 w-full max-w-md"
                >
                    <Card>
                        <CardHeader>
                            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                                Portal Akademik · {SCHOOL_PROFILE.academicYear}
                            </p>
                            <CardTitle>
                                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                    Masuk ke Portal LMS
                                </h1>
                            </CardTitle>
                            <CardDescription>
                                Gunakan akun sekolah Anda untuk membuka
                                ringkasan akademik, data siswa, dan kelas.
                            </CardDescription>
                        </CardHeader>

                        <CardContent>
                            <form onSubmit={handleSubmit} noValidate>
                                <FieldGroup className="gap-5">
                                    <Field
                                        data-invalid={Boolean(errors.username)}
                                    >
                                        <FieldLabel htmlFor="login-identifier">
                                            Email atau NIS / NIP
                                        </FieldLabel>
                                        <Input
                                            id="login-identifier"
                                            name="username"
                                            type="text"
                                            autoComplete="username"
                                            value={data.username}
                                            onChange={(event) => {
                                                setData(
                                                    'username',
                                                    event.target.value,
                                                );
                                                clearErrors('username');
                                            }}
                                            placeholder="admin@smanusantaraharapan.sch.id"
                                            aria-invalid={Boolean(
                                                errors.username,
                                            )}
                                        />
                                        {errors.username && (
                                            <FieldError>
                                                {errors.username}
                                            </FieldError>
                                        )}
                                    </Field>

                                    <Field
                                        data-invalid={Boolean(errors.password)}
                                    >
                                        <FieldLabel htmlFor="login-password">
                                            Kata Sandi
                                        </FieldLabel>
                                        <InputGroup>
                                            <InputGroupInput
                                                id="login-password"
                                                name="password"
                                                type={
                                                    showPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                autoComplete="current-password"
                                                value={data.password}
                                                onChange={(event) => {
                                                    setData(
                                                        'password',
                                                        event.target.value,
                                                    );
                                                    clearErrors('password');
                                                }}
                                                placeholder="Masukkan kata sandi"
                                                aria-invalid={Boolean(
                                                    errors.password,
                                                )}
                                            />
                                            <InputGroupAddon align="inline-end">
                                                <InputGroupButton
                                                    size="icon-xs"
                                                    onClick={() =>
                                                        setShowPassword(
                                                            (prev) => !prev,
                                                        )
                                                    }
                                                    aria-pressed={showPassword}
                                                    aria-label={
                                                        showPassword
                                                            ? 'Sembunyikan kata sandi'
                                                            : 'Tampilkan kata sandi'
                                                    }
                                                >
                                                    {showPassword ? (
                                                        <RiEyeCloseLine />
                                                    ) : (
                                                        <RiEyeLine />
                                                    )}
                                                </InputGroupButton>
                                            </InputGroupAddon>
                                        </InputGroup>
                                        {errors.password && (
                                            <FieldError>
                                                {errors.password}
                                            </FieldError>
                                        )}
                                    </Field>

                                    <Field
                                        orientation="horizontal"
                                        className="w-auto gap-2"
                                    >
                                        <Checkbox
                                            id="login-remember"
                                            checked={data.remember}
                                            onCheckedChange={(checked) =>
                                                setData(
                                                    'remember',
                                                    checked === true,
                                                )
                                            }
                                        />
                                        <FieldLabel
                                            htmlFor="login-remember"
                                            className="font-normal text-muted-foreground"
                                        >
                                            Ingat perangkat ini
                                        </FieldLabel>
                                    </Field>

                                    <Field className="gap-3">
                                        <Button
                                            type="submit"
                                            size="lg"
                                            disabled={processing}
                                            className="w-full"
                                        >
                                            {processing && (
                                                <Spinner data-icon="inline-start" />
                                            )}
                                            {processing
                                                ? 'Memverifikasi...'
                                                : 'Masuk ke Dashboard'}
                                            {!processing && (
                                                <RiArrowRightLine data-icon="inline-end" />
                                            )}
                                        </Button>
                                    </Field>
                                </FieldGroup>
                            </form>
                            <Link
                                href={request.url()}
                                className="mt-4 block py-3 text-center text-sm text-primary underline"
                            >
                                Buat kata sandi pertama atau atur ulang
                            </Link>
                        </CardContent>
                    </Card>
                </main>

                <footer className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <p>© 2026 {SCHOOL_PROFILE.name}</p>
                    <p>{SCHOOL_PROFILE.phone}</p>
                </footer>
            </div>
        </div>
    );
}
