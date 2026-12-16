import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeAbsensi,
    update as updateAbsensi,
} from '@/actions/App/Http/Controllers/Admin/AbsensiController';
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
import {
    formatTanggalIndonesia,
    parseIsoDate,
    toIsoDateString,
} from '@/lib/date';
import { cn } from '@/lib/utils';
import type { AttendanceSessionRow, ScheduleAssignmentOption } from '@/types';

interface CreateAttendanceSessionModalProps {
    open: boolean;
    assignments: ScheduleAssignmentOption[];
    session?: AttendanceSessionRow | null;
    onClose: () => void;
}

interface AttendanceSessionFormData {
    pengajaran_id: string;
    tanggal: string;
    pertemuan_ke: string;
    materi_bahasan: string;
    waktu_buka: string;
    waktu_tutup: string;
    is_terbuka: boolean;
}

export function CreateAttendanceSessionModal({
    open,
    assignments,
    session = null,
    onClose,
}: CreateAttendanceSessionModalProps) {
    const isEditing = Boolean(session);
    const [dateOpen, setDateOpen] = useState(false);
    const [openDateOpen, setOpenDateOpen] = useState(false);
    const [closeDateOpen, setCloseDateOpen] = useState(false);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<AttendanceSessionFormData>({
        pengajaran_id: session?.pengajaran_id
            ? String(session.pengajaran_id)
            : '',
        tanggal: session?.tanggal ?? toIsoDateString(new Date()),
        pertemuan_ke: session ? String(session.pertemuan_ke) : '1',
        materi_bahasan: session?.materi_bahasan ?? '',
        waktu_buka: session?.waktu_buka ?? '',
        waktu_tutup: session?.waktu_tutup ?? '',
        is_terbuka: session?.is_terbuka ?? true,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            pengajaran_id: session?.pengajaran_id
                ? String(session.pengajaran_id)
                : '',
            tanggal: session?.tanggal ?? toIsoDateString(new Date()),
            pertemuan_ke: session ? String(session.pertemuan_ke) : '1',
            materi_bahasan: session?.materi_bahasan ?? '',
            waktu_buka: session?.waktu_buka ?? '',
            waktu_tutup: session?.waktu_tutup ?? '',
            is_terbuka: session?.is_terbuka ?? true,
        });
    }, [open, session, clearErrors, setData]);

    const handleClose = () => {
        reset();
        clearErrors();
        setDateOpen(false);
        setOpenDateOpen(false);
        setCloseDateOpen(false);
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

        if (isEditing && session) {
            patch(updateAbsensi.url(session.id), options);
            return;
        }

        post(storeAbsensi.url(), options);
    };

    const selectedDate = parseIsoDate(data.tanggal);

    const splitDateTime = (
        value: string,
    ): { datePart: string; timePart: string } => {
        if (!value) {
            return { datePart: '', timePart: '' };
        }

        const normalized = value.trim().replace('T', ' ');
        const [datePart = '', rawTime = ''] = normalized.split(' ');
        const timePart = rawTime ? rawTime.slice(0, 5) : '';

        return { datePart, timePart };
    };

    const combineDateTime = (datePart: string, timePart: string): string => {
        if (!datePart) {
            return '';
        }

        return timePart ? `${datePart} ${timePart}` : datePart;
    };

    const bukaParts = splitDateTime(data.waktu_buka);
    const tutupParts = splitDateTime(data.waktu_tutup);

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
                        {isEditing
                            ? 'Edit Sesi Absensi'
                            : 'Tambah Sesi Absensi'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui jadwal pertemuan, materi bahasan, dan status sesi absensi.'
                            : 'Buat sesi absensi baru untuk pertemuan kelas dan mata pelajaran.'}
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
                                    Boolean(errors.pengajaran_id) || undefined
                                }
                            >
                                <FieldLabel>Penugasan Mengajar</FieldLabel>
                                <Select
                                    value={data.pengajaran_id}
                                    onValueChange={(value) => {
                                        setData('pengajaran_id', value);
                                        clearErrors('pengajaran_id');
                                    }}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Pilih kelas & mata pelajaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {assignments.map((assignment) => (
                                                <SelectItem
                                                    key={assignment.id}
                                                    value={String(
                                                        assignment.id,
                                                    )}
                                                >
                                                    {assignment.label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError>{errors.pengajaran_id}</FieldError>
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={
                                        Boolean(errors.tanggal) || undefined
                                    }
                                >
                                    <FieldLabel>Tanggal Pertemuan</FieldLabel>
                                    <Popover
                                        open={dateOpen}
                                        onOpenChange={setDateOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.tanggal &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.tanggal
                                                        ? formatTanggalIndonesia(
                                                              data.tanggal,
                                                          )
                                                        : 'Pilih tanggal'}
                                                </span>
                                                <RiCalendarLine className="size-4 opacity-60" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="w-auto p-0"
                                            align="start"
                                        >
                                            <Calendar
                                                mode="single"
                                                selected={selectedDate}
                                                onSelect={(date) => {
                                                    if (date) {
                                                        setData(
                                                            'tanggal',
                                                            toIsoDateString(
                                                                date,
                                                            ),
                                                        );
                                                        clearErrors('tanggal');
                                                    }
                                                    setDateOpen(false);
                                                }}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FieldError>{errors.tanggal}</FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.pertemuan_ke) ||
                                        undefined
                                    }
                                >
                                    <FieldLabel htmlFor="sesi-pertemuan">
                                        Pertemuan Ke
                                    </FieldLabel>
                                    <Input
                                        id="sesi-pertemuan"
                                        type="number"
                                        min={1}
                                        value={data.pertemuan_ke}
                                        onChange={(event) => {
                                            setData(
                                                'pertemuan_ke',
                                                event.target.value,
                                            );
                                            clearErrors('pertemuan_ke');
                                        }}
                                    />
                                    <FieldError>
                                        {errors.pertemuan_ke}
                                    </FieldError>
                                </Field>
                            </div>

                            <Field
                                data-invalid={
                                    Boolean(errors.materi_bahasan) || undefined
                                }
                            >
                                <FieldLabel htmlFor="sesi-materi">
                                    Materi Bahasan (Opsional)
                                </FieldLabel>
                                <Input
                                    id="sesi-materi"
                                    type="text"
                                    placeholder="Contoh: Persamaan Linear Dua Variabel"
                                    value={data.materi_bahasan}
                                    onChange={(event) => {
                                        setData(
                                            'materi_bahasan',
                                            event.target.value,
                                        );
                                        clearErrors('materi_bahasan');
                                    }}
                                />
                                <FieldError>{errors.materi_bahasan}</FieldError>
                            </Field>

                            <Field
                                data-invalid={
                                    Boolean(errors.waktu_buka) || undefined
                                }
                            >
                                <FieldLabel htmlFor="sesi-waktu-buka">
                                    Waktu Buka (Opsional)
                                </FieldLabel>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px]">
                                    <Popover
                                        open={openDateOpen}
                                        onOpenChange={setOpenDateOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="sesi-waktu-buka"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.waktu_buka,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !bukaParts.datePart &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {bukaParts.datePart
                                                        ? formatTanggalIndonesia(
                                                              bukaParts.datePart,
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
                                                    bukaParts.datePart,
                                                )}
                                                onSelect={(date) => {
                                                    const nextDate = date
                                                        ? toIsoDateString(date)
                                                        : '';
                                                    const nextTime =
                                                        bukaParts.timePart ||
                                                        '07:00';
                                                    setData(
                                                        'waktu_buka',
                                                        combineDateTime(
                                                            nextDate,
                                                            nextTime,
                                                        ),
                                                    );
                                                    clearErrors('waktu_buka');
                                                    setOpenDateOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <Input
                                        aria-label="Jam buka sesi"
                                        type="time"
                                        value={bukaParts.timePart}
                                        onChange={(event) => {
                                            const nextTime = event.target.value;
                                            const nextDate =
                                                bukaParts.datePart ||
                                                data.tanggal ||
                                                toIsoDateString(new Date());
                                            setData(
                                                'waktu_buka',
                                                nextTime
                                                    ? combineDateTime(
                                                          nextDate,
                                                          nextTime,
                                                      )
                                                    : bukaParts.datePart,
                                            );
                                            clearErrors('waktu_buka');
                                        }}
                                    />
                                </div>
                                <FieldError>{errors.waktu_buka}</FieldError>
                            </Field>

                            <Field
                                data-invalid={
                                    Boolean(errors.waktu_tutup) || undefined
                                }
                            >
                                <FieldLabel htmlFor="sesi-waktu-tutup">
                                    Waktu Tutup (Opsional)
                                </FieldLabel>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px]">
                                    <Popover
                                        open={closeDateOpen}
                                        onOpenChange={setCloseDateOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="sesi-waktu-tutup"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.waktu_tutup,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !tutupParts.datePart &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {tutupParts.datePart
                                                        ? formatTanggalIndonesia(
                                                              tutupParts.datePart,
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
                                                    tutupParts.datePart,
                                                )}
                                                onSelect={(date) => {
                                                    const nextDate = date
                                                        ? toIsoDateString(date)
                                                        : '';
                                                    const nextTime =
                                                        tutupParts.timePart ||
                                                        '23:59';
                                                    setData(
                                                        'waktu_tutup',
                                                        combineDateTime(
                                                            nextDate,
                                                            nextTime,
                                                        ),
                                                    );
                                                    clearErrors('waktu_tutup');
                                                    setCloseDateOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <Input
                                        aria-label="Jam tutup sesi"
                                        type="time"
                                        value={tutupParts.timePart}
                                        onChange={(event) => {
                                            const nextTime = event.target.value;
                                            const nextDate =
                                                tutupParts.datePart ||
                                                data.tanggal ||
                                                toIsoDateString(new Date());
                                            setData(
                                                'waktu_tutup',
                                                nextTime
                                                    ? combineDateTime(
                                                          nextDate,
                                                          nextTime,
                                                      )
                                                    : tutupParts.datePart,
                                            );
                                            clearErrors('waktu_tutup');
                                        }}
                                    />
                                </div>
                                <FieldError>{errors.waktu_tutup}</FieldError>
                            </Field>

                            <Field>
                                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                                    <Checkbox
                                        checked={data.is_terbuka}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_terbuka',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <span>Sesi terbuka untuk pencatatan</span>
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
                            {isEditing ? 'Simpan Perubahan' : 'Simpan Sesi'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
