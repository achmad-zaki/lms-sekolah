import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeGaleri,
    update as updateGaleri,
} from '@/actions/App/Http/Controllers/Admin/GaleriController';
import { ImageUploadField } from '@/components/lms/image-upload-field';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
    formatTanggalIndonesia,
    parseIsoDate,
    toIsoDateString,
} from '@/lib/date';
import { cn } from '@/lib/utils';
import type { GalleryRow } from '@/types';

interface CreateGalleryModalProps {
    open: boolean;
    gallery?: GalleryRow | null;
    onClose: () => void;
}

interface GalleryFormData {
    _method?: 'patch';
    judul: string;
    kategori: string;
    deskripsi: string;
    path_file: string;
    file: File | null;
    tanggal_kegiatan: string;
    urutan: string;
    is_dipublikasikan: boolean;
}

export function CreateGalleryModal({
    open,
    gallery = null,
    onClose,
}: CreateGalleryModalProps) {
    const isEditing = Boolean(gallery);
    const [dateOpen, setDateOpen] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm<GalleryFormData>({
            _method: gallery ? 'patch' : undefined,
            judul: gallery?.judul ?? '',
            kategori: gallery?.kategori ?? '',
            deskripsi: gallery?.deskripsi ?? '',
            path_file: gallery?.path_file ?? '',
            file: null,
            tanggal_kegiatan: gallery?.tanggal_kegiatan ?? '',
            urutan: gallery ? String(gallery.urutan) : '1',
            is_dipublikasikan: gallery?.is_dipublikasikan ?? true,
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            _method: gallery ? 'patch' : undefined,
            judul: gallery?.judul ?? '',
            kategori: gallery?.kategori ?? '',
            deskripsi: gallery?.deskripsi ?? '',
            path_file: gallery?.path_file ?? '',
            file: null,
            tanggal_kegiatan: gallery?.tanggal_kegiatan ?? '',
            urutan: gallery ? String(gallery.urutan) : '1',
            is_dipublikasikan: gallery?.is_dipublikasikan ?? true,
        });
    }, [open, gallery, clearErrors, setData]);

    const handleClose = () => {
        reset();
        clearErrors();
        setDateOpen(false);
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        };

        if (isEditing && gallery) {
            post(updateGaleri.url(gallery.id), options);
            return;
        }

        post(storeGaleri.url(), options);
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    handleClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
                <DialogHeader className="shrink-0 px-6 pt-6 pb-4">
                    <DialogTitle>
                        {isEditing ? 'Edit Item Galeri' : 'Tambah Item Galeri'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui dokumentasi foto dan detail kegiatan galeri.'
                            : 'Tambahkan dokumentasi kegiatan sekolah ke galeri website.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-2">
                        <FieldGroup className="gap-4 pb-4">
                            <Field
                                data-invalid={
                                    Boolean(errors.judul) || undefined
                                }
                            >
                                <FieldLabel htmlFor="galeri-judul">
                                    Judul Dokumentasi
                                </FieldLabel>
                                <Input
                                    id="galeri-judul"
                                    type="text"
                                    placeholder="Contoh: Upacara Hari Pendidikan Nasional"
                                    value={data.judul}
                                    onChange={(event) => {
                                        setData('judul', event.target.value);
                                        clearErrors('judul');
                                    }}
                                />
                                <FieldError>{errors.judul}</FieldError>
                            </Field>

                            <ImageUploadField
                                label="Foto Galeri"
                                file={data.file}
                                existingPath={data.path_file}
                                error={errors.file || errors.path_file}
                                onFileChange={(file) => {
                                    setData('file', file);
                                    clearErrors('file', 'path_file');
                                }}
                                onClearExisting={() => setData('path_file', '')}
                            />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field
                                    data-invalid={
                                        Boolean(errors.kategori) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="galeri-kategori">
                                        Kategori
                                    </FieldLabel>
                                    <Input
                                        id="galeri-kategori"
                                        type="text"
                                        placeholder="Kegiatan"
                                        value={data.kategori}
                                        onChange={(event) => {
                                            setData(
                                                'kategori',
                                                event.target.value,
                                            );
                                            clearErrors('kategori');
                                        }}
                                    />
                                    <FieldError>{errors.kategori}</FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.tanggal_kegiatan) ||
                                        undefined
                                    }
                                >
                                    <FieldLabel htmlFor="galeri-tanggal">
                                        Tanggal Kegiatan
                                    </FieldLabel>
                                    <Popover
                                        open={dateOpen}
                                        onOpenChange={setDateOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="galeri-tanggal"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.tanggal_kegiatan,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.tanggal_kegiatan &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span className="truncate">
                                                    {data.tanggal_kegiatan
                                                        ? formatTanggalIndonesia(
                                                              data.tanggal_kegiatan,
                                                          )
                                                        : 'Pilih tanggal'}
                                                </span>
                                                <RiCalendarLine className="size-4 shrink-0 text-muted-foreground" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="w-auto p-0"
                                            align="start"
                                        >
                                            <Calendar
                                                mode="single"
                                                selected={parseIsoDate(
                                                    data.tanggal_kegiatan,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'tanggal_kegiatan',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors(
                                                        'tanggal_kegiatan',
                                                    );
                                                    setDateOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FieldError>
                                        {errors.tanggal_kegiatan}
                                    </FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.urutan) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="galeri-urutan">
                                        Urutan
                                    </FieldLabel>
                                    <Input
                                        id="galeri-urutan"
                                        type="number"
                                        min={1}
                                        value={data.urutan}
                                        onChange={(event) => {
                                            setData(
                                                'urutan',
                                                event.target.value,
                                            );
                                            clearErrors('urutan');
                                        }}
                                    />
                                    <FieldError>{errors.urutan}</FieldError>
                                </Field>
                            </div>

                            <Field
                                data-invalid={
                                    Boolean(errors.deskripsi) || undefined
                                }
                            >
                                <FieldLabel htmlFor="galeri-deskripsi">
                                    Deskripsi (Opsional)
                                </FieldLabel>
                                <Textarea
                                    id="galeri-deskripsi"
                                    rows={3}
                                    placeholder="Keterangan singkat dokumentasi..."
                                    value={data.deskripsi}
                                    onChange={(event) => {
                                        setData(
                                            'deskripsi',
                                            event.target.value,
                                        );
                                        clearErrors('deskripsi');
                                    }}
                                />
                                <FieldError>{errors.deskripsi}</FieldError>
                            </Field>

                            <Field>
                                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                                    <Checkbox
                                        checked={data.is_dipublikasikan}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_dipublikasikan',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <span>Publikasikan ke galeri website</span>
                                </label>
                            </Field>
                        </FieldGroup>
                    </div>

                    <DialogFooter className="shrink-0 bg-muted/30 px-6 py-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={processing}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner className="mr-2 size-4" />}
                            {isEditing ? 'Simpan Perubahan' : 'Simpan Galeri'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
