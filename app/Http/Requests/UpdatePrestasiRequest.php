<?php

namespace App\Http\Requests;

use App\Enums\TingkatPrestasi;
use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePrestasiRequest extends FormRequest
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
            'tingkat' => ['required', Rule::enum(TingkatPrestasi::class)],
            'peringkat' => ['required', 'string', 'max:100'],
            'nama_peraih' => ['required', 'string', 'max:255'],
            'tahun' => ['required', 'integer', 'min:1950', 'max:2100'],
            'deskripsi' => ['nullable', 'string', 'max:5000'],
            'path_gambar' => ['nullable', 'string', 'max:255'],
            'gambar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'is_dipublikasikan' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'judul.required' => 'Judul prestasi wajib diisi.',
            'tingkat.required' => 'Tingkat prestasi wajib dipilih.',
            'tingkat.enum' => 'Tingkat prestasi tidak valid.',
            'peringkat.required' => 'Peringkat atau capaian wajib diisi.',
            'nama_peraih.required' => 'Nama peraih prestasi wajib diisi.',
            'tahun.required' => 'Tahun perolehan prestasi wajib diisi.',
            'gambar.image' => 'File foto prestasi harus berupa gambar.',
            'gambar.max' => 'Ukuran foto prestasi maksimal 2 MB.',
        ];
    }
}
