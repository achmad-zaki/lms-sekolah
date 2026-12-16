import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storeJadwal,
    update as updateJadwal,
} from '@/actions/App/Http/Controllers/Admin/JadwalPelajaranController';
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
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import type { ScheduleAssignmentOption, ScheduleRow } from '@/types';

interface CreateScheduleModalProps {
    open: boolean;
    assignments: ScheduleAssignmentOption[];
    schedule?: ScheduleRow | null;
    onClose: () => void;
}

interface ScheduleFormData {
    pengajaran_id: string;
    hari: string;
    jam_mulai: string;
    jam_selesai: string;
    ruangan: string;
}

const DAY_OPTIONS = [
    { value: 'senin', label: 'Senin' },
    { value: 'selasa', label: 'Selasa' },
    { value: 'rabu', label: 'Rabu' },
    { value: 'kamis', label: 'Kamis' },
    { value: 'jumat', label: 'Jumat' },
    { value: 'sabtu', label: 'Sabtu' },
] as const;

export function CreateScheduleModal({
    open,
    assignments,
    schedule = null,
    onClose,
}: CreateScheduleModalProps) {
    const isEditing = Boolean(schedule);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<ScheduleFormData>({
        pengajaran_id: schedule?.pengajaran_id
            ? String(schedule.pengajaran_id)
            : '',
        hari: schedule?.hari ?? '',
        jam_mulai: schedule?.jam_mulai ?? '07:30',
        jam_selesai: schedule?.jam_selesai ?? '09:00',
        ruangan: schedule?.ruangan ?? '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            pengajaran_id: schedule?.pengajaran_id
                ? String(schedule.pengajaran_id)
                : '',
            hari: schedule?.hari ?? '',
            jam_mulai: schedule?.jam_mulai ?? '07:30',
            jam_selesai: schedule?.jam_selesai ?? '09:00',
            ruangan: schedule?.ruangan ?? '',
        });
        clearErrors();
    }, [open, schedule, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (schedule) {
            patch(updateJadwal.url(schedule.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeJadwal.url(), {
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
                            ? 'Edit Jadwal Pelajaran'
                            : 'Tambah Jadwal Pelajaran'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui hari, jam pelajaran, atau ruangan kelas.'
                            : 'Atur hari, waktu, dan ruangan untuk penugasan mengajar.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                        <FieldGroup className="gap-4">
                            <Field data-invalid={Boolean(errors.pengajaran_id)}>
                                <FieldLabel htmlFor="schedule-assignment">
                                    Penugasan Mengajar
                                </FieldLabel>
                                <Select
                                    value={data.pengajaran_id}
                                    onValueChange={(value) => {
                                        setData('pengajaran_id', value);
                                        clearErrors('pengajaran_id');
                                        clearErrors('jam_mulai');
                                    }}
                                >
                                    <SelectTrigger
                                        id="schedule-assignment"
                                        className="w-full"
                                        aria-invalid={Boolean(
                                            errors.pengajaran_id,
                                        )}
                                    >
                                        <SelectValue placeholder="Pilih kelas & mata pelajaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {assignments.map((item) => (
                                                <SelectItem
                                                    key={item.id}
                                                    value={String(item.id)}
                                                >
                                                    {item.label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.pengajaran_id && (
                                    <FieldError>
                                        {errors.pengajaran_id}
                                    </FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.hari)}>
                                    <FieldLabel htmlFor="schedule-day">
                                        Hari
                                    </FieldLabel>
                                    <Select
                                        value={data.hari}
                                        onValueChange={(value) => {
                                            setData('hari', value);
                                            clearErrors('hari');
                                            clearErrors('jam_mulai');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="schedule-day"
                                            className="w-full"
                                            aria-invalid={Boolean(errors.hari)}
                                        >
                                            <SelectValue placeholder="Pilih hari" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {DAY_OPTIONS.map((day) => (
                                                    <SelectItem
                                                        key={day.value}
                                                        value={day.value}
                                                    >
                                                        {day.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.hari && (
                                        <FieldError>{errors.hari}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.ruangan)}>
                                    <FieldLabel htmlFor="schedule-room">
                                        Ruangan (opsional)
                                    </FieldLabel>
                                    <Input
                                        id="schedule-room"
                                        name="ruangan"
                                        type="text"
                                        value={data.ruangan}
                                        onChange={(event) => {
                                            setData(
                                                'ruangan',
                                                event.target.value,
                                            );
                                            clearErrors('ruangan');
                                        }}
                                        placeholder="Contoh: R. 101 / Lab IPA"
                                        aria-invalid={Boolean(errors.ruangan)}
                                    />
                                    {errors.ruangan && (
                                        <FieldError>
                                            {errors.ruangan}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.jam_mulai)}>
                                    <FieldLabel htmlFor="schedule-start">
                                        Jam Mulai
                                    </FieldLabel>
                                    <Input
                                        id="schedule-start"
                                        name="jam_mulai"
                                        type="time"
                                        value={data.jam_mulai}
                                        onChange={(event) => {
                                            setData(
                                                'jam_mulai',
                                                event.target.value,
                                            );
                                            clearErrors('jam_mulai');
                                        }}
                                        aria-invalid={Boolean(errors.jam_mulai)}
                                    />
                                    {errors.jam_mulai && (
                                        <FieldError>
                                            {errors.jam_mulai}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(errors.jam_selesai)}
                                >
                                    <FieldLabel htmlFor="schedule-end">
                                        Jam Selesai
                                    </FieldLabel>
                                    <Input
                                        id="schedule-end"
                                        name="jam_selesai"
                                        type="time"
                                        value={data.jam_selesai}
                                        onChange={(event) => {
                                            setData(
                                                'jam_selesai',
                                                event.target.value,
                                            );
                                            clearErrors('jam_selesai');
                                        }}
                                        aria-invalid={Boolean(
                                            errors.jam_selesai,
                                        )}
                                    />
                                    {errors.jam_selesai && (
                                        <FieldError>
                                            {errors.jam_selesai}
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
                                  : 'Simpan Jadwal'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
