<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Pengajaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateKuisRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user !== null && $user->is_aktif && $user->role === UserRole::Admin->value;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'pengajaran_id' => ['sometimes', 'required', 'integer', Rule::exists(Pengajaran::class, 'id')],
            'judul' => ['sometimes', 'required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
            'durasi_menit' => ['sometimes', 'required', 'integer', 'min:1', 'max:600'],
            'waktu_mulai' => ['nullable', 'date'],
            'waktu_selesai' => ['nullable', 'date', 'after:waktu_mulai'],
            'acak_soal' => ['sometimes', 'required', 'boolean'],
            'tampilkan_nilai' => ['sometimes', 'required', 'boolean'],
            'maksimal_percobaan' => ['sometimes', 'required', 'integer', 'min:1', 'max:20'],
            'is_dipublikasikan' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'pengajaran_id.required' => 'Pilih penugasan mengajar terlebih dahulu.',
            'pengajaran_id.exists' => 'Penugasan mengajar tidak ditemukan.',
            'judul.required' => 'Judul kuis atau ujian wajib diisi.',
            'durasi_menit.required' => 'Durasi pengerjaan wajib diisi.',
            'durasi_menit.min' => 'Durasi minimal 1 menit.',
            'waktu_selesai.after' => 'Waktu selesai harus setelah waktu mulai.',
            'maksimal_percobaan.required' => 'Maksimal percobaan wajib diisi.',
            'maksimal_percobaan.min' => 'Maksimal percobaan minimal 1 kali.',
            'is_dipublikasikan.required' => 'Status publikasi wajib dipilih.',
        ];
    }
}
