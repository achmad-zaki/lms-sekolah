<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\JawabanKuis;
use App\Models\Kuis;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PilihanJawaban;
use App\Models\Siswa;
use App\Models\Soal;
use App\Models\User;
use Carbon\CarbonInterface;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PengerjaanKuisController extends Controller
{
    public function store(Request $request, Kuis $kuis): RedirectResponse
    {
        $student = $this->studentFor($request, $kuis);

        $attempt = DB::transaction(function () use ($kuis, $student): PengerjaanKuis {
            $student->newQuery()->whereKey($student->id)->lockForUpdate()->firstOrFail();
            $last = $kuis->pengerjaanKuis()->where('siswa_id', $student->id)->orderByDesc('percobaan_ke')->first();
            if ($last?->status === 'sedang_mengerjakan' && $this->remaining($last, $kuis)) {
                return $last;
            }

            $questions = $kuis->soal()->withCount('pilihanJawaban')->get();
            $number = ($last->percobaan_ke ?? 0) + 1;
            $hasInvalidQuestion = $questions->contains(function (Soal $item): bool {
                if (! in_array($item->tipe, ['pilihan_ganda', 'benar_salah', 'esai'], true)) {
                    return true;
                }

                return $item->tipe !== 'esai' && $item->pilihan_jawaban_count < 2;
            });

            if ($number > $kuis->maksimal_percobaan || $questions->isEmpty() || $hasInvalidQuestion || ! $this->withinWindow($kuis)) {
                throw ValidationException::withMessages(['quiz' => 'Kuis belum dapat dimulai atau kesempatan sudah habis.']);
            }

            return $kuis->pengerjaanKuis()->create([
                'siswa_id' => $student->id,
                'percobaan_ke' => $number,
                'waktu_mulai' => now(),
                'status' => 'sedang_mengerjakan',
            ]);
        }, 3);

        return to_route('siswa.pengerjaan-kuis.show', $attempt);
    }

    public function show(Request $request, PengerjaanKuis $pengerjaanKuis): Response
    {
        $quiz = $pengerjaanKuis->kuis;
        $student = $this->studentFor($request, $quiz);
        abort_unless($pengerjaanKuis->siswa_id === $student->id, 404);
        $open = $pengerjaanKuis->status === 'sedang_mengerjakan' && $this->remaining($pengerjaanKuis, $quiz);

        $savedAnswers = $pengerjaanKuis->jawabanKuis()
            ->get(['soal_id', 'pilihan_jawaban_id', 'jawaban_esai', 'is_ragu'])
            ->keyBy('soal_id')
            ->map(fn (JawabanKuis $row): array => [
                'pilihan_jawaban_id' => $row->pilihan_jawaban_id,
                'jawaban_esai' => $row->jawaban_esai,
                'is_ragu' => (bool) $row->is_ragu,
            ])
            ->all();

        $deadlineAt = $this->deadline($pengerjaanKuis, $quiz);

        return Inertia::render('portal/quiz', [
            'attempt' => $pengerjaanKuis->id,
            'classroom' => $quiz->pengajaran_id,
            'title' => $quiz->judul,
            'kategori' => $quiz->kategori ?? 'kuis',
            'deskripsi' => $quiz->deskripsi,
            'durasi_menit' => $quiz->durasi_menit,
            'open' => $open,
            'status' => $pengerjaanKuis->status,
            'deadline' => $open ? $deadlineAt->setTimezone('Asia/Jakarta')->format('d/m/Y H:i:s').' WIB' : null,
            'deadline_iso' => $open ? $deadlineAt->toIso8601String() : null,
            'score' => $quiz->tampilkan_nilai ? $pengerjaanKuis->nilai_akhir : null,
            'saved_answers' => $savedAnswers,
            'questions' => $open ? $quiz->soal()->with('pilihanJawaban:id,soal_id,label,teks_pilihan')
                ->when($quiz->acak_soal, fn ($q) => $q->inRandomOrder(), fn ($q) => $q->orderBy('urutan'))
                ->get(['id', 'tipe', 'pertanyaan', 'bobot']) : [],
        ]);
    }

    public function autosave(Request $request, PengerjaanKuis $pengerjaanKuis): JsonResponse
    {
        $quiz = $pengerjaanKuis->kuis;
        $student = $this->studentFor($request, $quiz);
        abort_unless($pengerjaanKuis->siswa_id === $student->id, 404);

        if ($pengerjaanKuis->status !== 'sedang_mengerjakan' || ! $this->remaining($pengerjaanKuis, $quiz)) {
            return response()->json(['saved' => false, 'message' => 'Waktu pengerjaan telah berakhir.'], 422);
        }

        $payload = $request->validate([
            'answers' => ['nullable', 'array', 'max:250'],
            'essays' => ['nullable', 'array', 'max:250'],
            'flagged' => ['nullable', 'array', 'max:250'],
        ]);

        $answers = $payload['answers'] ?? [];
        $essays = $payload['essays'] ?? [];
        $flagged = $payload['flagged'] ?? [];
        $questions = $quiz->soal()->with('pilihanJawaban')->get()->keyBy('id');

        DB::transaction(function () use ($pengerjaanKuis, $questions, $answers, $essays, $flagged): void {
            foreach ($questions as $questionId => $question) {
                $choiceId = $answers[$questionId] ?? null;
                $essayText = isset($essays[$questionId]) ? trim((string) $essays[$questionId]) : null;
                $isRagu = (bool) ($flagged[$questionId] ?? false);

                if ($choiceId === null && ($essayText === null || $essayText === '') && ! $isRagu) {
                    continue;
                }

                $validChoiceId = null;
                if ($choiceId !== null && $question->tipe !== 'esai') {
                    $choice = $question->pilihanJawaban->find((int) $choiceId);
                    if ($choice instanceof PilihanJawaban) {
                        $validChoiceId = $choice->id;
                    }
                }

                JawabanKuis::query()->updateOrCreate(
                    [
                        'pengerjaan_kuis_id' => $pengerjaanKuis->id,
                        'soal_id' => $question->id,
                    ],
                    [
                        'pilihan_jawaban_id' => $validChoiceId,
                        'jawaban_esai' => $question->tipe === 'esai' ? ($essayText !== '' ? $essayText : null) : null,
                        'is_ragu' => $isRagu,
                    ],
                );
            }
        });

        return response()->json([
            'saved' => true,
            'saved_at' => now('Asia/Jakarta')->format('H:i:s'),
        ]);
    }

    public function update(Request $request, PengerjaanKuis $pengerjaanKuis): RedirectResponse
    {
        $quiz = $pengerjaanKuis->kuis;
        $student = $this->studentFor($request, $quiz);
        abort_unless($pengerjaanKuis->siswa_id === $student->id, 404);

        $validated = $request->validate([
            'answers' => ['nullable', 'array', 'max:250'],
            'answers.*' => ['nullable', 'integer'],
            'essays' => ['nullable', 'array', 'max:250'],
            'essays.*' => ['nullable', 'string', 'max:10000'],
            'flagged' => ['nullable', 'array', 'max:250'],
        ]);

        $answers = $validated['answers'] ?? [];
        $essays = $validated['essays'] ?? [];
        $flagged = $validated['flagged'] ?? [];

        DB::transaction(function () use ($answers, $essays, $flagged, $pengerjaanKuis, $quiz): void {
            $attempt = PengerjaanKuis::query()->lockForUpdate()->findOrFail($pengerjaanKuis->id);
            if ($attempt->status !== 'sedang_mengerjakan' || ! $this->remaining($attempt, $quiz)) {
                throw ValidationException::withMessages(['answers' => 'Pengerjaan sudah berakhir.']);
            }

            $questions = $quiz->soal()->with('pilihanJawaban')->get();
            if ($questions->isEmpty()) {
                throw ValidationException::withMessages(['answers' => 'Jawab semua soal terlebih dahulu.']);
            }

            $points = 0.0;
            $totalObjective = 0.0;
            $hasEssay = false;

            foreach ($questions as $question) {
                $isRagu = (bool) ($flagged[$question->id] ?? false);

                if ($question->tipe === 'esai') {
                    $hasEssay = true;
                    $essayText = trim((string) ($essays[$question->id] ?? ''));
                    if ($essayText === '') {
                        throw ValidationException::withMessages(['answers' => 'Jawab semua soal terlebih dahulu.']);
                    }

                    JawabanKuis::query()->updateOrCreate(
                        [
                            'pengerjaan_kuis_id' => $attempt->id,
                            'soal_id' => $question->id,
                        ],
                        [
                            'pilihan_jawaban_id' => null,
                            'jawaban_esai' => $essayText,
                            'is_ragu' => $isRagu,
                            'is_benar' => null,
                            'nilai_diperoleh' => null,
                        ],
                    );

                    continue;
                }

                $choiceId = $answers[$question->id] ?? null;
                $choice = $choiceId !== null ? $question->pilihanJawaban->find((int) $choiceId) : null;
                if (! $choice instanceof PilihanJawaban) {
                    throw ValidationException::withMessages(['answers' => 'Pilihan jawaban tidak sesuai dengan soal.']);
                }

                $weight = (float) $question->bobot;
                $score = $choice->is_benar ? $weight : 0.0;
                $totalObjective += $weight;
                $points += $score;

                JawabanKuis::query()->updateOrCreate(
                    [
                        'pengerjaan_kuis_id' => $attempt->id,
                        'soal_id' => $question->id,
                    ],
                    [
                        'pilihan_jawaban_id' => $choice->id,
                        'jawaban_esai' => null,
                        'is_ragu' => $isRagu,
                        'is_benar' => $choice->is_benar,
                        'nilai_diperoleh' => $score,
                    ],
                );
            }

            $attempt->update([
                'waktu_selesai' => now(),
                'status' => $hasEssay ? 'selesai' : 'dinilai',
                'nilai_akhir' => $hasEssay
                    ? null
                    : ($totalObjective > 0 ? round(100 * $points / $totalObjective, 2) : 0),
            ]);
        }, 3);

        return to_route('siswa.pengerjaan-kuis.show', $pengerjaanKuis);
    }

    private function studentFor(Request $request, Kuis $quiz): Siswa
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->siswa !== null && $quiz->is_dipublikasikan
            && Pengajaran::query()->forPortal($user)->whereKey($quiz->pengajaran_id)->exists(), 404);

        return $user->siswa;
    }

    private function withinWindow(Kuis $quiz): bool
    {
        return ($quiz->waktu_mulai === null || now()->gte($quiz->waktu_mulai))
            && ($quiz->waktu_selesai === null || now()->lte($quiz->waktu_selesai));
    }

    private function remaining(PengerjaanKuis $attempt, Kuis $quiz): bool
    {
        return $this->withinWindow($quiz) && now()->lte($this->deadline($attempt, $quiz));
    }

    private function deadline(PengerjaanKuis $attempt, Kuis $quiz): CarbonInterface
    {
        $deadline = Date::parse($attempt->waktu_mulai)->addMinutes($quiz->durasi_menit);

        return $quiz->waktu_selesai !== null && $deadline->gt($quiz->waktu_selesai)
            ? Date::parse($quiz->waktu_selesai)
            : $deadline;
    }
}
