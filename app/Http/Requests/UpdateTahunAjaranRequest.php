<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\TahunAjaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTahunAjaranRequest extends FormRequest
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
        $routeYear = $this->route('tahun_ajaran');
        $yearId = $routeYear instanceof TahunAjaran
            ? $routeYear->id
            : (int) $routeYear;

        return [
            'nama' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique(TahunAjaran::class, 'nama')->ignore($yearId),
            ],
            'tanggal_mulai' => ['sometimes', 'required', 'date'],
            'tanggal_selesai' => ['sometimes', 'required', 'date', 'after:tanggal_mulai'],
            'is_aktif' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nama.required' => 'Nama tahun ajaran wajib diisi.',
            'nama.max' => 'Nama tahun ajaran maksimal 50 karakter.',
            'nama.unique' => 'Nama tahun ajaran tersebut sudah terdaftar.',
            'tanggal_mulai.required' => 'Tanggal mulai wajib diisi.',
            'tanggal_mulai.date' => 'Format tanggal mulai tidak valid.',
            'tanggal_selesai.required' => 'Tanggal selesai wajib diisi.',
            'tanggal_selesai.date' => 'Format tanggal selesai tidak valid.',
            'tanggal_selesai.after' => 'Tanggal selesai harus setelah tanggal mulai.',
            'is_aktif.required' => 'Status tahun ajaran wajib dipilih.',
        ];
    }
}
