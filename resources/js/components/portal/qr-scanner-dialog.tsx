import { router } from '@inertiajs/react';
import { RiCameraLine, RiQrCodeLine, RiUploadLine } from '@remixicon/react';
import jsQR from 'jsqr';
import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { scan as submitQrScan } from '@/routes/siswa/absensi';

interface QrScannerDialogProps {
    open: boolean;
    onClose: () => void;
}

export function QrScannerDialog({ open, onClose }: QrScannerDialogProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [kodeQr, setKodeQr] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const stopCamera = () => {
        if (streamRef.current) {
            for (const track of streamRef.current.getTracks()) {
                track.stop();
            }
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    useEffect(() => {
        if (!open) {
            stopCamera();
            setKodeQr('');
            setErrorMsg(null);
            setCameraError(null);
        }
    }, [open]);

    const submitCode = (code: string) => {
        const trimmed = code.trim();
        if (!trimmed || submitting) {
            return;
        }

        setSubmitting(true);
        setErrorMsg(null);
        stopCamera();

        router.post(
            submitQrScan.url(),
            { kode_qr: trimmed },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
                onError: (errors) => {
                    setErrorMsg(
                        errors.kode_qr ?? 'Gagal memproses kode QR absensi.',
                    );
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    useEffect(() => {
        if (!cameraActive) {
            return;
        }

        let rafId = 0;

        const scanFrame = () => {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (
                video &&
                canvas &&
                video.readyState === video.HAVE_ENOUGH_DATA
            ) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const imageData = ctx.getImageData(
                        0,
                        0,
                        canvas.width,
                        canvas.height,
                    );
                    const decoded = jsQR(
                        imageData.data,
                        imageData.width,
                        imageData.height,
                    );
                    if (decoded?.data) {
                        setKodeQr(decoded.data);
                        submitCode(decoded.data);

                        return;
                    }
                }
            }
            rafId = window.requestAnimationFrame(scanFrame);
        };

        rafId = window.requestAnimationFrame(scanFrame);

        return () => window.cancelAnimationFrame(rafId);
    });

    const startCamera = async () => {
        setCameraError(null);
        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraError(
                'Browser tidak mendukung akses kamera. Gunakan unggah gambar QR atau masukkan kode sesi.',
            );

            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }
            setCameraActive(true);
        } catch {
            setCameraError(
                'Izin kamera ditolak atau kamera tidak tersedia. Masukkan kode QR secara manual.',
            );
        }
    };

    const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const canvas = canvasRef.current;
                if (!canvas) {
                    return;
                }
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return;
                }
                ctx.drawImage(img, 0, 0);
                const imageData = ctx.getImageData(0, 0, img.width, img.height);
                const decoded = jsQR(
                    imageData.data,
                    imageData.width,
                    imageData.height,
                );
                if (decoded?.data) {
                    setKodeQr(decoded.data);
                    submitCode(decoded.data);
                } else {
                    setErrorMsg(
                        'QR Code tidak terbaca dari gambar tersebut.',
                    );
                }
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleManualSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submitCode(kodeQr);
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    stopCamera();
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <RiQrCodeLine className="size-5 text-brand" />
                        Scan QR Code Absensi
                    </DialogTitle>
                    <DialogDescription>
                        Pindai QR Code dari guru menggunakan kamera, unggah
                        gambar QR, atau masukkan kode sesi secara manual.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="overflow-hidden rounded-xl border border-border-subtle bg-shell p-3">
                        {cameraActive ? (
                            <div className="space-y-2">
                                <video
                                    ref={videoRef}
                                    muted
                                    playsInline
                                    className="aspect-video w-full rounded-lg bg-black object-cover"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-full"
                                    onClick={stopCamera}
                                >
                                    Hentikan Kamera
                                </Button>
                            </div>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => void startCamera()}
                                >
                                    <RiCameraLine data-icon="inline-start" />
                                    Buka Kamera
                                </Button>
                                <label className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-subtle bg-card px-3 text-xs font-semibold text-ink hover:bg-canvas">
                                    <RiUploadLine className="size-4" />
                                    <span>Unggah QR</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="sr-only"
                                        onChange={handleImageUpload}
                                    />
                                </label>
                            </div>
                        )}
                        <canvas ref={canvasRef} className="hidden" />
                        {cameraError && (
                            <p className="mt-2 text-xs text-danger">
                                {cameraError}
                            </p>
                        )}
                    </div>

                    <form
                        id="qr-manual-form"
                        onSubmit={handleManualSubmit}
                        className="space-y-2"
                    >
                        <Field data-invalid={Boolean(errorMsg)}>
                            <FieldLabel htmlFor="qr-code-input">
                                Kode Sesi Absensi
                            </FieldLabel>
                            <Input
                                id="qr-code-input"
                                value={kodeQr}
                                onChange={(event) => {
                                    setKodeQr(event.target.value);
                                    setErrorMsg(null);
                                }}
                                placeholder="Contoh: ABS-XXXXXXXXXX"
                                required
                            />
                            {errorMsg && <FieldError>{errorMsg}</FieldError>}
                        </Field>
                    </form>
                </div>

                <DialogFooter className="gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Tutup
                    </Button>
                    <Button
                        type="submit"
                        form="qr-manual-form"
                        disabled={submitting || !kodeQr.trim()}
                    >
                        {submitting && <Spinner data-icon="inline-start" />}
                        Catat Kehadiran
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
