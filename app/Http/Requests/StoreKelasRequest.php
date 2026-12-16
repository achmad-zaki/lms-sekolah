<?php

namespace App\Http\Requests;

use App\Enums\GradeLevel;
use App\Enums\UserRole;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\Semester;
use App\Models\TahunAjaran;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreKelasRequest extends FormRequest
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
        $tahunAjaranId = $this->integer('tahun_ajaran_id');
        $semesterId = $this->integer('semester_id');

        return [
            'tahun_ajaran_id' => [
                'required',
                'integer',
                Rule::exists(TahunAjaran::class, 'id'),
            ],
            'semester_id' => [
                'required',
                'integer',
                Rule::exists(Semester::class, 'id')
                    ->where(fn (Builder $query): Builder => $query->where('tahun_ajaran_id', $tahunAjaranId)),
            ],
            'wali_kelas_id' => [
                'nullable',
                'integer',
                Rule::exists(Guru::class, 'id'),
            ],
            'kode_kelas' => [
                'required',
                'string',
                'max:30',
                Rule::unique(Kelas::class, 'kode_kelas')
                    ->where(fn (Builder $query): Builder => $query
                        ->where('tahun_ajaran_id', $tahunAjaranId)
                        ->where('semester_id', $semesterId)),
            ],
            'nama_kelas' => ['required', 'string', 'max:100'],
            'tingkat' => ['required', Rule::enum(GradeLevel::class)],
            'jurusan' => ['nullable', 'string', 'max:50'],
            'kapasitas' => ['required', 'integer', 'min:1', 'max:100'],
            'is_aktif' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'tahun_ajaran_id.required' => 'Pilih tahun ajaran terlebih dahulu.',
            'tahun_ajaran_id.exists' => 'Tahun ajaran yang dipilih tidak ditemukan.',
            'semester_id.required' => 'Pilih semester terlebih dahulu.',
            'semester_id.exists' => 'Semester tidak sesuai dengan tahun ajaran yang dipilih.',
            'wali_kelas_id.exists' => 'Wali kelas yang dipilih tidak ditemukan.',
            'kode_kelas.required' => 'Kode kelas wajib diisi.',
            'kode_kelas.max' => 'Kode kelas maksimal 30 karakter.',
            'kode_kelas.unique' => 'Kode kelas sudah digunakan pada semester ini.',
            'nama_kelas.required' => 'Nama kelas wajib diisi.',
            'tingkat.required' => 'Tingkat kelas wajib dipilih.',
            'kapasitas.required' => 'Kapasitas kelas wajib diisi.',
            'kapasitas.integer' => 'Kapasitas kelas harus berupa angka.',
            'kapasitas.min' => 'Kapasitas minimal 1 siswa.',
            'kapasitas.max' => 'Kapasitas maksimal 100 siswa.',
            'is_aktif.required' => 'Status kelas wajib dipilih.',
        ];
    }
}
