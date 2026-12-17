import { Head, useForm } from '@inertiajs/react';
import { RiCameraLine, RiUser3Line } from '@remixicon/react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { StudentLayout } from '@/layouts/student-layout';
import { update as updateProfile } from '@/routes/siswa/profil';

interface StudentProfileData {
    nama_lengkap: string;
    username: string;
    email: string;
    nis: string;
    nisn: string;
    jenis_kelamin: string;
    tempat_lahir: string;
    tanggal_lahir: string;
    alamat: string;
    no_telepon: string;
    nama_orang_tua: string;
    no_telepon_orang_tua: string;
    tahun_masuk: number | null;
    kelas_nama: string;
    wali_kelas: string;
    tahun_ajaran: string;
    semester: string;
    foto_profil_url: string | null;
}

export default function SiswaProfil({
    profile,
}: {
    profile: StudentProfileData;
}) {
    const { data, setData, post, processing, errors, clearErrors } = useForm<{
        email: string;
        tempat_lahir: string;
        tanggal_lahir: string;
        alamat: string;
        no_telepon: string;
        nama_orang_tua: string;
        no_telepon_orang_tua: string;
        foto_profil: File | null;
    }>({
        email: profile.email,
        tempat_lahir: profile.tempat_lahir,
        tanggal_lahir: profile.tanggal_lahir,
        alamat: profile.alamat,
        no_telepon: profile.no_telepon,
        nama_orang_tua: profile.nama_orang_tua,
        no_telepon_orang_tua: profile.no_telepon_orang_tua,
        foto_profil: null,
    });

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post(updateProfile.url(), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <StudentLayout title="Profil Saya" activeNav="profil">
            <Head title="Profil Saya" />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
                <section className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-4">
                    <div className="flex flex-col items-center text-center">
                        {profile.foto_profil_url ? (
                            <img
                                src={profile.foto_profil_url}
                                alt={profile.nama_lengkap}
                                className="size-24 rounded-full border-2 border-brand/30 object-cover"
                            />
                        ) : (
                            <span className="grid size-24 place-items-center rounded-full bg-brand-tint text-2xl font-bold text-brand-hover">
                                <RiUser3Line className="size-10" />
                            </span>
                        )}
                        <h2 className="mt-3 text-lg font-bold text-ink">
                            {profile.nama_lengkap}
                        </h2>
                        <p className="text-xs text-ink-muted tabular-nums">
                            NIS {profile.nis} · NISN {profile.nisn}
                        </p>
                    </div>

                    <dl className="mt-5 space-y-2.5 border-t border-border-subtle pt-4 text-xs">
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-ink-muted">Kelas Aktif</dt>
                            <dd className="font-semibold text-ink">
                                {profile.kelas_nama}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-ink-muted">Wali Kelas</dt>
                            <dd className="font-semibold text-ink">
                                {profile.wali_kelas}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-ink-muted">Tahun Ajaran</dt>
                            <dd className="font-semibold text-ink">
                                {profile.tahun_ajaran} ({profile.semester})
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-ink-muted">Jenis Kelamin</dt>
                            <dd className="font-semibold text-ink">
                                {profile.jenis_kelamin}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-ink-muted">Tahun Masuk</dt>
                            <dd className="font-semibold text-ink tabular-nums">
                                {profile.tahun_masuk ?? '-'}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5 lg:col-span-8">
                    <h2 className="text-base font-bold text-ink">
                        Ubah Informasi Pribadi &amp; Foto Profil
                    </h2>
                    <p className="mt-1 text-xs text-ink-muted">
                        Data akademik utama (NIS, NISN, dan kelas) dikelola oleh
                        admin sekolah.
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="mt-4 space-y-4"
                        noValidate
                    >
                        <FieldGroup className="gap-4">
                            <Field data-invalid={Boolean(errors.foto_profil)}>
                                <FieldLabel htmlFor="profil-photo">
                                    Foto Profil (JPG/PNG/WEBP, maks 2 MB)
                                </FieldLabel>
                                <div className="flex items-center gap-3">
                                    <RiCameraLine
                                        className="size-5 shrink-0 text-ink-muted"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="profil-photo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(event) => {
                                            setData(
                                                'foto_profil',
                                                event.target.files?.[0] ?? null,
                                            );
                                            clearErrors('foto_profil');
                                        }}
                                    />
                                </div>
                                {errors.foto_profil && (
                                    <FieldError>{errors.foto_profil}</FieldError>
                                )}
                            </Field>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field data-invalid={Boolean(errors.email)}>
                                    <FieldLabel htmlFor="profil-email">
                                        Email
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
                                    {errors.email && (
                                        <FieldError>{errors.email}</FieldError>
                                    )}
                                </Field>

                                <Field data-invalid={Boolean(errors.no_telepon)}>
                                    <FieldLabel htmlFor="profil-phone">
                                        Nomor Telepon
                                    </FieldLabel>
                                    <Input
                                        id="profil-phone"
                                        value={data.no_telepon}
                                        onChange={(event) => {
                                            setData(
                                                'no_telepon',
                                                event.target.value,
                                            );
                                            clearErrors('no_telepon');
                                        }}
                                    />
                                    {errors.no_telepon && (
                                        <FieldError>
                                            {errors.no_telepon}
                                        </FieldError>
                                    )}
                                </Field>

                                <Field
                                    data-invalid={Boolean(errors.tempat_lahir)}
                                >
                                    <FieldLabel htmlFor="profil-birthplace">
                                        Tempat Lahir
                                    </FieldLabel>
                                    <Input
                                        id="profil-birthplace"
                                        value={data.tempat_lahir}
                                        onChange={(event) => {
                                            setData(
                                                'tempat_lahir',
                                                event.target.value,
                                            );
                                            clearErrors('tempat_lahir');
                                        }}
                                    />
                                </Field>

                                <Field
                                    data-invalid={Boolean(errors.tanggal_lahir)}
                                >
                                    <FieldLabel htmlFor="profil-birthdate">
                                        Tanggal Lahir
                                    </FieldLabel>
                                    <Input
                                        id="profil-birthdate"
                                        type="date"
                                        value={data.tanggal_lahir}
                                        onChange={(event) => {
                                            setData(
                                                'tanggal_lahir',
                                                event.target.value,
                                            );
                                            clearErrors('tanggal_lahir');
                                        }}
                                    />
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.nama_orang_tua,
                                    )}
                                >
                                    <FieldLabel htmlFor="profil-parent">
                                        Nama Orang Tua / Wali
                                    </FieldLabel>
                                    <Input
                                        id="profil-parent"
                                        value={data.nama_orang_tua}
                                        onChange={(event) => {
                                            setData(
                                                'nama_orang_tua',
                                                event.target.value,
                                            );
                                            clearErrors('nama_orang_tua');
                                        }}
                                    />
                                </Field>

                                <Field
                                    data-invalid={Boolean(
                                        errors.no_telepon_orang_tua,
                                    )}
                                >
                                    <FieldLabel htmlFor="profil-parent-phone">
                                        Telepon Orang Tua / Wali
                                    </FieldLabel>
                                    <Input
                                        id="profil-parent-phone"
                                        value={data.no_telepon_orang_tua}
                                        onChange={(event) => {
                                            setData(
                                                'no_telepon_orang_tua',
                                                event.target.value,
                                            );
                                            clearErrors('no_telepon_orang_tua');
                                        }}
                                    />
                                </Field>
                            </div>

                            <Field data-invalid={Boolean(errors.alamat)}>
                                <FieldLabel htmlFor="profil-address">
                                    Alamat Lengkap
                                </FieldLabel>
                                <Textarea
                                    id="profil-address"
                                    rows={3}
                                    value={data.alamat}
                                    onChange={(event) => {
                                        setData('alamat', event.target.value);
                                        clearErrors('alamat');
                                    }}
                                />
                                {errors.alamat && (
                                    <FieldError>{errors.alamat}</FieldError>
                                )}
                            </Field>
                        </FieldGroup>

                        <div className="flex justify-end">
                            <Button type="submit" disabled={processing}>
                                {processing && (
                                    <Spinner data-icon="inline-start" />
                                )}
                                Simpan Perubahan Profil
                            </Button>
                        </div>
                    </form>
                </section>
            </div>
        </StudentLayout>
    );
}
