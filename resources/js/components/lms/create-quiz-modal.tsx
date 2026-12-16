import { useForm } from '@inertiajs/react';
import { RiCalendarLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeKuis,
    update as updateKuis,
} from '@/actions/App/Http/Controllers/Admin/KuisController';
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
import type { QuizRow, ScheduleAssignmentOption } from '@/types';

interface CreateQuizModalProps {
    open: boolean;
    assignments: ScheduleAssignmentOption[];
    quiz?: QuizRow | null;
    onClose: () => void;
}

interface QuizFormData {
    pengajaran_id: string;
    judul: string;
    deskripsi: string;
    durasi_menit: string;
    waktu_mulai: string;
    waktu_selesai: string;
    acak_soal: boolean;
    tampilkan_nilai: boolean;
    maksimal_percobaan: string;
    is_dipublikasikan: boolean;
}

export function CreateQuizModal({
    open,
    assignments,
    quiz = null,
    onClose,
}: CreateQuizModalProps) {
    const isEditing = Boolean(quiz);
    const [startOpen, setStartOpen] = useState(false);
    const [endOpen, setEndOpen] = useState(false);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<QuizFormData>({
        pengajaran_id: quiz?.pengajaran_id ? String(quiz.pengajaran_id) : '',
        judul: quiz?.judul ?? '',
        deskripsi: quiz?.deskripsi ?? '',
        durasi_menit: quiz ? String(quiz.durasi_menit) : '60',
        waktu_mulai: quiz?.waktu_mulai ?? '',
        waktu_selesai: quiz?.waktu_selesai ?? '',
        acak_soal: quiz?.acak_soal ?? false,
        tampilkan_nilai: quiz?.tampilkan_nilai ?? true,
        maksimal_percobaan: quiz ? String(quiz.maksimal_percobaan) : '1',
        is_dipublikasikan: quiz?.is_dipublikasikan ?? false,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            pengajaran_id: quiz?.pengajaran_id
                ? String(quiz.pengajaran_id)
                : '',
            judul: quiz?.judul ?? '',
            deskripsi: quiz?.deskripsi ?? '',
            durasi_menit: quiz ? String(quiz.durasi_menit) : '60',
            waktu_mulai: quiz?.waktu_mulai ?? '',
            waktu_selesai: quiz?.waktu_selesai ?? '',
            acak_soal: quiz?.acak_soal ?? false,
            tampilkan_nilai: quiz?.tampilkan_nilai ?? true,
            maksimal_percobaan: quiz ? String(quiz.maksimal_percobaan) : '1',
            is_dipublikasikan: quiz?.is_dipublikasikan ?? false,
        });
        clearErrors();
    }, [open, quiz, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (quiz) {
            patch(updateKuis.url(quiz.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });

            return;
        }

        post(storeKuis.url(), {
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
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
                <DialogHeader className="shrink-0 px-6 py-4">
                    <DialogTitle>
                        {isEditing
                            ? 'Edit Kuis & Ujian'
                            : 'Tambah Kuis & Ujian'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui pengaturan durasi, jadwal, atau publikasi kuis.'
                            : 'Buat kuis atau ujian baru untuk penugasan mengajar yang aktif.'}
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
                                <FieldLabel htmlFor="quiz-assignment">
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
                                        id="quiz-assignment"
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
                                <FieldLabel htmlFor="quiz-title">
                                    Judul Kuis / Ujian
                                </FieldLabel>
                                <Input
                                    id="quiz-title"
                                    name="judul"
                                    type="text"
                                    value={data.judul}
                                    onChange={(event) => {
                                        setData('judul', event.target.value);
                                        clearErrors('judul');
                                    }}
                                    placeholder="Contoh: Ujian Tengah Semester"
                                    aria-invalid={Boolean(errors.judul)}
                                />
                                {errors.judul && (
                                    <FieldError>{errors.judul}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field
                                    data-invalid={Boolean(errors.durasi_menit)}
                                >
                                    <FieldLabel htmlFor="quiz-duration">
                                        Durasi (Menit)
                                    </FieldLabel>
                                    <Input
                                        id="quiz-duration"
                                        name="durasi_menit"
                                        type="number"
                                        min={1}
                                        max={600}
                                        value={data.durasi_menit}
                                        onChange={(event) => {
                                            setData(
                                                'durasi_menit',
                                                event.target.value,
                                            );
                                            clearErrors('durasi_menit');
                                        }}
                                        aria-invalid={Boolean(
                                            errors.durasi_menit,
                                        )}
                                    />
                                    {errors.durasi_menit && (
                                        <FieldError>
                                            {errors.durasi_menit}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.maksimal_percobaan,
                                    )}
                                >
                                    <FieldLabel htmlFor="quiz-attempts">
                                        Maks. Percobaan
                                    </FieldLabel>
                                    <Input
                                        id="quiz-attempts"
                                        name="maksimal_percobaan"
                                        type="number"
                                        min={1}
                                        max={20}
                                        value={data.maksimal_percobaan}
                                        onChange={(event) => {
                                            setData(
                                                'maksimal_percobaan',
                                                event.target.value,
                                            );
                                            clearErrors('maksimal_percobaan');
                                        }}
                                        aria-invalid={Boolean(
                                            errors.maksimal_percobaan,
                                        )}
                                    />
                                    {errors.maksimal_percobaan && (
                                        <FieldError>
                                            {errors.maksimal_percobaan}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.is_dipublikasikan,
                                    )}
                                >
                                    <FieldLabel htmlFor="quiz-status">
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
                                            id="quiz-status"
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
                                    data-invalid={Boolean(errors.waktu_mulai)}
                                >
                                    <FieldLabel htmlFor="quiz-start">
                                        Tanggal Mulai (opsional)
                                    </FieldLabel>
                                    <Popover
                                        open={startOpen}
                                        onOpenChange={setStartOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="quiz-start"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.waktu_mulai,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.waktu_mulai &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.waktu_mulai
                                                        ? formatTanggalIndonesia(
                                                              data.waktu_mulai,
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
                                                    data.waktu_mulai,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'waktu_mulai',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors('waktu_mulai');
                                                    setStartOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.waktu_mulai && (
                                        <FieldError>
                                            {errors.waktu_mulai}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(errors.waktu_selesai)}
                                >
                                    <FieldLabel htmlFor="quiz-end">
                                        Tanggal Selesai (opsional)
                                    </FieldLabel>
                                    <Popover
                                        open={endOpen}
                                        onOpenChange={setEndOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="quiz-end"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.waktu_selesai,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.waktu_selesai &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.waktu_selesai
                                                        ? formatTanggalIndonesia(
                                                              data.waktu_selesai,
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
                                                    data.waktu_selesai,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'waktu_selesai',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors(
                                                        'waktu_selesai',
                                                    );
                                                    setEndOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.waktu_selesai && (
                                        <FieldError>
                                            {errors.waktu_selesai}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="flex flex-wrap gap-6">
                                <Field
                                    orientation="horizontal"
                                    className="w-auto gap-2"
                                >
                                    <Checkbox
                                        id="quiz-shuffle"
                                        checked={data.acak_soal}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'acak_soal',
                                                checked === true,
                                            )
                                        }
                                    />
                                    <FieldLabel
                                        htmlFor="quiz-shuffle"
                                        className="font-normal"
                                    >
                                        Acak urutan soal
                                    </FieldLabel>
                                </Field>

                                <Field
                                    orientation="horizontal"
                                    className="w-auto gap-2"
                                >
                                    <Checkbox
                                        id="quiz-show-score"
                                        checked={data.tampilkan_nilai}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'tampilkan_nilai',
                                                checked === true,
                                            )
                                        }
                                    />
                                    <FieldLabel
                                        htmlFor="quiz-show-score"
                                        className="font-normal"
                                    >
                                        Tampilkan nilai ke siswa
                                    </FieldLabel>
                                </Field>
                            </div>

                            <Field data-invalid={Boolean(errors.deskripsi)}>
                                <FieldLabel htmlFor="quiz-description">
                                    Deskripsi (opsional)
                                </FieldLabel>
                                <Textarea
                                    id="quiz-description"
                                    name="deskripsi"
                                    rows={3}
                                    value={data.deskripsi}
                                    onChange={(event) => {
                                        setData(
                                            'deskripsi',
                                            event.target.value,
                                        );
                                        clearErrors('deskripsi');
                                    }}
                                    placeholder="Petunjuk atau cakupan materi kuis/ujian"
                                    aria-invalid={Boolean(errors.deskripsi)}
                                />
                                {errors.deskripsi && (
                                    <FieldError>{errors.deskripsi}</FieldError>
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
                                  : 'Simpan Kuis'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
