import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storeKelas,
    update as updateKelas,
} from '@/actions/App/Http/Controllers/Admin/KelasController';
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
    AcademicYearOption,
    KelasRow,
    SemesterOption,
    TeacherOption,
} from '@/types';

interface CreateClassModalProps {
    open: boolean;
    academicYears: AcademicYearOption[];
    semesters: SemesterOption[];
    teachers: TeacherOption[];
    schoolClass?: KelasRow | null;
    onClose: () => void;
}

interface ClassFormData {
    tahun_ajaran_id: string;
    semester_id: string;
    wali_kelas_id: string;
    kode_kelas: string;
    nama_kelas: string;
    tingkat: string;
    jurusan: string;
    kapasitas: string;
    is_aktif: boolean;
}

export function CreateClassModal({
    open,
    academicYears,
    semesters,
    teachers,
    schoolClass = null,
    onClose,
}: CreateClassModalProps) {
    const isEditing = Boolean(schoolClass);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<ClassFormData>({
        tahun_ajaran_id: schoolClass?.tahun_ajaran_id
            ? String(schoolClass.tahun_ajaran_id)
            : '',
        semester_id: schoolClass?.semester_id
            ? String(schoolClass.semester_id)
            : '',
        wali_kelas_id: schoolClass?.wali_kelas_id
            ? String(schoolClass.wali_kelas_id)
            : '',
        kode_kelas: schoolClass?.kode_kelas ?? '',
        nama_kelas: schoolClass?.nama_kelas ?? '',
        tingkat: schoolClass?.tingkat ?? '',
        jurusan: schoolClass?.jurusan ?? '',
        kapasitas: schoolClass ? String(schoolClass.kapasitas) : '36',
        is_aktif: schoolClass?.is_aktif ?? true,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            tahun_ajaran_id: schoolClass?.tahun_ajaran_id
                ? String(schoolClass.tahun_ajaran_id)
                : '',
            semester_id: schoolClass?.semester_id
                ? String(schoolClass.semester_id)
                : '',
            wali_kelas_id: schoolClass?.wali_kelas_id
                ? String(schoolClass.wali_kelas_id)
                : '',
            kode_kelas: schoolClass?.kode_kelas ?? '',
            nama_kelas: schoolClass?.nama_kelas ?? '',
            tingkat: schoolClass?.tingkat ?? '',
            jurusan: schoolClass?.jurusan ?? '',
            kapasitas: schoolClass ? String(schoolClass.kapasitas) : '36',
            is_aktif: schoolClass?.is_aktif ?? true,
        });
        clearErrors();
    }, [open, schoolClass, setData, clearErrors]);

    const filteredSemesters = data.tahun_ajaran_id
        ? semesters.filter(
              (item) => String(item.tahun_ajaran_id) === data.tahun_ajaran_id,
          )
        : semesters;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (schoolClass) {
            patch(updateKelas.url(schoolClass.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeKelas.url(), {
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
                        {isEditing ? 'Edit Data Kelas' : 'Tambah Kelas Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui data rombongan belajar dan wali kelas.'
                            : 'Lengkapi data kelas untuk tahun ajaran dan semester.'}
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
                                        errors.tahun_ajaran_id,
                                    )}
                                >
                                    <FieldLabel htmlFor="class-academic-year">
                                        Tahun Ajaran
                                    </FieldLabel>
                                    <Select
                                        value={data.tahun_ajaran_id}
                                        onValueChange={(value) => {
                                            setData((prev) => ({
                                                ...prev,
                                                tahun_ajaran_id: value,
                                                semester_id: '',
                                            }));
                                            clearErrors('tahun_ajaran_id');
                                            clearErrors('semester_id');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="class-academic-year"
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

                                <Field
                                    data-invalid={Boolean(errors.semester_id)}
                                >
                                    <FieldLabel htmlFor="class-semester">
                                        Semester
                                    </FieldLabel>
                                    <Select
                                        value={data.semester_id}
                                        onValueChange={(value) => {
                                            setData('semester_id', value);
                                            clearErrors('semester_id');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="class-semester"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.semester_id,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih semester" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {filteredSemesters.map(
                                                    (semester) => (
                                                        <SelectItem
                                                            key={semester.id}
                                                            value={String(
                                                                semester.id,
                                                            )}
                                                        >
                                                            {
                                                                semester.jenis_label
                                                            }{' '}
                                                            (
                                                            {
                                                                semester.tahun_ajaran_nama
                                                            }
                                                            )
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.semester_id && (
                                        <FieldError>
                                            {errors.semester_id}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={Boolean(errors.kode_kelas)}
                                >
                                    <FieldLabel htmlFor="class-code">
                                        Kode Kelas
                                    </FieldLabel>
                                    <Input
                                        id="class-code"
                                        name="kode_kelas"
                                        type="text"
                                        value={data.kode_kelas}
                                        onChange={(event) => {
                                            setData(
                                                'kode_kelas',
                                                event.target.value,
                                            );
                                            clearErrors('kode_kelas');
                                        }}
                                        placeholder="Contoh: X-A"
                                        aria-invalid={Boolean(
                                            errors.kode_kelas,
                                        )}
                                    />
                                    {errors.kode_kelas && (
                                        <FieldError>
                                            {errors.kode_kelas}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(errors.nama_kelas)}
                                >
                                    <FieldLabel htmlFor="class-name">
                                        Nama Kelas
                                    </FieldLabel>
                                    <Input
                                        id="class-name"
                                        name="nama_kelas"
                                        type="text"
                                        value={data.nama_kelas}
                                        onChange={(event) => {
                                            setData(
                                                'nama_kelas',
                                                event.target.value,
                                            );
                                            clearErrors('nama_kelas');
                                        }}
                                        placeholder="Contoh: X-A"
                                        aria-invalid={Boolean(
                                            errors.nama_kelas,
                                        )}
                                    />
                                    {errors.nama_kelas && (
                                        <FieldError>
                                            {errors.nama_kelas}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field data-invalid={Boolean(errors.tingkat)}>
                                    <FieldLabel htmlFor="class-grade">
                                        Tingkat
                                    </FieldLabel>
                                    <Select
                                        value={data.tingkat}
                                        onValueChange={(value) => {
                                            setData('tingkat', value);
                                            clearErrors('tingkat');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="class-grade"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.tingkat,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih tingkat" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="X">
                                                    Kelas X
                                                </SelectItem>
                                                <SelectItem value="XI">
                                                    Kelas XI
                                                </SelectItem>
                                                <SelectItem value="XII">
                                                    Kelas XII
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.tingkat && (
                                        <FieldError>
                                            {errors.tingkat}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.jurusan)}>
                                    <FieldLabel htmlFor="class-major">
                                        Jurusan (opsional)
                                    </FieldLabel>
                                    <Input
                                        id="class-major"
                                        name="jurusan"
                                        type="text"
                                        value={data.jurusan}
                                        onChange={(event) => {
                                            setData(
                                                'jurusan',
                                                event.target.value,
                                            );
                                            clearErrors('jurusan');
                                        }}
                                        placeholder="IPA / IPS / Umum"
                                        aria-invalid={Boolean(errors.jurusan)}
                                    />
                                    {errors.jurusan && (
                                        <FieldError>
                                            {errors.jurusan}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.kapasitas)}>
                                    <FieldLabel htmlFor="class-capacity">
                                        Kapasitas
                                    </FieldLabel>
                                    <Input
                                        id="class-capacity"
                                        name="kapasitas"
                                        type="number"
                                        min={1}
                                        max={100}
                                        value={data.kapasitas}
                                        onChange={(event) => {
                                            setData(
                                                'kapasitas',
                                                event.target.value,
                                            );
                                            clearErrors('kapasitas');
                                        }}
                                        aria-invalid={Boolean(errors.kapasitas)}
                                    />
                                    {errors.kapasitas && (
                                        <FieldError>
                                            {errors.kapasitas}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={Boolean(errors.wali_kelas_id)}
                                >
                                    <FieldLabel htmlFor="class-homeroom">
                                        Wali Kelas (opsional)
                                    </FieldLabel>
                                    <Select
                                        value={data.wali_kelas_id || 'none'}
                                        onValueChange={(value) => {
                                            setData(
                                                'wali_kelas_id',
                                                value === 'none' ? '' : value,
                                            );
                                            clearErrors('wali_kelas_id');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="class-homeroom"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.wali_kelas_id,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih wali kelas" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="none">
                                                    Belum ditentukan
                                                </SelectItem>
                                                {teachers.map((teacher) => (
                                                    <SelectItem
                                                        key={teacher.id}
                                                        value={String(
                                                            teacher.id,
                                                        )}
                                                    >
                                                        {teacher.nama_lengkap}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.wali_kelas_id && (
                                        <FieldError>
                                            {errors.wali_kelas_id}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.is_aktif)}>
                                    <FieldLabel htmlFor="class-active">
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
                                            id="class-active"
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
                                  : 'Simpan Kelas'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
