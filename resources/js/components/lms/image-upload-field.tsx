import { RiDeleteBinLine, RiImageAddLine } from '@remixicon/react';
import { useEffect, useId, useMemo, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

interface ImageUploadFieldProps {
    label: string;
    file: File | null;
    existingPath?: string | null;
    error?: string;
    onFileChange: (file: File | null) => void;
    onClearExisting?: () => void;
}

export function ImageUploadField({
    label,
    file,
    existingPath,
    error,
    onFileChange,
    onClearExisting,
}: ImageUploadFieldProps) {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement>(null);

    const objectUrl = useMemo(() => {
        if (!file) {
            return null;
        }

        return URL.createObjectURL(file);
    }, [file]);

    useEffect(() => {
        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [objectUrl]);

    const previewSrc = objectUrl ?? (existingPath ? existingPath : null);

    const handleClear = () => {
        if (inputRef.current) {
            inputRef.current.value = '';
        }

        onFileChange(null);
        if (!file && existingPath && onClearExisting) {
            onClearExisting();
        }
    };

    return (
        <Field data-invalid={Boolean(error) || undefined}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>

            <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-shell/60 p-3 sm:flex-row sm:items-center">
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-card">
                    {previewSrc ? (
                        <img
                            src={previewSrc}
                            alt={label}
                            className="size-full object-cover"
                        />
                    ) : (
                        <RiImageAddLine className="size-6 text-ink-muted" />
                    )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                    <Input
                        ref={inputRef}
                        id={inputId}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(event) => {
                            const selected = event.target.files?.[0] ?? null;
                            onFileChange(selected);
                        }}
                    />
                    <p className="truncate text-[11px] text-ink-muted">
                        {file
                            ? `File dipilih: ${file.name}`
                            : existingPath
                              ? `Saat ini: ${existingPath}`
                              : 'Format JPG, PNG, atau WEBP (maks. 2 MB)'}
                    </p>
                </div>

                {(file || existingPath) && (
                    <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Hapus ${label}`}
                        onClick={handleClear}
                    >
                        <RiDeleteBinLine className="size-4" />
                    </Button>
                )}
            </div>

            <FieldError>{error}</FieldError>
        </Field>
    );
}
