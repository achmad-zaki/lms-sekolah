<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Pengajaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTugasRequest extends FormRequest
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
            'instruksi' => ['nullable', 'string', 'max:3000'],
            'bobot_nilai' => ['sometimes', 'required', 'integer', 'min:1', 'max:100'],
            'nilai_maksimal' => ['sometimes', 'required', 'integer', 'min:1', 'max:1000'],
            'batas_pengumpulan' => ['sometimes', 'required', 'date'],
            'izinkan_terlambat' => ['sometimes', 'required', 'boolean'],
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
            'judul.required' => 'Judul tugas wajib diisi.',
            'bobot_nilai.required' => 'Bobot nilai wajib diisi.',
            'bobot_nilai.min' => 'Bobot nilai minimal 1.',
            'bobot_nilai.max' => 'Bobot nilai maksimal 100.',
            'nilai_maksimal.required' => 'Nilai maksimal wajib diisi.',
            'batas_pengumpulan.required' => 'Batas pengumpulan wajib diisi.',
            'batas_pengumpulan.date' => 'Format tanggal batas pengumpulan tidak valid.',
            'is_dipublikasikan.required' => 'Status publikasi wajib dipilih.',
        ];
    }
}
