import { useForm } from '@inertiajs/react';
import { RiEyeCloseLine, RiEyeLine, RiRefreshLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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

export function generateRandomPassword(length = 10): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let result = '';
    for (let index = 0; index < length; index += 1) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return result;
}

interface ResetAccountPasswordModalProps {
    open: boolean;
    targetName: string;
    username?: string | null;
    actionUrl: string | null;
    onClose: () => void;
}

export function ResetAccountPasswordModal({
    open,
    targetName,
    username = null,
    actionUrl,
    onClose,
}: ResetAccountPasswordModalProps) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm({
            password: '',
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        reset();
        clearErrors();
        setShowPassword(false);
    }, [open, reset, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!actionUrl) {
            return;
        }

        post(actionUrl, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    clearErrors();
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Reset Kata Sandi Akun</DialogTitle>
                    <DialogDescription>
                        Atur ulang kata sandi untuk{' '}
                        <span className="font-semibold text-ink">
                            {targetName}
                        </span>
                        {username ? ` (username: ${username})` : ''}. Pengguna
                        akan diminta mengganti kata sandi saat login berikutnya.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate>
                    <FieldGroup className="gap-4 py-2">
                        <Field data-invalid={Boolean(errors.password)}>
                            <div className="flex items-center justify-between gap-2">
                                <FieldLabel htmlFor="reset-account-password">
                                    Kata Sandi Baru (opsional)
                                </FieldLabel>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => {
                                        setData(
                                            'password',
                                            generateRandomPassword(),
                                        );
                                        setShowPassword(true);
                                        clearErrors('password');
                                    }}
                                >
                                    <RiRefreshLine data-icon="inline-start" />
                                    Buat Acak
                                </Button>
                            </div>
                            <InputGroup>
                                <InputGroupInput
                                    id="reset-account-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(event) => {
                                        setData('password', event.target.value);
                                        clearErrors('password');
                                    }}
                                    placeholder="Kosongkan untuk buat acak otomatis"
                                    aria-invalid={Boolean(errors.password)}
                                />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton
                                        size="icon-xs"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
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
                            <p className="text-xs text-ink-muted">
                                Minimal 8 karakter jika diisi manual. Kosongkan
                                agar sistem membuat kata sandi acak otomatis.
                            </p>
                            {errors.password && (
                                <FieldError>{errors.password}</FieldError>
                            )}
                        </Field>
                    </FieldGroup>

                    <DialogFooter className="mt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                clearErrors();
                                onClose();
                            }}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner data-icon="inline-start" />}
                            {processing
                                ? 'Menyimpan...'
                                : 'Simpan Kata Sandi Baru'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
