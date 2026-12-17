import { Head, Link, useForm } from '@inertiajs/react';
import { RiEyeCloseLine, RiEyeLine, RiLockPasswordLine, RiLogoutBoxRLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { update as updateForcePassword } from '@/actions/App/Http/Controllers/ForcePasswordController';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';

export default function ForcePassword({
    username,
}: {
    username?: string | null;
}) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const { data, setData, put, processing, errors, clearErrors } = useForm({
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        put(updateForcePassword.url(), {
            preserveScroll: true,
        });
    };

    return (
        <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-4 py-10">
            <Head title="Buat Kata Sandi Baru" />

            <Card>
                <CardHeader>
                    <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <RiLockPasswordLine className="size-5" aria-hidden="true" />
                    </div>
                    <CardTitle>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Buat Kata Sandi Baru
                        </h1>
                    </CardTitle>
                    <CardDescription>
                        {username
                            ? `Akun ${username} wajib mengganti kata sandi awal sebelum mengakses portal.`
                            : 'Demi keamanan akun, buat kata sandi baru sebelum mengakses portal.'}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} noValidate>
                        <FieldGroup className="gap-5">
                            <Field data-invalid={Boolean(errors.password)}>
                                <FieldLabel htmlFor="force-password">
                                    Kata Sandi Baru
                                </FieldLabel>
                                <InputGroup>
                                    <InputGroupInput
                                        id="force-password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        value={data.password}
                                        onChange={(event) => {
                                            setData('password', event.target.value);
                                            clearErrors('password');
                                        }}
                                        placeholder="Minimal 8 karakter"
                                        aria-invalid={Boolean(errors.password)}
                                        required
                                    />
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            size="icon-xs"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-pressed={showPassword}
                                            aria-label={
                                                showPassword
                                                    ? 'Sembunyikan kata sandi'
                                                    : 'Tampilkan kata sandi'
                                            }
                                        >
                                            {showPassword ? <RiEyeCloseLine /> : <RiEyeLine />}
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                </InputGroup>
                                {errors.password && (
                                    <FieldError>{errors.password}</FieldError>
                                )}
                            </Field>

                            <Field data-invalid={Boolean(errors.password_confirmation)}>
                                <FieldLabel htmlFor="force-password-confirmation">
                                    Ulangi Kata Sandi Baru
                                </FieldLabel>
                                <InputGroup>
                                    <InputGroupInput
                                        id="force-password-confirmation"
                                        name="password_confirmation"
                                        type={showConfirmation ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        value={data.password_confirmation}
                                        onChange={(event) => {
                                            setData(
                                                'password_confirmation',
                                                event.target.value,
                                            );
                                            clearErrors('password_confirmation');
                                        }}
                                        placeholder="Masukkan ulang kata sandi baru"
                                        aria-invalid={Boolean(
                                            errors.password_confirmation,
                                        )}
                                        required
                                    />
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            size="icon-xs"
                                            onClick={() =>
                                                setShowConfirmation((prev) => !prev)
                                            }
                                            aria-pressed={showConfirmation}
                                            aria-label={
                                                showConfirmation
                                                    ? 'Sembunyikan konfirmasi kata sandi'
                                                    : 'Tampilkan konfirmasi kata sandi'
                                            }
                                        >
                                            {showConfirmation ? (
                                                <RiEyeCloseLine />
                                            ) : (
                                                <RiEyeLine />
                                            )}
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                </InputGroup>
                                {errors.password_confirmation && (
                                    <FieldError>
                                        {errors.password_confirmation}
                                    </FieldError>
                                )}
                            </Field>

                            <Button
                                type="submit"
                                size="lg"
                                disabled={processing}
                                className="w-full"
                            >
                                {processing && <Spinner data-icon="inline-start" />}
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan & Masuk ke Portal'}
                            </Button>
                        </FieldGroup>
                    </form>

                    <div className="mt-4 flex justify-center border-t border-border-subtle pt-4">
                        <Button variant="ghost" asChild>
                            <Link {...logout()} as="button">
                                <RiLogoutBoxRLine data-icon="inline-start" />
                                Keluar dari akun ini
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </main>
    );
}
