<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Kuis;
use App\Models\Pengajaran;
use App\Models\PengerjaanKuis;
use App\Models\PilihanJawaban;
use App\Models\Siswa;
use App\Models\User;
use Carbon\CarbonInterface;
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
            if ($number > $kuis->maksimal_percobaan || $questions->isEmpty()
                || $questions->contains(fn ($item) => $item->tipe !== 'pilihan_ganda' || $item->pilihan_jawaban_count < 2)
                || ! $this->withinWindow($kuis)) {
                throw ValidationException::withMessages(['quiz' => 'Kuis belum dapat dimulai atau kesempatan sudah habis.']);
            }

            return $kuis->pengerjaanKuis()->create([
                'siswa_id' => $student->id, 'percobaan_ke' => $number,
                'waktu_mulai' => now(), 'status' => 'sedang_mengerjakan',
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

        return Inertia::render('portal/quiz', [
            'attempt' => $pengerjaanKuis->id,
            'classroom' => $quiz->pengajaran_id,
            'title' => $quiz->judul,
            'open' => $open,
            'deadline' => $open ? $this->deadline($pengerjaanKuis, $quiz)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i:s').' WIB' : null,
            'score' => $quiz->tampilkan_nilai ? $pengerjaanKuis->nilai_akhir : null,
            'questions' => $open ? $quiz->soal()->with('pilihanJawaban:id,soal_id,label,teks_pilihan')
                ->when($quiz->acak_soal, fn ($q) => $q->inRandomOrder(), fn ($q) => $q->orderBy('urutan'))
                ->get(['id', 'pertanyaan']) : [],
        ]);
    }

    public function update(Request $request, PengerjaanKuis $pengerjaanKuis): RedirectResponse
    {
        $quiz = $pengerjaanKuis->kuis;
        $student = $this->studentFor($request, $quiz);
        abort_unless($pengerjaanKuis->siswa_id === $student->id, 404);
        $answers = $request->validate(['answers' => ['required', 'array', 'max:250'], 'answers.*' => ['required', 'integer']])['answers'];

        DB::transaction(function () use ($answers, $pengerjaanKuis, $quiz): void {
            $attempt = PengerjaanKuis::query()->lockForUpdate()->findOrFail($pengerjaanKuis->id);
            if ($attempt->status !== 'sedang_mengerjakan' || ! $this->remaining($attempt, $quiz)) {
                throw ValidationException::withMessages(['answers' => 'Pengerjaan sudah berakhir.']);
            }
            $questions = $quiz->soal()->with('pilihanJawaban')->get();
            if ($questions->isEmpty() || count($answers) !== $questions->count()) {
                throw ValidationException::withMessages(['answers' => 'Jawab semua soal terlebih dahulu.']);
            }
            $points = 0.0;
            $total = 0.0;
            foreach ($questions as $question) {
                $choice = $question->pilihanJawaban->find($answers[$question->id] ?? null);
                if (! $choice instanceof PilihanJawaban || $question->tipe !== 'pilihan_ganda') {
                    throw ValidationException::withMessages(['answers' => 'Pilihan jawaban tidak sesuai dengan soal.']);
                }
                $weight = (float) $question->bobot;
                $score = $choice->is_benar ? $weight : 0.0;
                $total += $weight;
                $points += $score;
                $attempt->jawabanKuis()->create([
                    'soal_id' => $question->id, 'pilihan_jawaban_id' => $choice->id,
                    'is_benar' => $choice->is_benar, 'nilai_diperoleh' => $score,
                ]);
            }
            $attempt->update([
                'waktu_selesai' => now(), 'status' => 'dinilai',
                'nilai_akhir' => $total > 0 ? round(100 * $points / $total, 2) : 0,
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
