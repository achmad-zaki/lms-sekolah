import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useEffect } from 'react';
import {
    store as storePrestasi,
    update as updatePrestasi,
} from '@/actions/App/Http/Controllers/Admin/PrestasiController';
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
import type {
    AchievementLevelOption,
    AchievementLevelValue,
    AchievementRow,
} from '@/types';

interface CreateAchievementModalProps {
    open: boolean;
    levelOptions: AchievementLevelOption[];
    achievement?: AchievementRow | null;
    onClose: () => void;
}

interface AchievementFormData {
    _method?: 'patch';
    judul: string;
    kategori: string;
    tingkat: AchievementLevelValue;
    peringkat: string;
    nama_peraih: string;
    tahun: string;
    deskripsi: string;
    path_gambar: string;
    gambar: File | null;
    is_dipublikasikan: boolean;
}

export function CreateAchievementModal({
    open,
    levelOptions,
    achievement = null,
    onClose,
}: CreateAchievementModalProps) {
    const isEditing = Boolean(achievement);

    const { data, setData, post, processing, errors, clearErrors, reset } =
        useForm<AchievementFormData>({
            _method: achievement ? 'patch' : undefined,
            judul: achievement?.judul ?? '',
            kategori: achievement?.kategori ?? '',
            tingkat: achievement?.tingkat ?? 'kota',
            peringkat: achievement?.peringkat ?? '',
            nama_peraih: achievement?.nama_peraih ?? '',
            tahun: achievement
                ? String(achievement.tahun)
                : String(new Date().getFullYear()),
            deskripsi: achievement?.deskripsi ?? '',
            path_gambar: achievement?.path_gambar ?? '',
            gambar: null,
            is_dipublikasikan: achievement?.is_dipublikasikan ?? true,
        });

    useEffect(() => {
        if (!open) {
            return;
        }

        clearErrors();
        setData({
            _method: achievement ? 'patch' : undefined,
            judul: achievement?.judul ?? '',
            kategori: achievement?.kategori ?? '',
            tingkat: achievement?.tingkat ?? 'kota',
            peringkat: achievement?.peringkat ?? '',
            nama_peraih: achievement?.nama_peraih ?? '',
            tahun: achievement
                ? String(achievement.tahun)
                : String(new Date().getFullYear()),
            deskripsi: achievement?.deskripsi ?? '',
            path_gambar: achievement?.path_gambar ?? '',
            gambar: null,
            is_dipublikasikan: achievement?.is_dipublikasikan ?? true,
        });
    }, [open, achievement, clearErrors, setData]);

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

        if (isEditing && achievement) {
            post(updatePrestasi.url(achievement.id), options);
            return;
        }

        post(storePrestasi.url(), options);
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
                        {isEditing ? 'Edit Prestasi' : 'Tambah Prestasi'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Perbarui data penghargaan atau capaian prestasi sekolah.'
                            : 'Catat prestasi siswa, guru, atau sekolah untuk ditampilkan di website.'}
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
                                data-invalid={
                                    Boolean(errors.judul) || undefined
                                }
                            >
                                <FieldLabel htmlFor="prestasi-judul">
                                    Judul Prestasi
                                </FieldLabel>
                                <Input
                                    id="prestasi-judul"
                                    type="text"
                                    placeholder="Contoh: Olimpiade Sains Nasional Matematika"
                                    value={data.judul}
                                    onChange={(event) => {
                                        setData('judul', event.target.value);
                                        clearErrors('judul');
                                    }}
                                />
                                <FieldError>{errors.judul}</FieldError>
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={
                                        Boolean(errors.nama_peraih) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="prestasi-peraih">
                                        Nama Peraih
                                    </FieldLabel>
                                    <Input
                                        id="prestasi-peraih"
                                        type="text"
                                        placeholder="Contoh: Aulia Rahman / Tim Futsal"
                                        value={data.nama_peraih}
                                        onChange={(event) => {
                                            setData(
                                                'nama_peraih',
                                                event.target.value,
                                            );
                                            clearErrors('nama_peraih');
                                        }}
                                    />
                                    <FieldError>
                                        {errors.nama_peraih}
                                    </FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.peringkat) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="prestasi-peringkat">
                                        Peringkat / Medali
                                    </FieldLabel>
                                    <Input
                                        id="prestasi-peringkat"
                                        type="text"
                                        placeholder="Contoh: Juara 1 / Medali Emas"
                                        value={data.peringkat}
                                        onChange={(event) => {
                                            setData(
                                                'peringkat',
                                                event.target.value,
                                            );
                                            clearErrors('peringkat');
                                        }}
                                    />
                                    <FieldError>{errors.peringkat}</FieldError>
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Field
                                    data-invalid={
                                        Boolean(errors.tingkat) || undefined
                                    }
                                >
                                    <FieldLabel>Tingkat</FieldLabel>
                                    <Select
                                        value={data.tingkat}
                                        onValueChange={(value) => {
                                            setData(
                                                'tingkat',
                                                value as AchievementLevelValue,
                                            );
                                            clearErrors('tingkat');
                                        }}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                {levelOptions.map((option) => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                    <FieldError>{errors.tingkat}</FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.kategori) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="prestasi-kategori">
                                        Kategori
                                    </FieldLabel>
                                    <Input
                                        id="prestasi-kategori"
                                        type="text"
                                        placeholder="Akademik / Olahraga"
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
                                        Boolean(errors.tahun) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="prestasi-tahun">
                                        Tahun
                                    </FieldLabel>
                                    <Input
                                        id="prestasi-tahun"
                                        type="number"
                                        min={1950}
                                        max={2100}
                                        value={data.tahun}
                                        onChange={(event) => {
                                            setData(
                                                'tahun',
                                                event.target.value,
                                            );
                                            clearErrors('tahun');
                                        }}
                                    />
                                    <FieldError>{errors.tahun}</FieldError>
                                </Field>
                            </div>

                            <ImageUploadField
                                label="Foto Dokumentasi / Piala (Opsional)"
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
                                <FieldLabel htmlFor="prestasi-deskripsi">
                                    Deskripsi (Opsional)
                                </FieldLabel>
                                <Textarea
                                    id="prestasi-deskripsi"
                                    rows={3}
                                    placeholder="Keterangan tambahan lomba atau kejuaraan..."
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
                                        checked={data.is_dipublikasikan}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'is_dipublikasikan',
                                                Boolean(checked),
                                            )
                                        }
                                    />
                                    <span>
                                        Publikasikan prestasi ke website
                                    </span>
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
                            {isEditing ? 'Simpan Perubahan' : 'Simpan Prestasi'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
