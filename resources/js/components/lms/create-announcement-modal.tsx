import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storePengumuman,
    update as updatePengumuman,
} from '@/actions/App/Http/Controllers/Admin/PengumumanController';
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
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
    formatTanggalIndonesia,
    parseIsoDate,
    toIsoDateString,
} from '@/lib/date';
import { cn } from '@/lib/utils';
import type {
    AnnouncementRow,
    AnnouncementTargetOption,
    AnnouncementTargetValue,
    ScheduleClassOption,
} from '@/types';

interface CreateAnnouncementModalProps {
    open: boolean;
    classes: ScheduleClassOption[];
    targetOptions: AnnouncementTargetOption[];
    announcement?: AnnouncementRow | null;
    onClose: () => void;
}

interface AnnouncementFormData {
    judul: string;
    isi: string;
    target_role: AnnouncementTargetValue;
    kelas_id: string;
    is_disematkan: boolean;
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

export function CreateAnnouncementModal({
    open,
    classes,
    targetOptions,
    announcement = null,
    onClose,
}: CreateAnnouncementModalProps) {
    const isEditing = Boolean(announcement);
    const [publishDateOpen, setPublishDateOpen] = useState(false);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<AnnouncementFormData>({
        judul: announcement?.judul ?? '',
        isi: announcement?.isi ?? '',
        target_role: announcement?.target_role ?? 'semua',
        kelas_id: announcement?.kelas_id ? String(announcement.kelas_id) : '',
        is_disematkan: announcement?.is_disematkan ?? false,
        tanggal_publikasi: announcement?.tanggal_publikasi ?? '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            judul: announcement?.judul ?? '',
            isi: announcement?.isi ?? '',
            target_role: announcement?.target_role ?? 'semua',
            kelas_id: announcement?.kelas_id
                ? String(announcement.kelas_id)
                : '',
            is_disematkan: announcement?.is_disematkan ?? false,
            tanggal_publikasi: announcement?.tanggal_publikasi ?? '',
        });
    }, [open, announcement, clearErrors, setData]);

    const handleClose = () => {
        reset();
        clearErrors();
        setPublishDateOpen(false);
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        };

        if (isEditing && announcement) {
            patch(updatePengumuman.url(announcement.id), options);
            return;
        }

        post(storePengumuman.url(), options);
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
                        {isEditing ? 'Edit Pengumuman' : 'Tambah Pengumuman'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui isi, target penerima, dan jadwal publikasi pengumuman.'
                            : 'Buat pengumuman internal LMS untuk guru, siswa, atau kelas tertentu.'}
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
                                <FieldLabel htmlFor="pengumuman-judul">
                                    Judul Pengumuman
                                </FieldLabel>
                                <Input
                                    id="pengumuman-judul"
                                    type="text"
                                    placeholder="Contoh: Jadwal Penilaian Akhir Semester"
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
                                        Boolean(errors.target_role) || undefined
                                    }
                                >
                                    <FieldLabel>Target Penerima</FieldLabel>
                                    <Select
                                        value={data.target_role}
                                        onValueChange={(value) => {
                                            setData(
                                                'target_role',
                                                value as AnnouncementTargetValue,
                                            );
                                            clearErrors('target_role');
                                        }}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {targetOptions.map((option) => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <FieldError>
                                        {errors.target_role}
                                    </FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.kelas_id) || undefined
                                    }
                                >
                                    <FieldLabel>Kelas (Opsional)</FieldLabel>
                                    <Select
                                        value={data.kelas_id || 'all'}
                                        onValueChange={(value) => {
                                            setData(
                                                'kelas_id',
                                                value === 'all' ? '' : value,
                                            );
                                            clearErrors('kelas_id');
                                        }}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Semua Kelas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="all">
                                                    Semua Kelas
                                                </SelectItem>
                                                {classes.map((item) => (
                                                    <SelectItem
                                                        key={item.id}
                                                        value={String(item.id)}
                                                    >
                                                        {item.nama_kelas}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <FieldError>{errors.kelas_id}</FieldError>
                                </Field>
                            </div>

                            <Field
                                data-invalid={
                                    Boolean(errors.tanggal_publikasi) ||
                                    undefined
                                }
                            >
                                <FieldLabel htmlFor="pengumuman-tanggal">
                                    Waktu Publikasi (Opsional)
                                </FieldLabel>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px]">
                                    <Popover
                                        open={publishDateOpen}
                                        onOpenChange={setPublishDateOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="pengumuman-tanggal"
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
                                                        : 'Otomatis saat disimpan'}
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
                                                        '07:00';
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
                                                    setPublishDateOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <Input
                                        aria-label="Jam publikasi pengumuman"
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
                                data-invalid={Boolean(errors.isi) || undefined}
                            >
                                <FieldLabel htmlFor="pengumuman-isi">
                                    Isi Pengumuman
                                </FieldLabel>
                                <Textarea
                                    id="pengumuman-isi"
                                    rows={5}
                                    placeholder="Tuliskan detail informasi pengumuman..."
                                    value={data.isi}
                                    onChange={(event) => {
                                        setData('isi', event.target.value);
                                        clearErrors('isi');
                                    }}
                                />
                                <FieldError>{errors.isi}</FieldError>
                            </Field>

                            <Field>
                                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                                    <Checkbox
                                        checked={data.is_disematkan}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_disematkan',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <span>
                                        Sematkan pengumuman di urutan teratas
                                    </span>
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
                            {isEditing ? 'Simpan Perubahan' : 'Publikasikan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
