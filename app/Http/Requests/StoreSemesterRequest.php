<?php

namespace App\Http\Requests;

use App\Enums\JenisSemester;
use App\Enums\UserRole;
use App\Models\Semester;
use App\Models\TahunAjaran;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSemesterRequest extends FormRequest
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

        return [
            'tahun_ajaran_id' => [
                'required',
                'integer',
                Rule::exists(TahunAjaran::class, 'id'),
            ],
            'jenis' => [
                'required',
                Rule::enum(JenisSemester::class),
                Rule::unique(Semester::class, 'jenis')
                    ->where(fn (Builder $query): Builder => $query->where('tahun_ajaran_id', $tahunAjaranId)),
            ],
            'tanggal_mulai' => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'after:tanggal_mulai'],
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
            'jenis.required' => 'Jenis semester wajib dipilih.',
            'jenis.unique' => 'Semester tersebut sudah terdaftar pada tahun ajaran ini.',
            'tanggal_mulai.required' => 'Tanggal mulai wajib diisi.',
            'tanggal_mulai.date' => 'Format tanggal mulai tidak valid.',
            'tanggal_selesai.required' => 'Tanggal selesai wajib diisi.',
            'tanggal_selesai.date' => 'Format tanggal selesai tidak valid.',
            'tanggal_selesai.after' => 'Tanggal selesai harus setelah tanggal mulai.',
            'is_aktif.required' => 'Status semester wajib dipilih.',
        ];
    }
}
