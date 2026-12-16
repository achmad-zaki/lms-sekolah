import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storeMateri,
    update as updateMateri,
} from '@/actions/App/Http/Controllers/Admin/MateriController';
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
import type { MaterialRow, ScheduleAssignmentOption } from '@/types';

interface CreateMaterialModalProps {
    open: boolean;
    assignments: ScheduleAssignmentOption[];
    material?: MaterialRow | null;
    onClose: () => void;
}

interface MaterialFormData {
    pengajaran_id: string;
    judul: string;
    deskripsi: string;
    tipe: string;
    tautan_eksternal: string;
    urutan: string;
    is_dipublikasikan: boolean;
}

export function CreateMaterialModal({
    open,
    assignments,
    material = null,
    onClose,
}: CreateMaterialModalProps) {
    const isEditing = Boolean(material);

    const {
        data,
        setData,
        post,
        patch,
        processing,
        errors,
        clearErrors,
        reset,
    } = useForm<MaterialFormData>({
        pengajaran_id: material?.pengajaran_id
            ? String(material.pengajaran_id)
            : '',
        judul: material?.judul ?? '',
        deskripsi: material?.deskripsi ?? '',
        tipe: material?.tipe ?? 'dokumen',
        tautan_eksternal: material?.tautan_eksternal ?? '',
        urutan: material ? String(material.urutan) : '1',
        is_dipublikasikan: material?.is_dipublikasikan ?? true,
    });

    useEffect(() => {
        if (!open) {
            return;
        }

        setData({
            pengajaran_id: material?.pengajaran_id
                ? String(material.pengajaran_id)
                : '',
            judul: material?.judul ?? '',
            deskripsi: material?.deskripsi ?? '',
            tipe: material?.tipe ?? 'dokumen',
            tautan_eksternal: material?.tautan_eksternal ?? '',
            urutan: material ? String(material.urutan) : '1',
            is_dipublikasikan: material?.is_dipublikasikan ?? true,
        });
        clearErrors();
    }, [open, material, setData, clearErrors]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (material) {
            patch(updateMateri.url(material.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });

            return;
        }

        post(storeMateri.url(), {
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
                            ? 'Edit Materi Pembelajaran'
                            : 'Tambah Materi Pembelajaran'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui konten, tipe, atau status publikasi materi.'
                            : 'Tambahkan materi ajar untuk penugasan mengajar yang aktif.'}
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
                                <FieldLabel htmlFor="material-assignment">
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
                                        id="material-assignment"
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
                                <FieldLabel htmlFor="material-title">
                                    Judul Materi
                                </FieldLabel>
                                <Input
                                    id="material-title"
                                    name="judul"
                                    type="text"
                                    value={data.judul}
                                    onChange={(event) => {
                                        setData('judul', event.target.value);
                                        clearErrors('judul');
                                    }}
                                    placeholder="Contoh: Bab 1 - Persamaan Linear"
                                    aria-invalid={Boolean(errors.judul)}
                                />
                                {errors.judul && (
                                    <FieldError>{errors.judul}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field data-invalid={Boolean(errors.tipe)}>
                                    <FieldLabel htmlFor="material-type">
                                        Tipe
                                    </FieldLabel>
                                    <Select
                                        value={data.tipe}
                                        onValueChange={(value) => {
                                            setData('tipe', value);
                                            clearErrors('tipe');
                                        }}
                                    >
                                        <SelectTrigger
                                            id="material-type"
                                            className="w-full"
                                            aria-invalid={Boolean(errors.tipe)}
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="dokumen">
                                                    Dokumen
                                                </SelectItem>
                                                <SelectItem value="video">
                                                    Video
                                                </SelectItem>
                                                <SelectItem value="tautan">
                                                    Tautan
                                                </SelectItem>
                                                <SelectItem value="teks">
                                                    Teks
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    {errors.tipe && (
                                        <FieldError>{errors.tipe}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.urutan)}>
                                    <FieldLabel htmlFor="material-order">
                                        Urutan
                                    </FieldLabel>
                                    <Input
                                        id="material-order"
                                        name="urutan"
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
                                        aria-invalid={Boolean(errors.urutan)}
                                    />
                                    {errors.urutan && (
                                        <FieldError>{errors.urutan}</FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.is_dipublikasikan,
                                    )}
                                >
                                    <FieldLabel htmlFor="material-status">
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
                                            id="material-status"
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

                            <Field
                                data-invalid={Boolean(errors.tautan_eksternal)}
                            >
                                <FieldLabel htmlFor="material-link">
                                    Tautan Eksternal (opsional)
                                </FieldLabel>
                                <Input
                                    id="material-link"
                                    name="tautan_eksternal"
                                    type="url"
                                    value={data.tautan_eksternal}
                                    onChange={(event) => {
                                        setData(
                                            'tautan_eksternal',
                                            event.target.value,
                                        );
                                        clearErrors('tautan_eksternal');
                                    }}
                                    placeholder="https://..."
                                    aria-invalid={Boolean(
                                        errors.tautan_eksternal,
                                    )}
                                />
                                {errors.tautan_eksternal && (
                                    <FieldError>
                                        {errors.tautan_eksternal}
                                    </FieldError>
                                )}
                            </Field>

                            <Field data-invalid={Boolean(errors.deskripsi)}>
                                <FieldLabel htmlFor="material-description">
                                    Deskripsi (opsional)
                                </FieldLabel>
                                <Textarea
                                    id="material-description"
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
                                    placeholder="Ringkasan atau catatan materi"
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
                                  : 'Simpan Materi'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
