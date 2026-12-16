import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storeSubject,
    update as updateSubject,
} from '@/actions/App/Http/Controllers/Admin/MataPelajaranController';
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
import { Textarea } from '@/components/ui/textarea';
import type { SubjectRow } from '@/types';

interface CreateSubjectModalProps {
    open: boolean;
    subject?: SubjectRow | null;
    onClose: () => void;
}

interface SubjectFormData {
    kode_mapel: string;
    nama_mapel: string;
    kelompok: string;
    kkm: string;
    deskripsi: string;
    is_aktif: boolean;
}

export function CreateSubjectModal({
    open,
    subject = null,
    onClose,
}: CreateSubjectModalProps) {
    const isEditing = Boolean(subject);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<SubjectFormData>({
        kode_mapel: subject?.kode_mapel ?? '',
        nama_mapel: subject?.nama_mapel ?? '',
        kelompok: subject?.kelompok ?? 'umum',
        kkm: subject ? String(subject.kkm) : '75',
        deskripsi: subject?.deskripsi ?? '',
        is_aktif: subject?.is_aktif ?? true,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            kode_mapel: subject?.kode_mapel ?? '',
            nama_mapel: subject?.nama_mapel ?? '',
            kelompok: subject?.kelompok ?? 'umum',
            kkm: subject ? String(subject.kkm) : '75',
            deskripsi: subject?.deskripsi ?? '',
            is_aktif: subject?.is_aktif ?? true,
        });
        clearErrors();
    }, [open, subject, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (subject) {
            patch(updateSubject.url(subject.id), {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
            });

            return;
        }

        post(storeSubject.url(), {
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
                            ? 'Edit Mata Pelajaran'
                            : 'Tambah Mata Pelajaran'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui data mata pelajaran yang dipilih.'
                            : 'Lengkapi data mata pelajaran untuk kurikulum sekolah.'}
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
                                    data-invalid={Boolean(errors.kode_mapel)}
                                >
                                    <FieldLabel htmlFor="subject-code">
                                        Kode Mapel
                                    </FieldLabel>
                                    <Input
                                        id="subject-code"
                                        name="kode_mapel"
                                        type="text"
                                        value={data.kode_mapel}
                                        onChange={(event) => {
                                            setData(
                                                'kode_mapel',
                                                event.target.value,
                                            );
                                            clearErrors('kode_mapel');
                                        }}
                                        placeholder="Contoh: MTK-01"
                                        aria-invalid={Boolean(
                                            errors.kode_mapel,
                                        )}
                                    />
                                    {errors.kode_mapel && (
                                        <FieldError>
                                            {errors.kode_mapel}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.kkm)}>
                                    <FieldLabel htmlFor="subject-kkm">
                                        KKM (0 - 100)
                                    </FieldLabel>
                                    <Input
                                        id="subject-kkm"
                                        name="kkm"
                                        type="number"
                                        min={0}
                                        max={100}
                                        value={data.kkm}
                                        onChange={(event) => {
                                            setData('kkm', event.target.value);
                                            clearErrors('kkm');
                                        }}
                                        placeholder="75"
                                        aria-invalid={Boolean(errors.kkm)}
                                    />
                                    {errors.kkm && (
                                        <FieldError>{errors.kkm}</FieldError>
                                    )}
                                </Field>
                            </div>

                            <Field data-invalid={Boolean(errors.nama_mapel)}>
                                <FieldLabel htmlFor="subject-name">
                                    Nama Mata Pelajaran
                                </FieldLabel>
                                <Input
                                    id="subject-name"
                                    name="nama_mapel"
                                    type="text"
                                    value={data.nama_mapel}
                                    onChange={(event) => {
                                        setData(
                                            'nama_mapel',
                                            event.target.value,
                                        );
                                        clearErrors('nama_mapel');
                                    }}
                                    placeholder="Contoh: Matematika Wajib"
                                    aria-invalid={Boolean(errors.nama_mapel)}
                                />
                                {errors.nama_mapel && (
                                    <FieldError>{errors.nama_mapel}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.kelompok)}>
                                    <FieldLabel htmlFor="subject-group">
                                        Kelompok
                                    </FieldLabel>
                                    <Select
                                        value={data.kelompok}
                                        onValueChange={(value) => {
                                            setData('kelompok', value);
                                            clearErrors('kelompok');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="subject-group"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.kelompok,
                                            )}
                                        >
                                            <SelectValue placeholder="Pilih kelompok" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="umum">
                                                    Umum
                                                </SelectItem>
                                                <SelectItem value="peminatan">
                                                    Peminatan
                                                </SelectItem>
                                                <SelectItem value="muatan_lokal">
                                                    Muatan Lokal
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.kelompok && (
                                        <FieldError>
                                            {errors.kelompok}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.is_aktif)}>
                                    <FieldLabel htmlFor="subject-active">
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
                                            id="subject-active"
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

                            <Field data-invalid={Boolean(errors.deskripsi)}>
                                <FieldLabel htmlFor="subject-description">
                                    Deskripsi (opsional)
                                </FieldLabel>
                                <Textarea
                                    id="subject-description"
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
                                    placeholder="Ringkasan materi atau ruang lingkup mata pelajaran"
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
                                  : 'Simpan Mapel'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
