<?php

namespace App\Http\Requests;

use App\Enums\TipeMateri;
use App\Enums\UserRole;
use App\Models\Pengajaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMateriRequest extends FormRequest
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
            'pengajaran_id' => ['required', 'integer', Rule::exists(Pengajaran::class, 'id')],
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
            'tipe' => ['required', Rule::enum(TipeMateri::class)],
            'tautan_eksternal' => ['nullable', 'url', 'max:500'],
            'urutan' => ['required', 'integer', 'min:1', 'max:1000'],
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
            'judul.required' => 'Judul materi wajib diisi.',
            'tipe.required' => 'Tipe materi wajib dipilih.',
            'tautan_eksternal.url' => 'Format tautan eksternal harus berupa URL yang valid.',
            'urutan.required' => 'Urutan materi wajib diisi.',
            'urutan.min' => 'Urutan materi minimal 1.',
            'is_dipublikasikan.required' => 'Status publikasi wajib dipilih.',
        ];
    }
}
