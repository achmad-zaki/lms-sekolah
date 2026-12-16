import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storeFasilitas,
    update as updateFasilitas,
} from '@/actions/App/Http/Controllers/Admin/FasilitasController';
import { ImageUploadField } from '@/components/lms/image-upload-field';
import { Button } from '@/components/ui/button';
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
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { FacilityRow } from '@/types';

interface CreateFacilityModalProps {
    open: boolean;
    facility?: FacilityRow | null;
    onClose: () => void;
}

interface FacilityFormData {
    _method?: 'patch';
    nama: string;
    kategori: string;
    deskripsi: string;
    path_gambar: string;
    gambar: File | null;
    kapasitas: string;
    urutan: string;
    is_aktif: boolean;
}

export function CreateFacilityModal({
    open,
    facility = null,
    onClose,
}: CreateFacilityModalProps) {
    const isEditing = Boolean(facility);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm<FacilityFormData>({
            _method: facility ? 'patch' : undefined,
            nama: facility?.nama ?? '',
            kategori: facility?.kategori ?? '',
            deskripsi: facility?.deskripsi ?? '',
            path_gambar: facility?.path_gambar ?? '',
            gambar: null,
            kapasitas: facility?.kapasitas ? String(facility.kapasitas) : '',
            urutan: facility ? String(facility.urutan) : '1',
            is_aktif: facility?.is_aktif ?? true,
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            _method: facility ? 'patch' : undefined,
            nama: facility?.nama ?? '',
            kategori: facility?.kategori ?? '',
            deskripsi: facility?.deskripsi ?? '',
            path_gambar: facility?.path_gambar ?? '',
            gambar: null,
            kapasitas: facility?.kapasitas ? String(facility.kapasitas) : '',
            urutan: facility ? String(facility.urutan) : '1',
            is_aktif: facility?.is_aktif ?? true,
        });
    }, [open, facility, clearErrors, setData]);

    const handleClose = () => {
        reset();
        clearErrors();
        onClose();
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                handleClose();
            },
        };

        if (isEditing && facility) {
            post(updateFasilitas.url(facility.id), options);
            return;
        }

        post(storeFasilitas.url(), options);
    };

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
                        {isEditing ? 'Edit Fasilitas' : 'Tambah Fasilitas'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui informasi sarana dan prasarana sekolah.'
                            : 'Tambahkan fasilitas baru yang tersedia di sekolah.'}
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
                                data-invalid={Boolean(errors.nama) || undefined}
                            >
                                <FieldLabel htmlFor="fasilitas-nama">
                                    Nama Fasilitas
                                </FieldLabel>
                                <Input
                                    id="fasilitas-nama"
                                    type="text"
                                    placeholder="Contoh: Laboratorium Komputer"
                                    value={data.nama}
                                    onChange={(event) => {
                                        setData('nama', event.target.value);
                                        clearErrors('nama');
                                    }}
                                />
                                <FieldError>{errors.nama}</FieldError>
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field
                                    data-invalid={
                                        Boolean(errors.kategori) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="fasilitas-kategori">
                                        Kategori
                                    </FieldLabel>
                                    <Input
                                        id="fasilitas-kategori"
                                        type="text"
                                        placeholder="Laboratorium"
                                        value={data.kategori}
                                        onChange={(event) => {
                                            setData(
                                                'kategori',
                                                event.target.value,
                                            );
                                            clearErrors('kategori');
                                        }}
                                    />
                                    <FieldError>{errors.kategori}</FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.kapasitas) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="fasilitas-kapasitas">
                                        Kapasitas
                                    </FieldLabel>
                                    <Input
                                        id="fasilitas-kapasitas"
                                        type="number"
                                        min={1}
                                        placeholder="40"
                                        value={data.kapasitas}
                                        onChange={(event) => {
                                            setData(
                                                'kapasitas',
                                                event.target.value,
                                            );
                                            clearErrors('kapasitas');
                                        }}
                                    />
                                    <FieldError>{errors.kapasitas}</FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.urutan) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="fasilitas-urutan">
                                        Urutan
                                    </FieldLabel>
                                    <Input
                                        id="fasilitas-urutan"
                                        type="number"
                                        min={1}
                                        value={data.urutan}
                                        onChange={(event) => {
                                            setData(
                                                'urutan',
                                                event.target.value,
                                            );
                                            clearErrors('urutan');
                                        }}
                                    />
                                    <FieldError>{errors.urutan}</FieldError>
                                </Field>
                            </div>

                            <ImageUploadField
                                label="Foto Fasilitas (Opsional)"
                                file={data.gambar}
                                existingPath={data.path_gambar}
                                error={errors.gambar || errors.path_gambar}
                                onFileChange={(file) => {
                                    setData('gambar', file);
                                    clearErrors('gambar');
                                }}
                                onClearExisting={() =>
                                    setData('path_gambar', '')
                                }
                            />

                            <Field
                                data-invalid={
                                    Boolean(errors.deskripsi) || undefined
                                }
                            >
                                <FieldLabel htmlFor="fasilitas-deskripsi">
                                    Deskripsi (Opsional)
                                </FieldLabel>
                                <Textarea
                                    id="fasilitas-deskripsi"
                                    rows={4}
                                    placeholder="Deskripsi kondisi dan kelengkapan fasilitas..."
                                    value={data.deskripsi}
                                    onChange={(event) => {
                                        setData(
                                            'deskripsi',
                                            event.target.value,
                                        );
                                        clearErrors('deskripsi');
                                    }}
                                />
                                <FieldError>{errors.deskripsi}</FieldError>
                            </Field>

                            <Field>
                                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                                    <Checkbox
                                        checked={data.is_aktif}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_aktif',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <span>Tampilkan fasilitas di website</span>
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
                            {isEditing
                                ? 'Simpan Perubahan'
                                : 'Simpan Fasilitas'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
