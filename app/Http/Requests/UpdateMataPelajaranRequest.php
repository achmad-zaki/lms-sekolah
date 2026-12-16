<?php

namespace App\Http\Requests;

use App\Enums\KelompokMapel;
use App\Enums\UserRole;
use App\Models\MataPelajaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMataPelajaranRequest extends FormRequest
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
        $routeSubject = $this->route('mata_pelajaran');
        $mapelId = $routeSubject instanceof MataPelajaran
            ? $routeSubject->id
            : (int) $routeSubject;

        return [
            'kode_mapel' => [
                'sometimes',
                'required',
                'string',
                'max:20',
                Rule::unique(MataPelajaran::class, 'kode_mapel')->ignore($mapelId),
            ],
            'nama_mapel' => ['sometimes', 'required', 'string', 'max:255'],
            'kelompok' => ['sometimes', 'required', Rule::enum(KelompokMapel::class)],
            'kkm' => ['sometimes', 'required', 'integer', 'min:0', 'max:100'],
            'deskripsi' => ['nullable', 'string', 'max:1000'],
            'is_aktif' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'kode_mapel.required' => 'Kode mata pelajaran wajib diisi.',
            'kode_mapel.max' => 'Kode mata pelajaran maksimal 20 karakter.',
            'kode_mapel.unique' => 'Kode mata pelajaran tersebut sudah terdaftar.',
            'nama_mapel.required' => 'Nama mata pelajaran wajib diisi.',
            'kelompok.required' => 'Kelompok mata pelajaran wajib dipilih.',
            'kkm.required' => 'Nilai KKM wajib diisi.',
            'kkm.integer' => 'Nilai KKM harus berupa angka.',
            'kkm.min' => 'Nilai KKM minimal 0.',
            'kkm.max' => 'Nilai KKM maksimal 100.',
            'is_aktif.required' => 'Status mata pelajaran wajib dipilih.',
        ];
    }
}
