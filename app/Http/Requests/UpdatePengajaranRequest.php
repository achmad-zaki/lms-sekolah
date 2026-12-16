<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Guru;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePengajaranRequest extends FormRequest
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
        $routePengajaran = $this->route('pengajaran');
        $pengajaran = $routePengajaran instanceof Pengajaran
            ? $routePengajaran
            : Pengajaran::query()->find((int) $routePengajaran);
        $pengajaranId = $pengajaran?->id;
        $kelasId = $this->filled('kelas_id')
            ? $this->integer('kelas_id')
            : ($pengajaran->kelas_id ?? 0);

        return [
            'kelas_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists(Kelas::class, 'id'),
            ],
            'mata_pelajaran_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists(MataPelajaran::class, 'id'),
                Rule::unique(Pengajaran::class, 'mata_pelajaran_id')
                    ->where(fn (Builder $query): Builder => $query->where('kelas_id', $kelasId))
                    ->ignore($pengajaranId),
            ],
            'guru_id' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists(Guru::class, 'id'),
            ],
            'kkm' => ['nullable', 'integer', 'min:0', 'max:100'],
            'is_aktif' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'kelas_id.required' => 'Pilih kelas terlebih dahulu.',
            'kelas_id.exists' => 'Kelas yang dipilih tidak ditemukan.',
            'mata_pelajaran_id.required' => 'Pilih mata pelajaran terlebih dahulu.',
            'mata_pelajaran_id.exists' => 'Mata pelajaran yang dipilih tidak ditemukan.',
            'mata_pelajaran_id.unique' => 'Mata pelajaran tersebut sudah ditugaskan pada kelas ini.',
            'guru_id.required' => 'Pilih guru pengampu terlebih dahulu.',
            'guru_id.exists' => 'Guru yang dipilih tidak ditemukan.',
            'kkm.integer' => 'Nilai KKM harus berupa angka.',
            'kkm.min' => 'Nilai KKM minimal 0.',
            'kkm.max' => 'Nilai KKM maksimal 100.',
            'is_aktif.required' => 'Status penugasan wajib dipilih.',
        ];
    }
}
