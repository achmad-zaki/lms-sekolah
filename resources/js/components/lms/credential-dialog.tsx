import { RiCheckLine, RiFileCopyLine } from '@remixicon/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { CreatedCredential } from '@/types';

interface CredentialDialogProps {
    credential: CreatedCredential | null;
    onClose: () => void;
}

export function CredentialDialog({
    credential,
    onClose,
}: CredentialDialogProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!credential) {
            return;
        }

        const text = `Nama: ${credential.nama}\nRole: ${credential.role === 'guru' ? 'Guru' : 'Siswa'}\nUsername: ${credential.username}\nKata Sandi Awal: ${credential.password}`;

        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <Dialog
            open={Boolean(credential)}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    setCopied(false);
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                {credential && (
                    <>
                        <DialogHeader>
                            <DialogTitle>Kredensial Akun Portal</DialogTitle>
                            <DialogDescription>
                                Catat atau salin kredensial ini untuk diberikan
                                kepada{' '}
                                <span className="font-semibold text-ink">
                                    {credential.nama}
                                </span>
                                . Kata sandi awal hanya ditampilkan sekali.
                            </DialogDescription>
                        </DialogHeader>

                        <dl className="grid gap-3 rounded-xl bg-shell p-4 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Peran
                                </dt>
                                <dd className="font-semibold text-ink">
                                    {credential.role === 'guru'
                                        ? 'Guru'
                                        : 'Siswa'}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Username Login
                                </dt>
                                <dd className="font-mono font-semibold text-ink select-all">
                                    {credential.username}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-xs font-medium text-ink-muted">
                                    Kata Sandi Awal
                                </dt>
                                <dd className="font-mono font-semibold text-brand-hover select-all">
                                    {credential.password}
                                </dd>
                            </div>
                        </dl>

                        <p className="text-xs text-ink-muted">
                            Pengguna dapat login menggunakan username (atau
                            email jika terdaftar) dan akan diminta membuat kata
                            sandi baru pada login pertama.
                        </p>

                        <DialogFooter className="gap-2 sm:justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCopy}
                            >
                                {copied ? (
                                    <RiCheckLine data-icon="inline-start" />
                                ) : (
                                    <RiFileCopyLine data-icon="inline-start" />
                                )}
                                {copied ? 'Tersalin' : 'Salin Kredensial'}
                            </Button>
                            <Button type="button" onClick={onClose}>
                                Selesai
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
