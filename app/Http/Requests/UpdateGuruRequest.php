<?php

namespace App\Http\Requests;

use App\Enums\StatusKepegawaian;
use App\Enums\UserRole;
use App\Models\Guru;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateGuruRequest extends FormRequest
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
        $routeGuru = $this->route('guru');
        $guru = $routeGuru instanceof Guru
            ? $routeGuru
            : Guru::query()->find((int) $routeGuru);
        $guruId = $guru?->id;
        $userId = $guru?->user_id;

        return [
            'nip' => [
                'nullable',
                'string',
                'max:30',
                Rule::unique(Guru::class, 'nip')->ignore($guruId),
                Rule::unique(User::class, 'username')->ignore($userId),
            ],
            'nuptk' => [
                'nullable',
                'string',
                'max:30',
                Rule::unique(Guru::class, 'nuptk')->ignore($guruId),
            ],
            'nama_lengkap' => ['sometimes', 'required', 'string', 'max:255'],
            'jenis_kelamin' => ['sometimes', 'required', Rule::in(['L', 'P'])],
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique(User::class, 'email')->ignore($userId),
            ],
            'bidang_keahlian' => ['nullable', 'string', 'max:150'],
            'pendidikan_terakhir' => ['nullable', 'string', 'max:100'],
            'no_telepon' => ['nullable', 'string', 'max:30'],
            'alamat' => ['nullable', 'string', 'max:500'],
            'status_kepegawaian' => ['sometimes', 'required', Rule::enum(StatusKepegawaian::class)],
            'is_aktif' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nip.unique' => 'NIP atau username tersebut sudah terdaftar.',
            'nuptk.unique' => 'NUPTK tersebut sudah terdaftar.',
            'nama_lengkap.required' => 'Nama lengkap guru wajib diisi.',
            'jenis_kelamin.required' => 'Jenis kelamin wajib dipilih.',
            'jenis_kelamin.in' => 'Jenis kelamin tidak valid.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email tersebut sudah digunakan.',
            'status_kepegawaian.required' => 'Status kepegawaian wajib dipilih.',
            'is_aktif.required' => 'Status keaktifan wajib dipilih.',
        ];
    }
}
