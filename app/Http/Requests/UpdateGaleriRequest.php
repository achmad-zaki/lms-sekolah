<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class UpdateGaleriRequest extends FormRequest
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
            'judul' => ['required', 'string', 'max:255'],
            'kategori' => ['nullable', 'string', 'max:100'],
            'deskripsi' => ['nullable', 'string', 'max:5000'],
            'path_file' => ['required_without:file', 'nullable', 'string', 'max:255'],
            'file' => ['required_without:path_file', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'tanggal_kegiatan' => ['nullable', 'date'],
            'is_dipublikasikan' => ['required', 'boolean'],
            'urutan' => ['required', 'integer', 'min:1', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'judul.required' => 'Judul galeri wajib diisi.',
            'path_file.required_without' => 'Unggah foto galeri atau isi path file terlebih dahulu.',
            'file.required_without' => 'Unggah foto galeri atau isi path file terlebih dahulu.',
            'file.image' => 'File galeri harus berupa gambar.',
            'file.max' => 'Ukuran foto galeri maksimal 2 MB.',
            'tanggal_kegiatan.date' => 'Format tanggal kegiatan tidak valid.',
            'urutan.required' => 'Urutan tampil wajib diisi.',
            'urutan.min' => 'Urutan minimal 1.',
        ];
    }
}
