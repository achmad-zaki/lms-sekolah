<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfilSekolahRequest extends FormRequest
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
            'nama_sekolah' => ['required', 'string', 'max:255'],
            'npsn' => ['nullable', 'string', 'max:20'],
            'akreditasi' => ['nullable', 'string', 'max:10'],
            'visi' => ['nullable', 'string', 'max:5000'],
            'misi' => ['nullable', 'string', 'max:5000'],
            'sejarah' => ['nullable', 'string', 'max:10000'],
            'sambutan_kepala_sekolah' => ['nullable', 'string', 'max:10000'],
            'nama_kepala_sekolah' => ['nullable', 'string', 'max:255'],
            'path_foto_kepala_sekolah' => ['nullable', 'string', 'max:255'],
            'foto_kepala_sekolah' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'path_logo' => ['nullable', 'string', 'max:255'],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'alamat' => ['nullable', 'string', 'max:1000'],
            'telepon' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'jam_operasional' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nama_sekolah.required' => 'Nama sekolah wajib diisi.',
            'email.email' => 'Format email sekolah tidak valid.',
            'foto_kepala_sekolah.image' => 'Foto kepala sekolah harus berupa gambar.',
            'foto_kepala_sekolah.max' => 'Ukuran foto kepala sekolah maksimal 2 MB.',
            'logo.image' => 'Logo sekolah harus berupa gambar.',
            'logo.max' => 'Ukuran logo sekolah maksimal 2 MB.',
        ];
    }
}
