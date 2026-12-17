import { useForm } from '@inertiajs/react';
import {
    RiEyeCloseLine,
    RiEyeLine,
    RiRefreshLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import {
    store as storeGuru,
    update as updateGuru,
} from '@/actions/App/Http/Controllers/Admin/GuruController';
import { generateRandomPassword } from '@/components/lms/reset-account-password-modal';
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
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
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
import type { TeacherRow } from '@/types';

interface CreateTeacherModalProps {
    open: boolean;
    teacher?: TeacherRow | null;
    onClose: () => void;
}

interface TeacherFormData {
    nip: string;
    nuptk: string;
    nama_lengkap: string;
    jenis_kelamin: string;
    email: string;
    bidang_keahlian: string;
    pendidikan_terakhir: string;
    no_telepon: string;
    alamat: string;
    status_kepegawaian: string;
    is_aktif: boolean;
    password: string;
}

export function CreateTeacherModal({
    open,
    teacher = null,
    onClose,
}: CreateTeacherModalProps) {
    const isEditing = Boolean(teacher);
    const [showPassword, setShowPassword] = useState(false);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<TeacherFormData>({
        nip: teacher?.nip ?? '',
        nuptk: teacher?.nuptk ?? '',
        nama_lengkap: teacher?.nama_lengkap ?? '',
        jenis_kelamin: teacher?.jenis_kelamin ?? '',
        email: teacher?.email ?? '',
        bidang_keahlian: teacher?.bidang_keahlian ?? '',
        pendidikan_terakhir: teacher?.pendidikan_terakhir ?? '',
        no_telepon: teacher?.no_telepon ?? '',
        alamat: teacher?.alamat ?? '',
        status_kepegawaian: teacher?.status_kepegawaian ?? 'tetap_yayasan',
        is_aktif: teacher?.is_aktif ?? true,
        password: '',
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            nip: teacher?.nip ?? '',
            nuptk: teacher?.nuptk ?? '',
            nama_lengkap: teacher?.nama_lengkap ?? '',
            jenis_kelamin: teacher?.jenis_kelamin ?? '',
            email: teacher?.email ?? '',
            bidang_keahlian: teacher?.bidang_keahlian ?? '',
            pendidikan_terakhir: teacher?.pendidikan_terakhir ?? '',
            no_telepon: teacher?.no_telepon ?? '',
            alamat: teacher?.alamat ?? '',
            status_kepegawaian: teacher?.status_kepegawaian ?? 'tetap_yayasan',
            is_aktif: teacher?.is_aktif ?? true,
            password: '',
        });
        setShowPassword(false);
        clearErrors();
    }, [open, teacher, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (teacher) {
            patch(updateGuru.url(teacher.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeGuru.url(), {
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
                        {isEditing ? 'Edit Data Guru' : 'Tambah Guru Baru'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui data guru yang dipilih.'
                            : 'Lengkapi data guru untuk ditambahkan ke daftar pengajar.'}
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
                                <Field data-invalid={Boolean(errors.nip)}>
                                    <FieldLabel htmlFor="teacher-nip">
                                        NIP (opsional)
                                    </FieldLabel>
                                    <Input
                                        id="teacher-nip"
                                        name="nip"
                                        type="text"
                                        value={data.nip}
                                        onChange={(event) => {
                                            setData('nip', event.target.value);
                                            clearErrors('nip');
                                        }}
                                        placeholder="Contoh: 198507192010011002"
                                        aria-invalid={Boolean(errors.nip)}
                                    />
                                    {errors.nip && (
                                        <FieldError>{errors.nip}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.nuptk)}>
                                    <FieldLabel htmlFor="teacher-nuptk">
                                        NUPTK (opsional)
                                    </FieldLabel>
                                    <Input
                                        id="teacher-nuptk"
                                        name="nuptk"
                                        type="text"
                                        value={data.nuptk}
                                        onChange={(event) => {
                                            setData(
                                                'nuptk',
                                                event.target.value,
                                            );
                                            clearErrors('nuptk');
                                        }}
                                        placeholder="16 digit NUPTK"
                                        aria-invalid={Boolean(errors.nuptk)}
                                    />
                                    {errors.nuptk && (
                                        <FieldError>{errors.nuptk}</FieldError>
                                    )}
                                </Field>
                            </div>

                            <Field data-invalid={Boolean(errors.nama_lengkap)}>
                                <FieldLabel htmlFor="teacher-name">
                                    Nama Lengkap Guru
                                </FieldLabel>
                                <Input
                                    id="teacher-name"
                                    name="nama_lengkap"
                                    type="text"
                                    value={data.nama_lengkap}
                                    onChange={(event) => {
                                        setData(
                                            'nama_lengkap',
                                            event.target.value,
                                        );
                                        clearErrors('nama_lengkap');
                                    }}
                                    placeholder="Nama lengkap beserta gelar"
                                    aria-invalid={Boolean(errors.nama_lengkap)}
                                />
                                {errors.nama_lengkap && (
                                    <FieldError>
                                        {errors.nama_lengkap}
                                    </FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={Boolean(errors.jenis_kelamin)}
                                >
                                    <FieldLabel htmlFor="teacher-gender">
                                        Jenis Kelamin
                                    </FieldLabel>
                                    <Select
                                        value={data.jenis_kelamin}
                                        onValueChange={(value) => {
                                            setData('jenis_kelamin', value);
                                            clearErrors('jenis_kelamin');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="teacher-gender"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.jenis_kelamin,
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
                                    {errors.jenis_kelamin && (
                                        <FieldError>
                                            {errors.jenis_kelamin}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.email)}>
                                    <FieldLabel htmlFor="teacher-email">
                                        Email Guru (opsional)
                                    </FieldLabel>
                                    <Input
                                        id="teacher-email"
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
                                        placeholder="nama@guru.sekolah.sch.id"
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
                                        errors.bidang_keahlian,
                                    )}
                                >
                                    <FieldLabel htmlFor="teacher-expertise">
                                        Bidang Keahlian
                                    </FieldLabel>
                                    <Input
                                        id="teacher-expertise"
                                        name="bidang_keahlian"
                                        type="text"
                                        value={data.bidang_keahlian}
                                        onChange={(event) => {
                                            setData(
                                                'bidang_keahlian',
                                                event.target.value,
                                            );
                                            clearErrors('bidang_keahlian');
                                        }}
                                        placeholder="Contoh: Matematika"
                                        aria-invalid={Boolean(
                                            errors.bidang_keahlian,
                                        )}
                                    />
                                    {errors.bidang_keahlian && (
                                        <FieldError>
                                            {errors.bidang_keahlian}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.pendidikan_terakhir,
                                    )}
                                >
                                    <FieldLabel htmlFor="teacher-education">
                                        Pendidikan Terakhir
                                    </FieldLabel>
                                    <Input
                                        id="teacher-education"
                                        name="pendidikan_terakhir"
                                        type="text"
                                        value={data.pendidikan_terakhir}
                                        onChange={(event) => {
                                            setData(
                                                'pendidikan_terakhir',
                                                event.target.value,
                                            );
                                            clearErrors('pendidikan_terakhir');
                                        }}
                                        placeholder="Contoh: S1 Pendidikan"
                                        aria-invalid={Boolean(
                                            errors.pendidikan_terakhir,
                                        )}
                                    />
                                    {errors.pendidikan_terakhir && (
                                        <FieldError>
                                            {errors.pendidikan_terakhir}
                                        </FieldError>
                                    )}
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field
                                    data-invalid={Boolean(errors.no_telepon)}
                                >
                                    <FieldLabel htmlFor="teacher-phone">
                                        No. Telepon
                                    </FieldLabel>
                                    <Input
                                        id="teacher-phone"
                                        name="no_telepon"
                                        type="text"
                                        value={data.no_telepon}
                                        onChange={(event) => {
                                            setData(
                                                'no_telepon',
                                                event.target.value,
                                            );
                                            clearErrors('no_telepon');
                                        }}
                                        placeholder="08xxxxxxxxxx"
                                        aria-invalid={Boolean(
                                            errors.no_telepon,
                                        )}
                                    />
                                    {errors.no_telepon && (
                                        <FieldError>
                                            {errors.no_telepon}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.status_kepegawaian,
                                    )}
                                >
                                    <FieldLabel htmlFor="teacher-employment">
                                        Status Kepegawaian
                                    </FieldLabel>
                                    <Select
                                        value={data.status_kepegawaian}
                                        onValueChange={(value) => {
                                            setData(
                                                'status_kepegawaian',
                                                value,
                                            );
                                            clearErrors('status_kepegawaian');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="teacher-employment"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.status_kepegawaian,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="pns">
                                                    PNS
                                                </SelectItem>
                                                <SelectItem value="pppk">
                                                    PPPK
                                                </SelectItem>
                                                <SelectItem value="honorer">
                                                    Honorer
                                                </SelectItem>
                                                <SelectItem value="tetap_yayasan">
                                                    Tetap Yayasan
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.status_kepegawaian && (
                                        <FieldError>
                                            {errors.status_kepegawaian}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.is_aktif)}>
                                    <FieldLabel htmlFor="teacher-active">
                                        Status Aktif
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
                                            id="teacher-active"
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

                            <Field data-invalid={Boolean(errors.alamat)}>
                                <FieldLabel htmlFor="teacher-address">
                                    Alamat (opsional)
                                </FieldLabel>
                                <Textarea
                                    id="teacher-address"
                                    name="alamat"
                                    rows={2}
                                    value={data.alamat}
                                    onChange={(event) => {
                                        setData('alamat', event.target.value);
                                        clearErrors('alamat');
                                    }}
                                    placeholder="Alamat tempat tinggal guru"
                                    aria-invalid={Boolean(errors.alamat)}
                                />
                                {errors.alamat && (
                                    <FieldError>{errors.alamat}</FieldError>
                                )}
                            </Field>

                            {!isEditing && (
                                <Field data-invalid={Boolean(errors.password)}>
                                    <div className="flex items-center justify-between gap-2">
                                        <FieldLabel htmlFor="teacher-password">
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
                                            id="teacher-password"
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
                                        Username login menggunakan NIP atau
                                        dibuat otomatis jika NIP kosong.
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
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner data-icon="inline-start" />}
                            {processing
                                ? 'Menyimpan...'
                                : isEditing
                                  ? 'Simpan Perubahan'
                                  : 'Simpan Guru'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
