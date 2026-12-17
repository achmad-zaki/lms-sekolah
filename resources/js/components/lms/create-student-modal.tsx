import { useForm } from '@inertiajs/react';
import {
    RiCalendarLine,
    RiEyeCloseLine,
    RiEyeLine,
    RiRefreshLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeStudent,
    update as updateStudent,
} from '@/actions/App/Http/Controllers/Admin/SiswaController';
import { generateRandomPassword } from '@/components/lms/reset-account-password-modal';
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
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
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
import type { ClassOption, StudentRow } from '@/types';

interface CreateStudentModalProps {
    open: boolean;
    classes: ClassOption[];
    student?: StudentRow | null;
    onClose: () => void;
}

interface StudentFormData {
    student_number: string;
    enrolled_at: string;
    name: string;
    gender: string;
    email: string;
    school_class_id: string;
    status: string;
    password: string;
}

export function CreateStudentModal({
    open,
    classes,
    student = null,
    onClose,
}: CreateStudentModalProps) {
    const isEditing = Boolean(student);
    const todayIso = new Date().toISOString().slice(0, 10);
    const [datePickerOpen, setDatePickerOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const defaultClassId = student?.school_class_id
        ? String(student.school_class_id)
        : '';

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<StudentFormData>({
        student_number: student?.student_number ?? '',
        enrolled_at: student?.enrolled_at ?? todayIso,
        name: student?.name ?? '',
        gender: student?.gender ?? '',
        email: student?.email ?? '',
        school_class_id: defaultClassId,
        status: student?.status ?? 'aktif',
        password: '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            student_number: student?.student_number ?? '',
            enrolled_at: student?.enrolled_at ?? todayIso,
            name: student?.name ?? '',
            gender: student?.gender ?? '',
            email: student?.email ?? '',
            school_class_id: student?.school_class_id
                ? String(student.school_class_id)
                : '',
            status: student?.status ?? 'aktif',
            password: '',
        });
        setShowPassword(false);
        clearErrors();
    }, [open, student, classes, todayIso, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (student) {
            patch(updateStudent.url(student.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeStudent.url(), {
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
                        {isEditing ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui data siswa yang dipilih.'
                            : 'Lengkapi data siswa untuk didaftarkan pada semester aktif.'}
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
                                        value={data.student_number}
                                        onChange={(event) => {
                                            setData(
                                                'student_number',
                                                event.target.value,
                                            );
                                            clearErrors('student_number');
                                        }}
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
                                    data-invalid={Boolean(errors.enrolled_at)}
                                >
                                    <FieldLabel htmlFor="create-enrolled-at">
                                        Tanggal Daftar
                                    </FieldLabel>
                                    <Popover
                                        open={datePickerOpen}
                                        onOpenChange={setDatePickerOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                id="create-enrolled-at"
                                                type="button"
                                                variant="outline"
                                                aria-invalid={Boolean(
                                                    errors.enrolled_at,
                                                )}
                                                className={cn(
                                                    'w-full justify-between font-normal',
                                                    !data.enrolled_at &&
                                                        'text-muted-foreground',
                                                )}
                                            >
                                                <span>
                                                    {data.enrolled_at
                                                        ? formatTanggalIndonesia(
                                                              data.enrolled_at,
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
                                                    data.enrolled_at,
                                                )}
                                                onSelect={(date) => {
                                                    setData(
                                                        'enrolled_at',
                                                        date
                                                            ? toIsoDateString(
                                                                  date,
                                                              )
                                                            : '',
                                                    );
                                                    clearErrors('enrolled_at');
                                                    setDatePickerOpen(false);
                                                }}
                                                captionLayout="dropdown"
                                            />
                                        </PopoverContent>
                                    </Popover>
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
                                    value={data.name}
                                    onChange={(event) => {
                                        setData('name', event.target.value);
                                        clearErrors('name');
                                    }}
                                    placeholder="Nama lengkap siswa"
                                    aria-invalid={Boolean(errors.name)}
                                />
                                {errors.name && (
                                    <FieldError>{errors.name}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.gender)}>
                                    <FieldLabel htmlFor="create-student-gender">
                                        Jenis Kelamin
                                    </FieldLabel>
                                    <Select
                                        value={data.gender}
                                        onValueChange={(value) => {
                                            setData('gender', value);
                                            clearErrors('gender');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="create-student-gender"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.gender,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih jenis kelamin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="L">
                                                    Laki-laki
                                                </SelectItem>
                                                <SelectItem value="P">
                                                    Perempuan
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.gender && (
                                        <FieldError>{errors.gender}</FieldError>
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
                                        value={data.email}
                                        onChange={(event) => {
                                            setData(
                                                'email',
                                                event.target.value,
                                            );
                                            clearErrors('email');
                                        }}
                                        placeholder="nama@siswa.sekolah.sch.id"
                                        aria-invalid={Boolean(errors.email)}
                                    />
                                    {errors.email && (
                                        <FieldError>{errors.email}</FieldError>
                                    )}
                                </Field>
                            </div>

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
                                        value={data.school_class_id}
                                        onValueChange={(value) => {
                                            setData('school_class_id', value);
                                            clearErrors('school_class_id');
                                        }}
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
                                                {classes.map((schoolClass) => (
                                                    <SelectItem
                                                        key={schoolClass.id}
                                                        value={String(
                                                            schoolClass.id,
                                                        )}
                                                    >
                                                        {schoolClass.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.school_class_id && (
                                        <FieldError>
                                            {errors.school_class_id}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.status)}>
                                    <FieldLabel htmlFor="create-student-status">
                                        Status
                                    </FieldLabel>
                                    <Select
                                        value={data.status}
                                        onValueChange={(value) => {
                                            setData('status', value);
                                            clearErrors('status');
                                        }}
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
                                                <SelectItem value="aktif">
                                                    Aktif
                                                </SelectItem>
                                                <SelectItem value="pindah">
                                                    Pindah
                                                </SelectItem>
                                                <SelectItem value="lulus">
                                                    Lulus
                                                </SelectItem>
                                                <SelectItem value="nonaktif">
                                                    Nonaktif
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <FieldError>{errors.status}</FieldError>
                                    )}
                                </Field>
                            </div>

                            {!isEditing && (
                                <Field data-invalid={Boolean(errors.password)}>
                                    <div className="flex items-center justify-between gap-2">
                                        <FieldLabel htmlFor="create-student-password">
                                            Kata Sandi Awal (opsional)
                                        </FieldLabel>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 px-2 text-xs"
                                            onClick={() => {
                                                setData(
                                                    'password',
                                                    generateRandomPassword(),
                                                );
                                                setShowPassword(true);
                                                clearErrors('password');
                                            }}
                                        >
                                            <RiRefreshLine data-icon="inline-start" />
                                            Buat Acak
                                        </Button>
                                    </div>
                                    <InputGroup>
                                        <InputGroupInput
                                            id="create-student-password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            autoComplete="new-password"
                                            value={data.password}
                                            onChange={(event) => {
                                                setData(
                                                    'password',
                                                    event.target.value,
                                                );
                                                clearErrors('password');
                                            }}
                                            placeholder="Kosongkan untuk buat acak otomatis"
                                            aria-invalid={Boolean(
                                                errors.password,
                                            )}
                                        />
                                        <InputGroupAddon align="inline-end">
                                            <InputGroupButton
                                                size="icon-xs"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (prev) => !prev,
                                                    )
                                                }
                                                aria-pressed={showPassword}
                                                aria-label={
                                                    showPassword
                                                        ? 'Sembunyikan kata sandi'
                                                        : 'Tampilkan kata sandi'
                                                }
                                            >
                                                {showPassword ? (
                                                    <RiEyeCloseLine />
                                                ) : (
                                                    <RiEyeLine />
                                                )}
                                            </InputGroupButton>
                                        </InputGroupAddon>
                                    </InputGroup>
                                    <p className="text-xs text-ink-muted">
                                        Akun siswa login menggunakan NIS.
                                        Kosongkan untuk kata sandi acak
                                        otomatis, atau isi minimal 8 karakter.
                                    </p>
                                    {errors.password && (
                                        <FieldError>
                                            {errors.password}
                                        </FieldError>
                                    )}
                                </Field>
                            )}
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
                        <Button
                            type="submit"
                            disabled={processing || classes.length === 0}
                        >
                            {processing && <Spinner data-icon="inline-start" />}
                            {processing
                                ? 'Menyimpan...'
                                : isEditing
                                  ? 'Simpan Perubahan'
                                  : 'Simpan Siswa'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
