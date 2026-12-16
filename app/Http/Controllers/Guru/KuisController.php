<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class KuisController extends Controller
{
    public function store(Request $request, Pengajaran $pengajaran): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User && Pengajaran::query()->forPortal($user)->whereKey($pengajaran->id)->exists(), 404);
        $data = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'durasi_menit' => ['required', 'integer', 'min:1', 'max:180'],
            'questions' => ['required', 'array', 'list', 'min:1', 'max:50'],
            'questions.*' => ['required', 'array:pertanyaan,choices,correct'],
            'questions.*.pertanyaan' => ['required', 'string', 'max:2000'],
            'questions.*.choices' => ['required', 'array', 'list', 'size:4'],
            'questions.*.choices.*' => ['required', 'string', 'max:500'],
            'questions.*.correct' => ['required', 'integer', 'between:0,3'],
        ]);

        DB::transaction(function () use ($pengajaran, $data): void {
            $quiz = $pengajaran->kuis()->create([
                'judul' => $data['judul'],
                'durasi_menit' => $data['durasi_menit'],
                'is_dipublikasikan' => true,
                'tampilkan_nilai' => true,
                'maksimal_percobaan' => 1,
            ]);
            foreach ($data['questions'] as $index => $question) {
                $item = $quiz->soal()->create([
                    'pertanyaan' => $question['pertanyaan'], 'urutan' => $index + 1,
                ]);
                $choices = [];
                foreach (array_values($question['choices']) as $position => $choice) {
                    $choices[] = [
                        'label' => ['A', 'B', 'C', 'D'][$position],
                        'teks_pilihan' => $choice,
                        'is_benar' => $position === (int) $question['correct'],
                        'urutan' => $position + 1,
                    ];
                }
                $item->pilihanJawaban()->createMany($choices);
            }
        });

        return back()->with('success', 'Kuis diterbitkan.');
    }
}
