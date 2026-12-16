import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeSemester,
    update as updateSemester,
} from '@/actions/App/Http/Controllers/Admin/SemesterController';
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
import type { AcademicYearOption, SemesterRow } from '@/types';

interface CreateSemesterModalProps {
    open: boolean;
    academicYears: AcademicYearOption[];
    semester?: SemesterRow | null;
    onClose: () => void;
}

interface SemesterFormData {
    tahun_ajaran_id: string;
    jenis: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_aktif: boolean;
}

export function CreateSemesterModal({
    open,
    academicYears,
    semester = null,
    onClose,
}: CreateSemesterModalProps) {
    const isEditing = Boolean(semester);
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
    } = useForm<SemesterFormData>({
        tahun_ajaran_id: semester?.tahun_ajaran_id
            ? String(semester.tahun_ajaran_id)
            : '',
        jenis: semester?.jenis ?? '',
        tanggal_mulai: semester?.tanggal_mulai ?? '',
        tanggal_selesai: semester?.tanggal_selesai ?? '',
        is_aktif: semester?.is_aktif ?? false,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            tahun_ajaran_id: semester?.tahun_ajaran_id
                ? String(semester.tahun_ajaran_id)
                : '',
            jenis: semester?.jenis ?? '',
            tanggal_mulai: semester?.tanggal_mulai ?? '',
            tanggal_selesai: semester?.tanggal_selesai ?? '',
            is_aktif: semester?.is_aktif ?? false,
        });
        clearErrors();
    }, [open, semester, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (semester) {
            patch(updateSemester.url(semester.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeSemester.url(), {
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
                        {isEditing ? 'Edit Semester' : 'Tambah Semester'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui periode dan status semester.'
                            : 'Tambahkan semester ganjil atau genap untuk tahun ajaran.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                        <FieldGroup className="gap-4">
                            <Field
                                data-invalid={Boolean(errors.tahun_ajaran_id)}
                            >
                                <FieldLabel htmlFor="semester-academic-year">
                                    Tahun Ajaran
                                </FieldLabel>
                                <Select
                                    value={data.tahun_ajaran_id}
                                    onValueChange={(value) => {
                                        setData('tahun_ajaran_id', value);
                                        clearErrors('tahun_ajaran_id');
                                    }}
                                >
                                    <SelectTrigger
                                        id="semester-academic-year"
                                        className="w-full"
                                        aria-invalid={Boolean(
                                            errors.tahun_ajaran_id,
                                        )}
                                    >
                                        <SelectValue placeholder="Pilih tahun ajaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {academicYears.map((year) => (
                                                <SelectItem
                                                    key={year.id}
                                                    value={String(year.id)}
                                                >
                                                    {year.nama}
                                                    {year.is_aktif
                                                        ? ' (Aktif)'
                                                        : ''}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.tahun_ajaran_id && (
                                    <FieldError>
                                        {errors.tahun_ajaran_id}
                                    </FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.jenis)}>
                                    <FieldLabel htmlFor="semester-type">
                                        Jenis Semester
                                    </FieldLabel>
                                    <Select
                                        value={data.jenis}
                                        onValueChange={(value) => {
                                            setData('jenis', value);
                                            clearErrors('jenis');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="semester-type"
                                            className="w-full"
                                            aria-invalid={Boolean(errors.jenis)}
                                        >
                                            <SelectValue placeholder="Pilih jenis" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="ganjil">
                                                    Ganjil
                                                </SelectItem>
                                                <SelectItem value="genap">
                                                    Genap
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.jenis && (
                                        <FieldError>{errors.jenis}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.is_aktif)}>
                                    <FieldLabel htmlFor="semester-active">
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
                                            id="semester-active"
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
                                    <FieldLabel htmlFor="semester-start">
                                        Tanggal Mulai
                                    </FieldLabel>
                                    <Popover
                                        open={startPickerOpen}
                                        onOpenChange={setStartPickerOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="semester-start"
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
                                    <FieldLabel htmlFor="semester-end">
                                        Tanggal Selesai
                                    </FieldLabel>
                                    <Popover
                                        open={endPickerOpen}
                                        onOpenChange={setEndPickerOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="semester-end"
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
                                  : 'Simpan Semester'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
