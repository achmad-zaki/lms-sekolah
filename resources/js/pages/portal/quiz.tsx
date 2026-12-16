import { Form, Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { show } from '@/routes/siswa/kelas';
import { update } from '@/routes/siswa/pengerjaan-kuis';

export default function Quiz({
    attempt,
    classroom,
    title,
    open,
    deadline,
    score,
    questions,
}: {
    attempt: number;
    classroom: number;
    title: string;
    open: boolean;
    deadline: string | null;
    score: string | null;
    questions: {
        id: number;
        pertanyaan: string;
        pilihan_jawaban: { id: number; label: string; teks_pilihan: string }[];
    }[];
}) {
    return (
        <main className="mx-auto max-w-3xl space-y-4 px-4 py-8">
            <Head title={title} />
            <Link
                href={show.url(classroom)}
                className="inline-flex min-h-11 items-center underline"
            >
                Kembali ke kelas
            </Link>
            <h1 className="text-2xl font-bold">{title}</h1>
            {!open ? (
                <p>
                    {score === null
                        ? 'Pengerjaan sudah berakhir.'
                        : `Nilai: ${score}/100`}
                </p>
            ) : (
                <>
                    <p>Kirim semua jawaban sebelum {deadline}.</p>
                    <Form {...update.form(attempt)} className="space-y-4">
                        {({ processing, errors }) => (
                            <>
                                {questions.map((item) => (
                                    <fieldset
                                        key={item.id}
                                        className="rounded-xl border bg-card p-4"
                                    >
                                        <legend className="font-semibold">
                                            {item.pertanyaan}
                                        </legend>
                                        {item.pilihan_jawaban.map((choice) => (
                                            <label
                                                key={choice.id}
                                                className="flex min-h-11 items-center gap-3"
                                            >
                                                <input
                                                    required
                                                    type="radio"
                                                    name={`answers[${item.id}]`}
                                                    value={choice.id}
                                                />
                                                {choice.label}.{' '}
                                                {choice.teks_pilihan}
                                            </label>
                                        ))}
                                    </fieldset>
                                ))}
                                <FieldError>{errors.answers}</FieldError>
                                <Button disabled={processing}>
                                    Kirim jawaban kuis
                                </Button>
                            </>
                        )}
                    </Form>
                </>
            )}
        </main>
    );
}
