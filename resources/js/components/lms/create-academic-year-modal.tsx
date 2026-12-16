import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeAcademicYear,
    update as updateAcademicYear,
} from '@/actions/App/Http/Controllers/Admin/TahunAjaranController';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
import {
    formatTanggalIndonesia,
    parseIsoDate,
    toIsoDateString,
} from '@/lib/date';
import { cn } from '@/lib/utils';
import type { AcademicYearRow } from '@/types';

interface CreateAcademicYearModalProps {
    open: boolean;
    academicYear?: AcademicYearRow | null;
    onClose: () => void;
}

interface AcademicYearFormData {
    nama: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_aktif: boolean;
}

export function CreateAcademicYearModal({
    open,
    academicYear = null,
    onClose,
}: CreateAcademicYearModalProps) {
    const isEditing = Boolean(academicYear);
    const [startPickerOpen, setStartPickerOpen] = useState(false);
    const [endPickerOpen, setEndPickerOpen] = useState(false);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<AcademicYearFormData>({
        nama: academicYear?.nama ?? '',
        tanggal_mulai: academicYear?.tanggal_mulai ?? '',
        tanggal_selesai: academicYear?.tanggal_selesai ?? '',
        is_aktif: academicYear?.is_aktif ?? false,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            nama: academicYear?.nama ?? '',
            tanggal_mulai: academicYear?.tanggal_mulai ?? '',
            tanggal_selesai: academicYear?.tanggal_selesai ?? '',
            is_aktif: academicYear?.is_aktif ?? false,
        });
        clearErrors();
    }, [open, academicYear, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (academicYear) {
            patch(updateAcademicYear.url(academicYear.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeAcademicYear.url(), {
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
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
                <DialogHeader className="shrink-0 px-6 py-4">
                    <DialogTitle>
                        {isEditing
                            ? 'Edit Tahun Ajaran'
                            : 'Tambah Tahun Ajaran'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui periode dan status tahun ajaran.'
                            : 'Tambahkan periode tahun ajaran baru untuk sekolah.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                        <FieldGroup className="gap-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.nama)}>
                                    <FieldLabel htmlFor="academic-year-name">
                                        Nama Tahun Ajaran
                                    </FieldLabel>
                                    <Input
                                        id="academic-year-name"
                                        name="nama"
                                        type="text"
                                        value={data.nama}
                                        onChange={(event) => {
                                            setData('nama', event.target.value);
                                            clearErrors('nama');
                                        }}
                                        placeholder="Contoh: 2026/2027"
                                        aria-invalid={Boolean(errors.nama)}
                                    />
                                    {errors.nama && (
                                        <FieldError>{errors.nama}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.is_aktif)}>
                                    <FieldLabel htmlFor="academic-year-active">
                                        Status
                                    </FieldLabel>
                                    <Select
                                        value={
                                            data.is_aktif ? 'aktif' : 'nonaktif'
                                        }
                                        onValueChange={(value) => {
                                            setData(
                                                'is_aktif',
                                                value === 'aktif',
                                            );
                                            clearErrors('is_aktif');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="academic-year-active"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.is_aktif,
                                            )}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="aktif">
                                                    Aktif
                                                </SelectItem>
                                                <SelectItem value="nonaktif">
                                                    Nonaktif
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.is_aktif && (
                                        <FieldError>
                                            {errors.is_aktif}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={Boolean(errors.tanggal_mulai)}
                                >
                                    <FieldLabel htmlFor="academic-year-start">
                                        Tanggal Mulai
                                    </FieldLabel>
                                    <Popover
                                        open={startPickerOpen}
                                        onOpenChange={setStartPickerOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="academic-year-start"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.tanggal_mulai,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.tanggal_mulai &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.tanggal_mulai
                                                        ? formatTanggalIndonesia(
                                                              data.tanggal_mulai,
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
                                                    data.tanggal_mulai,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'tanggal_mulai',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors(
                                                        'tanggal_mulai',
                                                    );
                                                    setStartPickerOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.tanggal_mulai && (
                                        <FieldError>
                                            {errors.tanggal_mulai}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.tanggal_selesai,
                                    )}
                                >
                                    <FieldLabel htmlFor="academic-year-end">
                                        Tanggal Selesai
                                    </FieldLabel>
                                    <Popover
                                        open={endPickerOpen}
                                        onOpenChange={setEndPickerOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="academic-year-end"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.tanggal_selesai,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.tanggal_selesai &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.tanggal_selesai
                                                        ? formatTanggalIndonesia(
                                                              data.tanggal_selesai,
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
                                                    data.tanggal_selesai,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'tanggal_selesai',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors(
                                                        'tanggal_selesai',
                                                    );
                                                    setEndPickerOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.tanggal_selesai && (
                                        <FieldError>
                                            {errors.tanggal_selesai}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>
                        </FieldGroup>
                    </div>

                    <DialogFooter className="shrink-0 bg-popover px-6 py-4">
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
                                : isEditing
                                  ? 'Simpan Perubahan'
                                  : 'Simpan Tahun Ajaran'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
