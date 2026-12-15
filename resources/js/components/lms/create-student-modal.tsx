import { Form } from '@inertiajs/react';
import { store as storeStudent } from '@/actions/App/Http/Controllers/Admin/SiswaController';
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
import type { ClassOption } from '@/types';

interface CreateStudentModalProps {
    open: boolean;
    classes: ClassOption[];
    onClose: () => void;
}

export function CreateStudentModal({
    open,
    classes,
    onClose,
}: CreateStudentModalProps) {
    const todayIso = new Date().toISOString().slice(0, 10);

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
                <DialogHeader className="shrink-0 px-6 py-4">
                    <DialogTitle>Tambah Siswa Baru</DialogTitle>
                    <DialogDescription>
                        Lengkapi data siswa untuk didaftarkan pada semester
                        aktif.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...storeStudent.form()}
                    resetOnSuccess
                    onSuccess={onClose}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                                <FieldGroup className="gap-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field
                                            data-invalid={Boolean(
                                                errors.student_number,
                                            )}
                                        >
                                            <FieldLabel htmlFor="create-student-number">
                                                NIS
                                            </FieldLabel>
                                            <Input
                                                id="create-student-number"
                                                name="student_number"
                                                type="text"
                                                required
                                                placeholder="Contoh: 202600501"
                                                aria-invalid={Boolean(
                                                    errors.student_number,
                                                )}
                                            />
                                            {errors.student_number && (
                                                <FieldError>
                                                    {errors.student_number}
                                                </FieldError>
                                            )}
                                        </Field>

                                        <Field
                                            data-invalid={Boolean(
                                                errors.enrolled_at,
                                            )}
                                        >
                                            <FieldLabel htmlFor="create-enrolled-at">
                                                Tanggal Daftar
                                            </FieldLabel>
                                            <Input
                                                id="create-enrolled-at"
                                                name="enrolled_at"
                                                type="date"
                                                required
                                                defaultValue={todayIso}
                                                aria-invalid={Boolean(
                                                    errors.enrolled_at,
                                                )}
                                            />
                                            {errors.enrolled_at && (
                                                <FieldError>
                                                    {errors.enrolled_at}
                                                </FieldError>
                                            )}
                                        </Field>
                                    </div>

                                    <Field data-invalid={Boolean(errors.name)}>
                                        <FieldLabel htmlFor="create-student-name">
                                            Nama Lengkap Siswa
                                        </FieldLabel>
                                        <Input
                                            id="create-student-name"
                                            name="name"
                                            type="text"
                                            required
                                            placeholder="Nama lengkap siswa"
                                            aria-invalid={Boolean(errors.name)}
                                        />
                                        {errors.name && (
                                            <FieldError>
                                                {errors.name}
                                            </FieldError>
                                        )}
                                    </Field>

                                    <Field data-invalid={Boolean(errors.email)}>
                                        <FieldLabel htmlFor="create-student-email">
                                            Email Siswa (opsional)
                                        </FieldLabel>
                                        <Input
                                            id="create-student-email"
                                            name="email"
                                            type="email"
                                            placeholder="nama@siswa.sekolah.sch.id"
                                            aria-invalid={Boolean(errors.email)}
                                        />
                                        {errors.email && (
                                            <FieldError>
                                                {errors.email}
                                            </FieldError>
                                        )}
                                    </Field>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field
                                            data-invalid={Boolean(
                                                errors.school_class_id,
                                            )}
                                        >
                                            <FieldLabel htmlFor="create-student-class">
                                                Kelas
                                            </FieldLabel>
                                            <Select
                                                name="school_class_id"
                                                defaultValue={
                                                    classes[0]
                                                        ? String(classes[0].id)
                                                        : undefined
                                                }
                                                required
                                            >
                                                <SelectTrigger
                                                    id="create-student-class"
                                                    className="w-full"
                                                    aria-invalid={Boolean(
                                                        errors.school_class_id,
                                                    )}
                                                >
                                                    <SelectValue placeholder="Pilih kelas" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {classes.map(
                                                            (schoolClass) => (
                                                                <SelectItem
                                                                    key={
                                                                        schoolClass.id
                                                                    }
                                                                    value={String(
                                                                        schoolClass.id,
                                                                    )}
                                                                >
                                                                    {
                                                                        schoolClass.name
                                                                    }
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                            {errors.school_class_id && (
                                                <FieldError>
                                                    {errors.school_class_id}
                                                </FieldError>
                                            )}
                                        </Field>

                                        <Field
                                            data-invalid={Boolean(
                                                errors.status,
                                            )}
                                        >
                                            <FieldLabel htmlFor="create-student-status">
                                                Status Awal
                                            </FieldLabel>
                                            <Select
                                                name="status"
                                                defaultValue="pending"
                                            >
                                                <SelectTrigger
                                                    id="create-student-status"
                                                    className="w-full"
                                                    aria-invalid={Boolean(
                                                        errors.status,
                                                    )}
                                                >
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectItem value="pending">
                                                            Menunggu Verifikasi
                                                        </SelectItem>
                                                        <SelectItem value="active">
                                                            Aktif
                                                        </SelectItem>
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                            {errors.status && (
                                                <FieldError>
                                                    {errors.status}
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
                                    onClick={onClose}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={
                                        processing || classes.length === 0
                                    }
                                >
                                    {processing && (
                                        <Spinner data-icon="inline-start" />
                                    )}
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Siswa'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
