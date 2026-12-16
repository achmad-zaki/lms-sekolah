import { Head, useForm } from '@inertiajs/react';
import {
    RiBuilding2Line,
    RiMapPinLine,
    RiSaveLine,
    RiUserStarLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { update as updateProfilSekolah } from '@/actions/App/Http/Controllers/Admin/ProfilSekolahController';
import { ImageUploadField } from '@/components/lms/image-upload-field';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { LmsLayout } from '@/layouts/lms-layout';
import type { SchoolProfileData } from '@/types';

interface SchoolProfileIndexProps {
    profile: SchoolProfileData;
}

export default function SchoolProfileIndex({
    profile,
}: SchoolProfileIndexProps) {
    const { data, setData, post, processing, errors, clearErrors } = useForm<{
        _method: 'put';
        nama_sekolah: string;
        npsn: string;
        akreditasi: string;
        visi: string;
        misi: string;
        sejarah: string;
        sambutan_kepala_sekolah: string;
        nama_kepala_sekolah: string;
        path_foto_kepala_sekolah: string;
        foto_kepala_sekolah: File | null;
        path_logo: string;
        logo: File | null;
        alamat: string;
        telepon: string;
        email: string;
        jam_operasional: string;
    }>({
        _method: 'put',
        nama_sekolah: profile.nama_sekolah,
        npsn: profile.npsn,
        akreditasi: profile.akreditasi,
        visi: profile.visi,
        misi: profile.misi,
        sejarah: profile.sejarah,
        sambutan_kepala_sekolah: profile.sambutan_kepala_sekolah,
        nama_kepala_sekolah: profile.nama_kepala_sekolah,
        path_foto_kepala_sekolah: profile.path_foto_kepala_sekolah,
        foto_kepala_sekolah: null,
        path_logo: profile.path_logo,
        logo: null,
        alamat: profile.alamat,
        telepon: profile.telepon,
        email: profile.email,
        jam_operasional: profile.jam_operasional,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(updateProfilSekolah.url(), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <LmsLayout
            title="Profil Sekolah"
            activeNav="profil-sekolah"
            semester="genap"
        >
            <Head title="Profil Sekolah" />

            <form
                noValidate
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
            >
                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover"
                            >
                                <RiBuilding2Line className="size-5" />
                            </span>
                            <div>
                                <h2 className="text-base font-semibold tracking-tight text-ink">
                                    Identitas Sekolah
                                </h2>
                                <p className="text-xs text-ink-muted">
                                    {profile.updated_at
                                        ? `Terakhir diperbarui: ${profile.updated_at}`
                                        : 'Lengkapi informasi profil utama sekolah untuk website publik.'}
                                </p>
                            </div>
                        </div>

                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <Spinner className="mr-2 size-4" />
                            ) : (
                                <RiSaveLine data-icon="inline-start" />
                            )}
                            Simpan Profil
                        </Button>
                    </div>

                    <FieldGroup className="gap-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                            <div className="md:col-span-6">
                                <Field
                                    data-invalid={
                                        Boolean(errors.nama_sekolah) ||
                                        undefined
                                    }
                                >
                                    <FieldLabel htmlFor="profil-nama">
                                        Nama Sekolah
                                    </FieldLabel>
                                    <Input
                                        id="profil-nama"
                                        type="text"
                                        value={data.nama_sekolah}
                                        onChange={(event) => {
                                            setData(
                                                'nama_sekolah',
                                                event.target.value,
                                            );
                                            clearErrors('nama_sekolah');
                                        }}
                                    />
                                    <FieldError>
                                        {errors.nama_sekolah}
                                    </FieldError>
                                </Field>
                            </div>

                            <div className="md:col-span-3">
                                <Field
                                    data-invalid={
                                        Boolean(errors.npsn) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="profil-npsn">
                                        NPSN
                                    </FieldLabel>
                                    <Input
                                        id="profil-npsn"
                                        type="text"
                                        value={data.npsn}
                                        onChange={(event) => {
                                            setData('npsn', event.target.value);
                                            clearErrors('npsn');
                                        }}
                                    />
                                    <FieldError>{errors.npsn}</FieldError>
                                </Field>
                            </div>

                            <div className="md:col-span-3">
                                <Field
                                    data-invalid={
                                        Boolean(errors.akreditasi) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="profil-akreditasi">
                                        Akreditasi
                                    </FieldLabel>
                                    <Input
                                        id="profil-akreditasi"
                                        type="text"
                                        placeholder="Contoh: A"
                                        value={data.akreditasi}
                                        onChange={(event) => {
                                            setData(
                                                'akreditasi',
                                                event.target.value,
                                            );
                                            clearErrors('akreditasi');
                                        }}
                                    />
                                    <FieldError>{errors.akreditasi}</FieldError>
                                </Field>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Field
                                data-invalid={Boolean(errors.visi) || undefined}
                            >
                                <FieldLabel htmlFor="profil-visi">
                                    Visi Sekolah
                                </FieldLabel>
                                <Textarea
                                    id="profil-visi"
                                    rows={3}
                                    value={data.visi}
                                    onChange={(event) => {
                                        setData('visi', event.target.value);
                                        clearErrors('visi');
                                    }}
                                />
                                <FieldError>{errors.visi}</FieldError>
                            </Field>

                            <Field
                                data-invalid={Boolean(errors.misi) || undefined}
                            >
                                <FieldLabel htmlFor="profil-misi">
                                    Misi Sekolah
                                </FieldLabel>
                                <Textarea
                                    id="profil-misi"
                                    rows={3}
                                    value={data.misi}
                                    onChange={(event) => {
                                        setData('misi', event.target.value);
                                        clearErrors('misi');
                                    }}
                                />
                                <FieldError>{errors.misi}</FieldError>
                            </Field>
                        </div>

                        <Field
                            data-invalid={Boolean(errors.sejarah) || undefined}
                        >
                            <FieldLabel htmlFor="profil-sejarah">
                                Sejarah Singkat
                            </FieldLabel>
                            <Textarea
                                id="profil-sejarah"
                                rows={3}
                                value={data.sejarah}
                                onChange={(event) => {
                                    setData('sejarah', event.target.value);
                                    clearErrors('sejarah');
                                }}
                            />
                            <FieldError>{errors.sejarah}</FieldError>
                        </Field>
                    </FieldGroup>
                </section>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="mb-4 flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                            >
                                <RiUserStarLine className="size-4" />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold text-ink">
                                    Kepala Sekolah & Logo
                                </h3>
                                <p className="text-xs text-ink-muted">
                                    Informasi pimpinan sekolah dan aset gambar.
                                </p>
                            </div>
                        </div>

                        <FieldGroup className="gap-4">
                            <Field
                                data-invalid={
                                    Boolean(errors.nama_kepala_sekolah) ||
                                    undefined
                                }
                            >
                                <FieldLabel htmlFor="profil-kepsek">
                                    Nama Kepala Sekolah
                                </FieldLabel>
                                <Input
                                    id="profil-kepsek"
                                    type="text"
                                    value={data.nama_kepala_sekolah}
                                    onChange={(event) => {
                                        setData(
                                            'nama_kepala_sekolah',
                                            event.target.value,
                                        );
                                        clearErrors('nama_kepala_sekolah');
                                    }}
                                />
                                <FieldError>
                                    {errors.nama_kepala_sekolah}
                                </FieldError>
                            </Field>

                            <Field
                                data-invalid={
                                    Boolean(errors.sambutan_kepala_sekolah) ||
                                    undefined
                                }
                            >
                                <FieldLabel htmlFor="profil-sambutan">
                                    Sambutan Kepala Sekolah
                                </FieldLabel>
                                <Textarea
                                    id="profil-sambutan"
                                    rows={3}
                                    value={data.sambutan_kepala_sekolah}
                                    onChange={(event) => {
                                        setData(
                                            'sambutan_kepala_sekolah',
                                            event.target.value,
                                        );
                                        clearErrors('sambutan_kepala_sekolah');
                                    }}
                                />
                                <FieldError>
                                    {errors.sambutan_kepala_sekolah}
                                </FieldError>
                            </Field>

                            <div className="grid grid-cols-1 gap-4">
                                <ImageUploadField
                                    label="Foto Kepala Sekolah"
                                    file={data.foto_kepala_sekolah}
                                    existingPath={data.path_foto_kepala_sekolah}
                                    error={
                                        errors.foto_kepala_sekolah ||
                                        errors.path_foto_kepala_sekolah
                                    }
                                    onFileChange={(file) => {
                                        setData('foto_kepala_sekolah', file);
                                        clearErrors('foto_kepala_sekolah');
                                    }}
                                    onClearExisting={() =>
                                        setData('path_foto_kepala_sekolah', '')
                                    }
                                />

                                <ImageUploadField
                                    label="Logo Sekolah"
                                    file={data.logo}
                                    existingPath={data.path_logo}
                                    error={errors.logo || errors.path_logo}
                                    onFileChange={(file) => {
                                        setData('logo', file);
                                        clearErrors('logo');
                                    }}
                                    onClearExisting={() =>
                                        setData('path_logo', '')
                                    }
                                />
                            </div>
                        </FieldGroup>
                    </section>

                    <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                        <div className="mb-4 flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                            >
                                <RiMapPinLine className="size-4" />
                            </span>
                            <div>
                                <h3 className="text-sm font-semibold text-ink">
                                    Kontak & Jam Operasional
                                </h3>
                                <p className="text-xs text-ink-muted">
                                    Alamat resmi dan kanal komunikasi sekolah.
                                </p>
                            </div>
                        </div>

                        <FieldGroup className="gap-4">
                            <Field
                                data-invalid={
                                    Boolean(errors.alamat) || undefined
                                }
                            >
                                <FieldLabel htmlFor="profil-alamat">
                                    Alamat Lengkap
                                </FieldLabel>
                                <Textarea
                                    id="profil-alamat"
                                    rows={3}
                                    value={data.alamat}
                                    onChange={(event) => {
                                        setData('alamat', event.target.value);
                                        clearErrors('alamat');
                                    }}
                                />
                                <FieldError>{errors.alamat}</FieldError>
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field
                                    data-invalid={
                                        Boolean(errors.telepon) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="profil-telepon">
                                        Nomor Telepon
                                    </FieldLabel>
                                    <Input
                                        id="profil-telepon"
                                        type="text"
                                        value={data.telepon}
                                        onChange={(event) => {
                                            setData(
                                                'telepon',
                                                event.target.value,
                                            );
                                            clearErrors('telepon');
                                        }}
                                    />
                                    <FieldError>{errors.telepon}</FieldError>
                                </Field>

                                <Field
                                    data-invalid={
                                        Boolean(errors.email) || undefined
                                    }
                                >
                                    <FieldLabel htmlFor="profil-email">
                                        Email Sekolah
                                    </FieldLabel>
                                    <Input
                                        id="profil-email"
                                        type="email"
                                        value={data.email}
                                        onChange={(event) => {
                                            setData(
                                                'email',
                                                event.target.value,
                                            );
                                            clearErrors('email');
                                        }}
                                    />
                                    <FieldError>{errors.email}</FieldError>
                                </Field>
                            </div>

                            <Field
                                data-invalid={
                                    Boolean(errors.jam_operasional) || undefined
                                }
                            >
                                <FieldLabel htmlFor="profil-jam">
                                    Jam Operasional
                                </FieldLabel>
                                <Input
                                    id="profil-jam"
                                    type="text"
                                    placeholder="Senin - Jumat, 07.00 - 15.30 WIB"
                                    value={data.jam_operasional}
                                    onChange={(event) => {
                                        setData(
                                            'jam_operasional',
                                            event.target.value,
                                        );
                                        clearErrors('jam_operasional');
                                    }}
                                />
                                <FieldError>
                                    {errors.jam_operasional}
                                </FieldError>
                            </Field>
                        </FieldGroup>
                    </section>
                </div>
            </form>
        </LmsLayout>
    );
}
