<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class UpdateFasilitasRequest extends FormRequest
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
            'nama' => ['required', 'string', 'max:255'],
            'kategori' => ['nullable', 'string', 'max:100'],
            'deskripsi' => ['nullable', 'string', 'max:5000'],
            'path_gambar' => ['nullable', 'string', 'max:255'],
            'gambar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'kapasitas' => ['nullable', 'integer', 'min:1', 'max:10000'],
            'urutan' => ['required', 'integer', 'min:1', 'max:1000'],
            'is_aktif' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nama.required' => 'Nama fasilitas wajib diisi.',
            'kapasitas.min' => 'Kapasitas minimal 1.',
            'urutan.required' => 'Urutan tampil wajib diisi.',
            'urutan.min' => 'Urutan minimal 1.',
            'gambar.image' => 'File foto fasilitas harus berupa gambar.',
            'gambar.max' => 'Ukuran foto fasilitas maksimal 2 MB.',
        ];
    }
}
