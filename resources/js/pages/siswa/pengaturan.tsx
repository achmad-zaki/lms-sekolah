import { Head, router, useForm } from '@inertiajs/react';
import { RiLogoutBoxRLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { StudentLayout } from '@/layouts/student-layout';
import { logout } from '@/routes';
import {
    password as updatePasswordRoute,
    preferensi as updatePreferencesRoute,
} from '@/routes/siswa/pengaturan';

interface NotificationPreferences {
    tugas_baru: boolean;
    pengingat_deadline: boolean;
    pengumuman: boolean;
    nilai_baru: boolean;
}

export default function SiswaPengaturan({
    preferences,
}: {
    preferences: NotificationPreferences;
}) {
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const prefForm = useForm<{
        preferences: NotificationPreferences;
    }>({
        preferences,
    });

    const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        passwordForm.put(updatePasswordRoute.url(), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handlePrefSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        prefForm.put(updatePreferencesRoute.url(), {
            preserveScroll: true,
        });
    };

    return (
        <StudentLayout title="Pengaturan" activeNav="pengaturan">
            <Head title="Pengaturan" />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                <section className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-6">
                    <h2 className="text-base font-bold text-ink">
                        Ubah Kata Sandi
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                        Perbarui kata sandi Anda secara berkala untuk menjaga
                        keamanan akun.
                    </p>

                    <form
                        onSubmit={handlePasswordSubmit}
                        className="mt-4 space-y-4"
                        noValidate
                    >
                        <FieldGroup className="gap-4">
                            <Field
                                data-invalid={Boolean(
                                    passwordForm.errors.current_password,
                                )}
                            >
                                <FieldLabel htmlFor="settings-current-pw">
                                    Kata Sandi Saat Ini
                                </FieldLabel>
                                <Input
                                    id="settings-current-pw"
                                    type="password"
                                    autoComplete="current-password"
                                    value={passwordForm.data.current_password}
                                    onChange={(event) => {
                                        passwordForm.setData(
                                            'current_password',
                                            event.target.value,
                                        );
                                        passwordForm.clearErrors(
                                            'current_password',
                                        );
                                    }}
                                    required
                                />
                                {passwordForm.errors.current_password && (
                                    <FieldError>
                                        {passwordForm.errors.current_password}
                                    </FieldError>
                                )}
                            </Field>

                            <Field
                                data-invalid={Boolean(
                                    passwordForm.errors.password,
                                )}
                            >
                                <FieldLabel htmlFor="settings-new-pw">
                                    Kata Sandi Baru
                                </FieldLabel>
                                <Input
                                    id="settings-new-pw"
                                    type="password"
                                    autoComplete="new-password"
                                    value={passwordForm.data.password}
                                    onChange={(event) => {
                                        passwordForm.setData(
                                            'password',
                                            event.target.value,
                                        );
                                        passwordForm.clearErrors('password');
                                    }}
                                    required
                                />
                                {passwordForm.errors.password && (
                                    <FieldError>
                                        {passwordForm.errors.password}
                                    </FieldError>
                                )}
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="settings-confirm-pw">
                                    Ulangi Kata Sandi Baru
                                </FieldLabel>
                                <Input
                                    id="settings-confirm-pw"
                                    type="password"
                                    autoComplete="new-password"
                                    value={
                                        passwordForm.data.password_confirmation
                                    }
                                    onChange={(event) =>
                                        passwordForm.setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                            </Field>
                        </FieldGroup>

                        <Button
                            type="submit"
                            disabled={passwordForm.processing}
                        >
                            {passwordForm.processing && (
                                <Spinner data-icon="inline-start" />
                            )}
                            Simpan Kata Sandi Baru
                        </Button>
                    </form>
                </section>

                <section className="space-y-5 rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-6">
                    <form onSubmit={handlePrefSubmit} className="space-y-5">
                        <div>
                            <h2 className="text-base font-bold text-ink">
                                Preferensi Notifikasi
                            </h2>
                            <p className="mt-1 text-xs text-ink-muted">
                                Atur pemberitahuan yang ingin Anda terima di
                                portal.
                            </p>
                            <div className="mt-3 space-y-3">
                                {(
                                    [
                                        [
                                            'tugas_baru',
                                            'Tugas baru dari guru',
                                        ],
                                        [
                                            'pengingat_deadline',
                                            'Pengingat deadline tugas & ujian',
                                        ],
                                        [
                                            'pengumuman',
                                            'Pengumuman sekolah & kelas',
                                        ],
                                        [
                                            'nilai_baru',
                                            'Publikasi nilai & feedback baru',
                                        ],
                                    ] as const
                                ).map(([key, label]) => (
                                    <label
                                        key={key}
                                        className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-shell/60 px-3.5 text-sm text-ink"
                                    >
                                        <Checkbox
                                            checked={
                                                prefForm.data.preferences[key]
                                            }
                                            onCheckedChange={(checked) =>
                                                prefForm.setData(
                                                    'preferences',
                                                    {
                                                        ...prefForm.data
                                                            .preferences,
                                                        [key]: checked === true,
                                                    },
                                                )
                                            }
                                        />
                                        <span>{label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={prefForm.processing}
                        >
                            {prefForm.processing && (
                                <Spinner data-icon="inline-start" />
                            )}
                            Simpan Preferensi
                        </Button>
                    </form>

                    <div className="border-t border-border-subtle pt-4">
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => router.post(logout.url())}
                        >
                            <RiLogoutBoxRLine data-icon="inline-start" />
                            Keluar dari Akun
                        </Button>
                    </div>
                </section>
            </div>
        </StudentLayout>
    );
}
