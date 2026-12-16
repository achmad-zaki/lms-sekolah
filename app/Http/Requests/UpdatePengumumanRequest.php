<?php

namespace App\Http\Requests;

use App\Enums\TargetPengumuman;
use App\Enums\UserRole;
use App\Models\Kelas;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePengumumanRequest extends FormRequest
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
            'isi' => ['required', 'string', 'max:10000'],
            'target_role' => ['required', Rule::enum(TargetPengumuman::class)],
            'kelas_id' => ['nullable', 'integer', Rule::exists(Kelas::class, 'id')],
            'is_disematkan' => ['required', 'boolean'],
            'tanggal_publikasi' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'judul.required' => 'Judul pengumuman wajib diisi.',
            'isi.required' => 'Isi pengumuman wajib diisi.',
            'target_role.required' => 'Target penerima pengumuman wajib dipilih.',
            'target_role.enum' => 'Target penerima pengumuman tidak valid.',
            'kelas_id.exists' => 'Kelas yang dipilih tidak ditemukan.',
            'tanggal_publikasi.date' => 'Format tanggal publikasi tidak valid.',
        ];
    }
}
