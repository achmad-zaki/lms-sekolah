import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storePengajaran,
    update as updatePengajaran,
} from '@/actions/App/Http/Controllers/Admin/PengajaranController';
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
import type {
    SubjectOption,
    TeacherOption,
    TeachingAssignmentRow,
    TeachingClassOption,
} from '@/types';

interface CreateTeachingAssignmentModalProps {
    open: boolean;
    classes: TeachingClassOption[];
    subjects: SubjectOption[];
    teachers: TeacherOption[];
    assignment?: TeachingAssignmentRow | null;
    onClose: () => void;
}

interface TeachingAssignmentFormData {
    kelas_id: string;
    mata_pelajaran_id: string;
    guru_id: string;
    kkm: string;
    is_aktif: boolean;
}

export function CreateTeachingAssignmentModal({
    open,
    classes,
    subjects,
    teachers,
    assignment = null,
    onClose,
}: CreateTeachingAssignmentModalProps) {
    const isEditing = Boolean(assignment);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<TeachingAssignmentFormData>({
        kelas_id: assignment?.kelas_id ? String(assignment.kelas_id) : '',
        mata_pelajaran_id: assignment?.mata_pelajaran_id
            ? String(assignment.mata_pelajaran_id)
            : '',
        guru_id: assignment?.guru_id ? String(assignment.guru_id) : '',
        kkm:
            assignment?.kkm !== null && assignment?.kkm !== undefined
                ? String(assignment.kkm)
                : '',
        is_aktif: assignment?.is_aktif ?? true,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            kelas_id: assignment?.kelas_id ? String(assignment.kelas_id) : '',
            mata_pelajaran_id: assignment?.mata_pelajaran_id
                ? String(assignment.mata_pelajaran_id)
                : '',
            guru_id: assignment?.guru_id ? String(assignment.guru_id) : '',
            kkm:
                assignment?.kkm !== null && assignment?.kkm !== undefined
                    ? String(assignment.kkm)
                    : '',
            is_aktif: assignment?.is_aktif ?? true,
        });
        clearErrors();
    }, [open, assignment, setData, clearErrors]);

    const selectedSubject = subjects.find(
        (subject) => String(subject.id) === data.mata_pelajaran_id,
    );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (assignment) {
            patch(updatePengajaran.url(assignment.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storePengajaran.url(), {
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
                            ? 'Edit Penugasan Mengajar'
                            : 'Tambah Penugasan Mengajar'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui guru pengampu, KKM khusus, atau status penugasan.'
                            : 'Tetapkan guru dan mata pelajaran untuk kelas yang aktif.'}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                        <FieldGroup className="gap-4">
                            <Field data-invalid={Boolean(errors.kelas_id)}>
                                <FieldLabel htmlFor="assignment-class">
                                    Kelas
                                </FieldLabel>
                                <Select
                                    value={data.kelas_id}
                                    onValueChange={(value) => {
                                        setData('kelas_id', value);
                                        clearErrors('kelas_id');
                                        clearErrors('mata_pelajaran_id');
                                    }}
                                >
                                    <SelectTrigger
                                        id="assignment-class"
                                        className="w-full"
                                        aria-invalid={Boolean(errors.kelas_id)}
                                    >
                                        <SelectValue placeholder="Pilih kelas" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {classes.map((schoolClass) => (
                                                <SelectItem
                                                    key={schoolClass.id}
                                                    value={String(
                                                        schoolClass.id,
                                                    )}
                                                >
                                                    {schoolClass.nama_kelas} ·{' '}
                                                    {schoolClass.periode_label}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.kelas_id && (
                                    <FieldError>{errors.kelas_id}</FieldError>
                                )}
                            </Field>

                            <Field
                                data-invalid={Boolean(errors.mata_pelajaran_id)}
                            >
                                <FieldLabel htmlFor="assignment-subject">
                                    Mata Pelajaran
                                </FieldLabel>
                                <Select
                                    value={data.mata_pelajaran_id}
                                    onValueChange={(value) => {
                                        setData('mata_pelajaran_id', value);
                                        clearErrors('mata_pelajaran_id');
                                    }}
                                >
                                    <SelectTrigger
                                        id="assignment-subject"
                                        className="w-full"
                                        aria-invalid={Boolean(
                                            errors.mata_pelajaran_id,
                                        )}
                                    >
                                        <SelectValue placeholder="Pilih mata pelajaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {subjects.map((subject) => (
                                                <SelectItem
                                                    key={subject.id}
                                                    value={String(subject.id)}
                                                >
                                                    {subject.kode_mapel} —{' '}
                                                    {subject.nama_mapel}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.mata_pelajaran_id && (
                                    <FieldError>
                                        {errors.mata_pelajaran_id}
                                    </FieldError>
                                )}
                            </Field>

                            <Field data-invalid={Boolean(errors.guru_id)}>
                                <FieldLabel htmlFor="assignment-teacher">
                                    Guru Pengampu
                                </FieldLabel>
                                <Select
                                    value={data.guru_id}
                                    onValueChange={(value) => {
                                        setData('guru_id', value);
                                        clearErrors('guru_id');
                                    }}
                                >
                                    <SelectTrigger
                                        id="assignment-teacher"
                                        className="w-full"
                                        aria-invalid={Boolean(errors.guru_id)}
                                    >
                                        <SelectValue placeholder="Pilih guru pengampu" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            {teachers.map((teacher) => (
                                                <SelectItem
                                                    key={teacher.id}
                                                    value={String(teacher.id)}
                                                >
                                                    {teacher.nama_lengkap}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                {errors.guru_id && (
                                    <FieldError>{errors.guru_id}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.kkm)}>
                                    <FieldLabel htmlFor="assignment-kkm">
                                        KKM Khusus (opsional)
                                    </FieldLabel>
                                    <Input
                                        id="assignment-kkm"
                                        name="kkm"
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={data.kkm}
                                        onChange={(event) => {
                                            setData('kkm', event.target.value);
                                            clearErrors('kkm');
                                        }}
                                        placeholder={
                                            selectedSubject
                                                ? `Default mapel (${selectedSubject.kkm})`
                                                : 'Kosongkan untuk default mapel'
                                        }
                                        aria-invalid={Boolean(errors.kkm)}
                                    />
                                    {errors.kkm && (
                                        <FieldError>{errors.kkm}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.is_aktif)}>
                                    <FieldLabel htmlFor="assignment-active">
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
                                            id="assignment-active"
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
                                  : 'Simpan Penugasan'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
