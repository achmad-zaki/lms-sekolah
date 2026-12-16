import { Form, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { kehadiran, store } from '@/routes/guru/absensi';
import { show } from '@/routes/guru/kelas';

export type Session = { id: number; tanggal: string; pertemuan_ke: number };
export type AttendanceForm = {
    session: number;
    students: { id: number; nama_lengkap: string }[];
    records: Record<number, { status: string; keterangan: string | null }>;
    options: { value: string; label: string }[];
};

export function Attendance({
    classroom,
    sessions,
    attendanceForm,
}: {
    classroom: number;
    sessions: Session[];
    attendanceForm: AttendanceForm | null;
}) {
    return (
        <section className="space-y-3">
            <h2 className="text-lg font-semibold">Absensi kelas</h2>
            <Form
                {...store.form()}
                resetOnSuccess
                className="space-y-3 rounded-xl border bg-card p-4"
            >
                {({ errors, processing }) => (
                    <>
                        <input
                            type="hidden"
                            name="pengajaran_id"
                            value={classroom}
                        />
                        <input type="hidden" name="is_terbuka" value="1" />
                        <label className="block">
                            Tanggal pertemuan
                            <Input name="tanggal" type="date" required />
                        </label>
                        <FieldError>{errors.tanggal}</FieldError>
                        <label className="block">
                            Pertemuan ke
                            <Input
                                name="pertemuan_ke"
                                type="number"
                                min={1}
                                max={500}
                                required
                            />
                        </label>
                        <FieldError>{errors.pertemuan_ke}</FieldError>
                        <Button disabled={processing}>Buat sesi absensi</Button>
                    </>
                )}
            </Form>
            <ul className="flex flex-wrap gap-3">
                {sessions.map((session) => (
                    <li key={session.id}>
                        <Link
                            href={show.url(classroom, {
                                query: { session: session.id },
                            })}
                            aria-current={
                                session.id === attendanceForm?.session
                                    ? 'true'
                                    : undefined
                            }
                            className="inline-flex min-h-11 items-center rounded border px-3 underline"
                        >
                            {session.tanggal.slice(0, 10)} · Pertemuan{' '}
                            {session.pertemuan_ke}
                        </Link>
                    </li>
                ))}
            </ul>
            {attendanceForm && attendanceForm.students.length === 0 && (
                <p>Tidak ada siswa aktif pada sesi ini.</p>
            )}
            {attendanceForm && attendanceForm.students.length > 0 && (
                <Form
                    key={attendanceForm.session}
                    {...kehadiran.form(attendanceForm.session)}
                    className="space-y-3 rounded-xl border bg-card p-4"
                >
                    {({ errors, processing }) => (
                        <>
                            {attendanceForm.students.map((student, i) => (
                                <fieldset
                                    key={student.id}
                                    className="space-y-2 border-t pt-2"
                                >
                                    <legend className="font-semibold">
                                        {student.nama_lengkap}
                                    </legend>
                                    <input
                                        type="hidden"
                                        name={`records[${i}][siswa_id]`}
                                        value={student.id}
                                    />
                                    <label className="block">
                                        Kehadiran
                                        <select
                                            name={`records[${i}][status]`}
                                            defaultValue={
                                                attendanceForm.records[
                                                    student.id
                                                ]?.status ?? ''
                                            }
                                            className="ml-2 min-h-11 rounded border px-3"
                                            required
                                        >
                                            <option value="">
                                                Pilih status
                                            </option>
                                            {attendanceForm.options.map(
                                                (item) => (
                                                    <option
                                                        value={item.value}
                                                        key={item.value}
                                                    >
                                                        {item.label}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                    </label>
                                    <label className="block">
                                        Catatan
                                        <Input
                                            name={`records[${i}][keterangan]`}
                                            maxLength={500}
                                            defaultValue={
                                                attendanceForm.records[
                                                    student.id
                                                ]?.keterangan ?? ''
                                            }
                                        />
                                    </label>
                                </fieldset>
                            ))}
                            {Object.entries(errors).map(([field, error]) => (
                                <FieldError key={field}>{error}</FieldError>
                            ))}
                            <Button disabled={processing}>
                                Simpan kehadiran
                            </Button>
                        </>
                    )}
                </Form>
            )}
        </section>
    );
}
