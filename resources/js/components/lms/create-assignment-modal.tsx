import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeTugas,
    update as updateTugas,
} from '@/actions/App/Http/Controllers/Admin/TugasController';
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
import type { ScheduleAssignmentOption, TaskRow } from '@/types';

interface CreateAssignmentModalProps {
    open: boolean;
    assignments: ScheduleAssignmentOption[];
    task?: TaskRow | null;
    onClose: () => void;
}

interface TaskFormData {
    pengajaran_id: string;
    judul: string;
    instruksi: string;
    bobot_nilai: string;
    nilai_maksimal: string;
    batas_pengumpulan: string;
    izinkan_terlambat: boolean;
    is_dipublikasikan: boolean;
}

export function CreateAssignmentModal({
    open,
    assignments,
    task = null,
    onClose,
}: CreateAssignmentModalProps) {
    const isEditing = Boolean(task);
    const [deadlineOpen, setDeadlineOpen] = useState(false);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<TaskFormData>({
        pengajaran_id: task?.pengajaran_id ? String(task.pengajaran_id) : '',
        judul: task?.judul ?? '',
        instruksi: task?.instruksi ?? '',
        bobot_nilai: task ? String(task.bobot_nilai) : '100',
        nilai_maksimal: task ? String(task.nilai_maksimal) : '100',
        batas_pengumpulan: task?.batas_pengumpulan ?? '',
        izinkan_terlambat: task?.izinkan_terlambat ?? false,
        is_dipublikasikan: task?.is_dipublikasikan ?? true,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            pengajaran_id: task?.pengajaran_id
                ? String(task.pengajaran_id)
                : '',
            judul: task?.judul ?? '',
            instruksi: task?.instruksi ?? '',
            bobot_nilai: task ? String(task.bobot_nilai) : '100',
            nilai_maksimal: task ? String(task.nilai_maksimal) : '100',
            batas_pengumpulan: task?.batas_pengumpulan ?? '',
            izinkan_terlambat: task?.izinkan_terlambat ?? false,
            is_dipublikasikan: task?.is_dipublikasikan ?? true,
        });
        clearErrors();
    }, [open, task, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (task) {
            patch(updateTugas.url(task.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });

            return;
        }

        post(storeTugas.url(), {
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
                        {isEditing ? 'Edit Tugas' : 'Tambah Tugas Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui detail, batas pengumpulan, atau status tugas.'
                            : 'Buat tugas baru untuk penugasan mengajar yang aktif.'}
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
                                <FieldLabel htmlFor="task-assignment">
                                    Penugasan Mengajar
                                </FieldLabel>
                                <Select
                                    value={data.pengajaran_id}
                                    onValueChange={(value) => {
                                        setData('pengajaran_id', value);
                                        clearErrors('pengajaran_id');
                                    }}
                                >
                                    <SelectTrigger
                                        id="task-assignment"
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

                            <Field data-invalid={Boolean(errors.judul)}>
                                <FieldLabel htmlFor="task-title">
                                    Judul Tugas
                                </FieldLabel>
                                <Input
                                    id="task-title"
                                    name="judul"
                                    type="text"
                                    value={data.judul}
                                    onChange={(event) => {
                                        setData('judul', event.target.value);
                                        clearErrors('judul');
                                    }}
                                    placeholder="Contoh: Tugas 1 - Analisis Teks"
                                    aria-invalid={Boolean(errors.judul)}
                                />
                                {errors.judul && (
                                    <FieldError>{errors.judul}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={Boolean(
                                        errors.batas_pengumpulan,
                                    )}
                                >
                                    <FieldLabel htmlFor="task-deadline">
                                        Batas Pengumpulan
                                    </FieldLabel>
                                    <Popover
                                        open={deadlineOpen}
                                        onOpenChange={setDeadlineOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="task-deadline"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.batas_pengumpulan,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.batas_pengumpulan &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.batas_pengumpulan
                                                        ? formatTanggalIndonesia(
                                                              data.batas_pengumpulan,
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
                                                    data.batas_pengumpulan,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'batas_pengumpulan',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors(
                                                        'batas_pengumpulan',
                                                    );
                                                    setDeadlineOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.batas_pengumpulan && (
                                        <FieldError>
                                            {errors.batas_pengumpulan}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.is_dipublikasikan,
                                    )}
                                >
                                    <FieldLabel htmlFor="task-status">
                                        Status
                                    </FieldLabel>
                                    <Select
                                        value={
                                            data.is_dipublikasikan
                                                ? 'terbit'
                                                : 'draf'
                                        }
                                        onValueChange={(value) => {
                                            setData(
                                                'is_dipublikasikan',
                                                value === 'terbit',
                                            );
                                            clearErrors('is_dipublikasikan');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="task-status"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.is_dipublikasikan,
                                            )}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="terbit">
                                                    Terbit
                                                </SelectItem>
                                                <SelectItem value="draf">
                                                    Draf
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.is_dipublikasikan && (
                                        <FieldError>
                                            {errors.is_dipublikasikan}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={Boolean(errors.bobot_nilai)}
                                >
                                    <FieldLabel htmlFor="task-weight">
                                        Bobot Nilai (%)
                                    </FieldLabel>
                                    <Input
                                        id="task-weight"
                                        name="bobot_nilai"
                                        type="number"
                                        min={1}
                                        max={100}
                                        value={data.bobot_nilai}
                                        onChange={(event) => {
                                            setData(
                                                'bobot_nilai',
                                                event.target.value,
                                            );
                                            clearErrors('bobot_nilai');
                                        }}
                                        aria-invalid={Boolean(
                                            errors.bobot_nilai,
                                        )}
                                    />
                                    {errors.bobot_nilai && (
                                        <FieldError>
                                            {errors.bobot_nilai}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.nilai_maksimal,
                                    )}
                                >
                                    <FieldLabel htmlFor="task-max-score">
                                        Nilai Maksimal
                                    </FieldLabel>
                                    <Input
                                        id="task-max-score"
                                        name="nilai_maksimal"
                                        type="number"
                                        min={1}
                                        max={1000}
                                        value={data.nilai_maksimal}
                                        onChange={(event) => {
                                            setData(
                                                'nilai_maksimal',
                                                event.target.value,
                                            );
                                            clearErrors('nilai_maksimal');
                                        }}
                                        aria-invalid={Boolean(
                                            errors.nilai_maksimal,
                                        )}
                                    />
                                    {errors.nilai_maksimal && (
                                        <FieldError>
                                            {errors.nilai_maksimal}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <Field orientation="horizontal" className="gap-2">
                                <Checkbox
                                    id="task-allow-late"
                                    checked={data.izinkan_terlambat}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'izinkan_terlambat',
                                            checked === true,
                                        )
                                    }
                                />
                                <FieldLabel
                                    htmlFor="task-allow-late"
                                    className="font-normal"
                                >
                                    Izinkan pengumpulan terlambat
                                </FieldLabel>
                            </Field>

                            <Field data-invalid={Boolean(errors.instruksi)}>
                                <FieldLabel htmlFor="task-instructions">
                                    Instruksi (opsional)
                                </FieldLabel>
                                <Textarea
                                    id="task-instructions"
                                    name="instruksi"
                                    rows={3}
                                    value={data.instruksi}
                                    onChange={(event) => {
                                        setData(
                                            'instruksi',
                                            event.target.value,
                                        );
                                        clearErrors('instruksi');
                                    }}
                                    placeholder="Petunjuk pengerjaan tugas untuk siswa"
                                    aria-invalid={Boolean(errors.instruksi)}
                                />
                                {errors.instruksi && (
                                    <FieldError>{errors.instruksi}</FieldError>
                                )}
                            </Field>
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
                                  : 'Simpan Tugas'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
