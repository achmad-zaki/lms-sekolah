import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeBerita,
    update as updateBerita,
} from '@/actions/App/Http/Controllers/Admin/BeritaController';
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
import type { NewsRow } from '@/types';

interface CreateNewsModalProps {
    open: boolean;
    news?: NewsRow | null;
    onClose: () => void;
}

interface NewsFormData {
    _method?: 'patch';
    judul: string;
    slug: string;
    kategori: string;
    ringkasan: string;
    konten: string;
    path_gambar_utama: string;
    gambar_utama: File | null;
    is_dipublikasikan: boolean;
    tanggal_publikasi: string;
}

function splitDateTime(value: string): { datePart: string; timePart: string } {
    if (!value) {
        return { datePart: '', timePart: '' };
    }

    const normalized = value.trim().replace('T', ' ');
    const [datePart = '', rawTime = ''] = normalized.split(' ');
    const timePart = rawTime ? rawTime.slice(0, 5) : '';

    return { datePart, timePart };
}

function combineDateTime(datePart: string, timePart: string): string {
    if (!datePart) {
        return '';
    }

    return timePart ? `${datePart} ${timePart}` : datePart;
}

export function CreateNewsModal({
    open,
    news = null,
    onClose,
}: CreateNewsModalProps) {
    const isEditing = Boolean(news);
    const [dateOpen, setDateOpen] = useState(false);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm<NewsFormData>({
            _method: news ? 'patch' : undefined,
            judul: news?.judul ?? '',
            slug: news?.slug ?? '',
            kategori: news?.kategori ?? '',
            ringkasan: news?.ringkasan ?? '',
            konten: news?.konten ?? '',
            path_gambar_utama: news?.path_gambar_utama ?? '',
            gambar_utama: null,
            is_dipublikasikan: news?.is_dipublikasikan ?? true,
            tanggal_publikasi: news?.tanggal_publikasi ?? '',
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            _method: news ? 'patch' : undefined,
            judul: news?.judul ?? '',
            slug: news?.slug ?? '',
            kategori: news?.kategori ?? '',
            ringkasan: news?.ringkasan ?? '',
            konten: news?.konten ?? '',
            path_gambar_utama: news?.path_gambar_utama ?? '',
            gambar_utama: null,
            is_dipublikasikan: news?.is_dipublikasikan ?? true,
            tanggal_publikasi: news?.tanggal_publikasi ?? '',
        });
    }, [open, news, clearErrors, setData]);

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

        if (isEditing && news) {
            post(updateBerita.url(news.id), options);
            return;
        }

        post(storeBerita.url(), options);
    };

    const publishParts = splitDateTime(data.tanggal_publikasi);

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
                        {isEditing ? 'Edit Berita' : 'Tambah Berita'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui konten, kategori, dan status publikasi berita sekolah.'
                            : 'Publikasikan berita atau artikel kegiatan sekolah ke website publik.'}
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
                                <FieldLabel htmlFor="berita-judul">
                                    Judul Berita
                                </FieldLabel>
                                <Input
                                    id="berita-judul"
                                    type="text"
                                    placeholder="Contoh: Penerimaan Peserta Didik Baru 2026"
                                    value={data.judul}
                                    onChange={(event) => {
                                        setData('judul', event.target.value);
                                        clearErrors('judul');
                                    }}
                                />
                                <FieldError>{errors.judul}</FieldError>
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={
                                        Boolean(errors.kategori) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="berita-kategori">
                                        Kategori (Opsional)
                                    </FieldLabel>
                                    <Input
                                        id="berita-kategori"
                                        type="text"
                                        placeholder="Contoh: Akademik / Kegiatan"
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
                                        Boolean(errors.slug) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="berita-slug">
                                        Slug URL (Opsional)
                                    </FieldLabel>
                                    <Input
                                        id="berita-slug"
                                        type="text"
                                        placeholder="otomatis-dari-judul"
                                        value={data.slug}
                                        onChange={(event) => {
                                            setData('slug', event.target.value);
                                            clearErrors('slug');
                                        }}
                                    />
                                    <FieldError>{errors.slug}</FieldError>
                                </Field>
                            </div>

                            <ImageUploadField
                                label="Gambar Utama (Opsional)"
                                file={data.gambar_utama}
                                existingPath={data.path_gambar_utama}
                                error={
                                    errors.gambar_utama ||
                                    errors.path_gambar_utama
                                }
                                onFileChange={(file) => {
                                    setData('gambar_utama', file);
                                    clearErrors('gambar_utama');
                                }}
                                onClearExisting={() =>
                                    setData('path_gambar_utama', '')
                                }
                            />

                            <Field
                                data-invalid={
                                    Boolean(errors.tanggal_publikasi) ||
                                    undefined
                                }
                            >
                                <FieldLabel htmlFor="berita-tanggal">
                                    Waktu Publikasi (Opsional)
                                </FieldLabel>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px]">
                                    <Popover
                                        open={dateOpen}
                                        onOpenChange={setDateOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="berita-tanggal"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.tanggal_publikasi,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !publishParts.datePart &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {publishParts.datePart
                                                        ? formatTanggalIndonesia(
                                                              publishParts.datePart,
                                                          )
                                                        : 'Pilih tanggal'}
                                                </span>
                                                <RiCalendarLine className="size-4 text-muted-foreground" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="w-auto p-0"
                                            align="start"
                                        >
                                            <Calendar
                                                mode="single"
                                                selected={parseIsoDate(
                                                    publishParts.datePart,
                                                )}
                                                onSelect={(date) => {
                                                    const nextDate = date
                                                        ? toIsoDateString(date)
                                                        : '';
                                                    const nextTime =
                                                        publishParts.timePart ||
                                                        '08:00';
                                                    setData(
                                                        'tanggal_publikasi',
                                                        combineDateTime(
                                                            nextDate,
                                                            nextTime,
                                                        ),
                                                    );
                                                    clearErrors(
                                                        'tanggal_publikasi',
                                                    );
                                                    setDateOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <Input
                                        aria-label="Jam publikasi berita"
                                        type="time"
                                        value={publishParts.timePart}
                                        onChange={(event) => {
                                            const nextTime = event.target.value;
                                            const nextDate =
                                                publishParts.datePart ||
                                                toIsoDateString(new Date());
                                            setData(
                                                'tanggal_publikasi',
                                                nextTime
                                                    ? combineDateTime(
                                                          nextDate,
                                                          nextTime,
                                                      )
                                                    : publishParts.datePart,
                                            );
                                            clearErrors('tanggal_publikasi');
                                        }}
                                    />
                                </div>
                                <FieldError>
                                    {errors.tanggal_publikasi}
                                </FieldError>
                            </Field>

                            <Field
                                data-invalid={
                                    Boolean(errors.ringkasan) || undefined
                                }
                            >
                                <FieldLabel htmlFor="berita-ringkasan">
                                    Ringkasan (Opsional)
                                </FieldLabel>
                                <Textarea
                                    id="berita-ringkasan"
                                    rows={2}
                                    placeholder="Ringkasan singkat berita..."
                                    value={data.ringkasan}
                                    onChange={(event) => {
                                        setData(
                                            'ringkasan',
                                            event.target.value,
                                        );
                                        clearErrors('ringkasan');
                                    }}
                                />
                                <FieldError>{errors.ringkasan}</FieldError>
                            </Field>

                            <Field
                                data-invalid={
                                    Boolean(errors.konten) || undefined
                                }
                            >
                                <FieldLabel htmlFor="berita-konten">
                                    Konten Berita
                                </FieldLabel>
                                <Textarea
                                    id="berita-konten"
                                    rows={5}
                                    placeholder="Tuliskan isi berita lengkap..."
                                    value={data.konten}
                                    onChange={(event) => {
                                        setData('konten', event.target.value);
                                        clearErrors('konten');
                                    }}
                                />
                                <FieldError>{errors.konten}</FieldError>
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
                                    <span>Publikasikan berita ke website</span>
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
                            {isEditing ? 'Simpan Perubahan' : 'Simpan Berita'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
