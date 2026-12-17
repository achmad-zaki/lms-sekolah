import { Form, Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    StudentClassroom,
    type StudentClassroomProps,
} from '@/components/portal/student-classroom';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { dashboard as guruDashboard } from '@/routes/guru';
import { store as publishQuiz } from '@/routes/guru/kuis';
import { store as publishMaterial } from '@/routes/guru/materi';
import { update } from '@/routes/guru/pengumpulan-tugas';
import { store as publishTask } from '@/routes/guru/tugas';
import { dashboard as siswaDashboard } from '@/routes/siswa';
import { store as startQuiz } from '@/routes/siswa/pengerjaan-kuis';
import { store as submitAnswer } from '@/routes/siswa/pengumpulan-tugas';
import type { Teaching } from './index';
import { Attendance } from './attendance';
import type { AttendanceForm, Session } from './attendance';

type Submission = {
    id: number;
    siswa?: { nama_lengkap: string };
    catatan_siswa: string | null;
    nilai: string | null;
    umpan_balik: string | null;
};

function QuizForm({ classroom }: { classroom: number }) {
    const [count, setCount] = useState(1);
    const choices = ['A', 'B', 'C', 'D'];

    return (
        <Form
            {...publishQuiz.form(classroom)}
            resetOnSuccess
            onSuccess={() => setCount(1)}
            className="space-y-3 rounded-xl border bg-card p-4"
        >
            {({ errors, processing }) => (
                <>
                    <label className="block">
                        Judul kuis
                        <Input name="judul" required maxLength={255} />
                    </label>
                    <label className="block">
                        Durasi (menit)
                        <Input
                            name="durasi_menit"
                            defaultValue="15"
                            type="number"
                            min="1"
                            max="180"
                            required
                        />
                    </label>
                    {Array.from({ length: count }, (_, index) => (
                        <fieldset
                            key={index}
                            className="space-y-2 rounded-xl border p-3"
                        >
                            <legend className="font-semibold">
                                Soal {index + 1}
                            </legend>
                            <label className="block">
                                Pertanyaan
                                <Textarea
                                    name={`questions[${index}][pertanyaan]`}
                                    required
                                    maxLength={2000}
                                />
                            </label>
                            {choices.map((choice, i) => (
                                <label className="block" key={choice}>
                                    Pilihan {choice}
                                    <Input
                                        name={`questions[${index}][choices][${i}]`}
                                        required
                                        maxLength={500}
                                    />
                                </label>
                            ))}
                            <label className="block">
                                Kunci jawaban
                                <select
                                    name={`questions[${index}][correct]`}
                                    className="ml-2 min-h-11 rounded border px-3"
                                    defaultValue=""
                                    required
                                >
                                    <option value="">Pilih jawaban</option>
                                    {choices.map((choice, i) => (
                                        <option key={choice} value={i}>
                                            {choice}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </fieldset>
                    ))}
                    {Object.entries(errors).map(([field, error]) => (
                        <FieldError key={field}>{error}</FieldError>
                    ))}
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setCount(count + 1)}
                            disabled={processing || count === 50}
                        >
                            Tambah soal
                        </Button>
                        {count > 1 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCount(count - 1)}
                                disabled={processing}
                            >
                                Hapus soal terakhir
                            </Button>
                        )}
                        <Button disabled={processing}>Terbitkan kuis</Button>
                    </div>
                </>
            )}
        </Form>
    );
}

export default function Classroom({
    role,
    classroom,
    tasks,
    materials,
    attendance,
    quizzes,
    sessions,
    attendanceForm,
}: {
    role: 'guru' | 'siswa';
    sessions: Session[];
    attendanceForm: AttendanceForm | null;
    classroom: Omit<Teaching, 'mata_pelajaran'> & {
        mataPelajaran: Teaching['mata_pelajaran'];
    };
    tasks: {
        id: number;
        judul: string;
        instruksi: string | null;
        batas_pengumpulan_label: string;
        nilai_maksimal: number;
        is_dipublikasikan: boolean;
        can_submit: boolean;
        pengumpulan_tugas: Submission[];
    }[];
    materials: {
        id: number;
        judul: string;
        deskripsi: string | null;
        tautan_eksternal: string | null;
    }[];
    attendance: {
        id: number;
        sesi_absensi: { tanggal: string };
        status: string;
    }[];
    quizzes: {
        id: number;
        judul: string;
        pengerjaan_kuis: {
            id: number;
            percobaan_ke: number;
            nilai_akhir: string | null;
        }[];
    }[];
}) {
    const teacher = role === 'guru';
    if (!teacher) {
        return (
            <StudentClassroom
                classroom={
                    classroom as unknown as StudentClassroomProps['classroom']
                }
                materials={
                    materials as unknown as StudentClassroomProps['materials']
                }
                tasks={tasks as unknown as StudentClassroomProps['tasks']}
                quizzes={
                    quizzes as unknown as StudentClassroomProps['quizzes']
                }
                attendance={
                    attendance as unknown as StudentClassroomProps['attendance']
                }
            />
        );
    }

    const home = teacher ? guruDashboard : siswaDashboard;
    const title = `${classroom.mataPelajaran.nama_mapel} · ${classroom.kelas.nama_kelas}`;
    const { flash } = usePage().props;

    return (
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
            <Head title={title} />
            <Link
                href={home.url()}
                className="inline-flex min-h-11 items-center underline"
            >
                Kembali ke portal
            </Link>
            <h1 className="text-2xl font-bold">{title}</h1>
            {flash?.success && <p role="status">{flash.success}</p>}
            {teacher && (
                <Attendance
                    classroom={classroom.id}
                    sessions={sessions}
                    attendanceForm={attendanceForm}
                />
            )}
            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Materi</h2>
                {teacher && (
                    <Form
                        {...publishMaterial.form(classroom.id)}
                        resetOnSuccess
                        className="space-y-3 rounded-xl border bg-card p-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <label className="block">
                                    Judul materi
                                    <Input
                                        name="judul"
                                        maxLength={255}
                                        required
                                    />
                                </label>
                                <FieldError>{errors.judul}</FieldError>
                                <label className="block">
                                    Isi materi
                                    <Textarea
                                        name="deskripsi"
                                        maxLength={10000}
                                    />
                                </label>
                                <FieldError>{errors.deskripsi}</FieldError>
                                <label className="block">
                                    Tautan materi
                                    <Input
                                        name="tautan_eksternal"
                                        type="url"
                                        maxLength={500}
                                    />
                                </label>
                                <FieldError>
                                    {errors.tautan_eksternal}
                                </FieldError>
                                <Button disabled={processing}>
                                    Terbitkan materi
                                </Button>
                            </>
                        )}
                    </Form>
                )}
                {materials.length === 0 && (
                    <p>Belum ada materi yang diterbitkan.</p>
                )}
                {materials.map((item) => (
                    <article
                        key={item.id}
                        className="rounded-xl border bg-card p-4"
                    >
                        <h3 className="font-semibold">{item.judul}</h3>
                        <p className="whitespace-pre-wrap">{item.deskripsi}</p>
                        {item.tautan_eksternal &&
                            /^https?:\/\//i.test(item.tautan_eksternal) && (
                                <a
                                    className="inline-flex min-h-11 items-center underline"
                                    href={item.tautan_eksternal}
                                >
                                    Buka materi: {item.judul}
                                </a>
                            )}
                    </article>
                ))}
            </section>
            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Tugas</h2>
                {teacher && (
                    <Form
                        {...publishTask.form(classroom.id)}
                        transform={(data) => ({
                            ...data,
                            batas_pengumpulan: new Date(
                                String(data.batas_pengumpulan),
                            ).toISOString(),
                        })}
                        resetOnSuccess
                        className="space-y-3 rounded-xl border bg-card p-4"
                    >
                        {({ errors, processing }) => (
                            <>
                                <label className="block">
                                    Judul tugas
                                    <Input
                                        name="judul"
                                        required
                                        maxLength={255}
                                    />
                                </label>
                                <FieldError>{errors.judul}</FieldError>
                                <label className="block">
                                    Instruksi
                                    <Textarea
                                        name="instruksi"
                                        maxLength={3000}
                                    />
                                </label>
                                <FieldError>{errors.instruksi}</FieldError>
                                <label className="block">
                                    Batas pengumpulan
                                    <Input
                                        name="batas_pengumpulan"
                                        type="datetime-local"
                                        required
                                    />
                                </label>
                                <FieldError>
                                    {errors.batas_pengumpulan}
                                </FieldError>
                                <Button disabled={processing}>
                                    Terbitkan tugas
                                </Button>
                            </>
                        )}
                    </Form>
                )}
                {tasks.length === 0 && <p>Belum ada tugas.</p>}
                {tasks.map((task) => (
                    <article
                        key={task.id}
                        className="space-y-3 rounded-xl border bg-card p-4"
                    >
                        <h3 className="font-semibold">
                            {task.judul}
                            {!task.is_dipublikasikan && ' · Draf'}
                        </h3>
                        <p>Batas pengumpulan: {task.batas_pengumpulan_label}</p>
                        <p className="whitespace-pre-wrap">{task.instruksi}</p>
                        {teacher && task.pengumpulan_tugas.length === 0 && (
                            <p>Belum ada jawaban.</p>
                        )}
                        {!teacher &&
                            task.pengumpulan_tugas.length === 0 &&
                            (task.can_submit ? (
                                <Form
                                    {...submitAnswer.form(task.id)}
                                    className="space-y-3"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <label className="block">
                                                Jawaban
                                                <Textarea
                                                    name="catatan_siswa"
                                                    required
                                                    maxLength={10000}
                                                />
                                            </label>
                                            <FieldError>
                                                {errors.catatan_siswa}
                                            </FieldError>
                                            <Button disabled={processing}>
                                                Kumpulkan jawaban
                                            </Button>
                                        </>
                                    )}
                                </Form>
                            ) : (
                                <p>Pengumpulan ditutup.</p>
                            ))}
                        {task.pengumpulan_tugas.map((answer) => (
                            <div
                                key={answer.id}
                                className="space-y-2 border-t pt-3"
                            >
                                {answer.siswa && (
                                    <h4 className="font-semibold">
                                        {answer.siswa.nama_lengkap}
                                    </h4>
                                )}
                                <p className="whitespace-pre-wrap">
                                    {answer.catatan_siswa}
                                </p>
                                {!teacher && (
                                    <>
                                        <p>
                                            {answer.nilai === null
                                                ? 'Belum dinilai'
                                                : `Nilai: ${answer.nilai}/${task.nilai_maksimal}`}
                                        </p>
                                        {answer.umpan_balik && (
                                            <p className="whitespace-pre-wrap">
                                                {answer.umpan_balik}
                                            </p>
                                        )}
                                    </>
                                )}
                                {teacher && (
                                    <Form
                                        {...update.form(answer.id)}
                                        className="space-y-3"
                                    >
                                        {({ errors, processing }) => (
                                            <>
                                                <label className="block">
                                                    Nilai (maks.{' '}
                                                    {task.nilai_maksimal})
                                                    <Input
                                                        name="nilai"
                                                        required
                                                        type="number"
                                                        min="0"
                                                        max={
                                                            task.nilai_maksimal
                                                        }
                                                        step="0.01"
                                                        defaultValue={
                                                            answer.nilai ?? ''
                                                        }
                                                    />
                                                </label>
                                                <FieldError>
                                                    {errors.nilai}
                                                </FieldError>
                                                <label className="block">
                                                    Umpan balik
                                                    <Textarea
                                                        name="umpan_balik"
                                                        defaultValue={
                                                            answer.umpan_balik ??
                                                            ''
                                                        }
                                                        maxLength={3000}
                                                    />
                                                </label>
                                                <FieldError>
                                                    {errors.umpan_balik}
                                                </FieldError>
                                                <Button disabled={processing}>
                                                    Simpan nilai
                                                </Button>
                                            </>
                                        )}
                                    </Form>
                                )}
                            </div>
                        ))}
                    </article>
                ))}
            </section>
            {(teacher || quizzes.length > 0) && (
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">Kuis</h2>
                    {teacher && <QuizForm classroom={classroom.id} />}
                    {quizzes.map((item) => (
                        <article
                            key={item.id}
                            className="rounded-xl border bg-card p-4"
                        >
                            <h3 className="font-semibold">{item.judul}</h3>
                            {!teacher && (
                                <Form
                                    {...startQuiz.form(item.id)}
                                    errorBag={`quiz-${item.id}`}
                                    className="mt-2"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <Button disabled={processing}>
                                                Buka kuis
                                            </Button>
                                            <FieldError>
                                                {errors.quiz}
                                            </FieldError>
                                        </>
                                    )}
                                </Form>
                            )}
                            {item.pengerjaan_kuis.map((attempt) => (
                                <p key={attempt.id}>
                                    Percobaan {attempt.percobaan_ke}:{' '}
                                    {attempt.nilai_akhir ?? 'Belum dinilai'}
                                </p>
                            ))}
                        </article>
                    ))}
                </section>
            )}
            {!teacher && (
                <section className="space-y-3">
                    <h2 className="text-lg font-semibold">Kehadiran</h2>
                    {attendance.length === 0 && (
                        <p>Belum ada catatan kehadiran.</p>
                    )}
                    <ul>
                        {attendance.map((record) => (
                            <li key={record.id}>
                                {record.sesi_absensi.tanggal.slice(0, 10)} ·{' '}
                                {record.status}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </main>
    );
}
