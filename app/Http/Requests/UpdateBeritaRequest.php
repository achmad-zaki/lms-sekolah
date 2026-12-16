<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Berita;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBeritaRequest extends FormRequest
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
        $berita = $this->route('berita');
        $beritaId = $berita instanceof Berita ? $berita->id : 0;

        return [
            'judul' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique(Berita::class, 'slug')->ignore($beritaId)],
            'ringkasan' => ['nullable', 'string', 'max:1000'],
            'konten' => ['required', 'string', 'max:50000'],
            'path_gambar_utama' => ['nullable', 'string', 'max:255'],
            'gambar_utama' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'kategori' => ['nullable', 'string', 'max:100'],
            'is_dipublikasikan' => ['required', 'boolean'],
            'tanggal_publikasi' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'judul.required' => 'Judul berita wajib diisi.',
            'slug.unique' => 'Slug berita sudah digunakan.',
            'konten.required' => 'Konten berita wajib diisi.',
            'tanggal_publikasi.date' => 'Format tanggal publikasi tidak valid.',
            'gambar_utama.image' => 'File gambar utama harus berupa gambar.',
            'gambar_utama.max' => 'Ukuran gambar utama maksimal 2 MB.',
        ];
    }
}
