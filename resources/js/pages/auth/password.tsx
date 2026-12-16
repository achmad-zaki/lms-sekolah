import { Form, Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { login } from '@/routes';
import { email as sendLink, update } from '@/routes/password';

export default function Password({
    token,
    email,
    sent,
}: {
    token?: string;
    email?: string;
    sent?: boolean;
}) {
    const title = token ? 'Buat kata sandi baru' : 'Atur kata sandi';

    return (
        <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-5 px-6 py-10">
            <Head title={title} />
            <h1 className="text-2xl font-bold">{title}</h1>
            {sent && (
                <p role="status">
                    Jika email Anda terdaftar, periksa kotak masuk dan folder
                    spam untuk menemukan tautan pengaturan kata sandi.
                </p>
            )}
            <Form
                {...(token ? update.form() : sendLink.form())}
                className="flex flex-col gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <Field>
                            <FieldLabel htmlFor="email">
                                Email yang terdaftar di sekolah
                            </FieldLabel>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                defaultValue={email}
                                autoComplete="email"
                                required
                            />
                            {errors.email && (
                                <FieldError>{errors.email}</FieldError>
                            )}
                        </Field>
                        {token && (
                            <>
                                <input
                                    type="hidden"
                                    name="token"
                                    value={token}
                                />
                                <Field>
                                    <FieldLabel htmlFor="password">
                                        Kata sandi baru
                                    </FieldLabel>
                                    <Input
                                        type="password"
                                        name="password"
                                        id="password"
                                        autoComplete="new-password"
                                        required
                                    />
                                    {errors.password && (
                                        <FieldError>
                                            {errors.password}
                                        </FieldError>
                                    )}
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="password_confirmation">
                                        Ulangi kata sandi baru
                                    </FieldLabel>
                                    <Input
                                        type="password"
                                        name="password_confirmation"
                                        id="password_confirmation"
                                        autoComplete="new-password"
                                        required
                                    />
                                </Field>
                            </>
                        )}
                        <Button disabled={processing} type="submit">
                            {token
                                ? 'Simpan kata sandi'
                                : 'Kirim tautan ke email'}
                        </Button>
                    </>
                )}
            </Form>
            <Link className="py-3 underline" href={login.url()}>
                Kembali ke halaman masuk
            </Link>
        </main>
    );
}
