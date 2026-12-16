<?php

namespace App\Http\Requests;

use App\Enums\StatusAbsensi;
use App\Enums\UserRole;
use App\Models\SesiAbsensi;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanKehadiranRequest extends FormRequest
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
        $sesiAbsensi = $this->route('sesiAbsensi');
        $kelasId = $sesiAbsensi instanceof SesiAbsensi
            ? (int) ($sesiAbsensi->pengajaran()->value('kelas_id') ?? 0)
            : 0;

        return [
            'records' => ['required', 'array', 'min:1'],
            'records.*.siswa_id' => [
                'required',
                'integer',
                Rule::exists('kelas_siswa', 'siswa_id')->where(function (Builder $query) use ($kelasId): void {
                    $query->where('kelas_id', $kelasId)
                        ->where('status', 'aktif');
                }),
            ],
            'records.*.status' => ['required', Rule::enum(StatusAbsensi::class)],
            'records.*.keterangan' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'records.required' => 'Data kehadiran siswa wajib diisi.',
            'records.min' => 'Minimal harus ada satu data kehadiran siswa.',
            'records.*.siswa_id.required' => 'Identitas siswa wajib diisi.',
            'records.*.siswa_id.exists' => 'Siswa tidak terdaftar sebagai anggota aktif pada kelas sesi ini.',
            'records.*.status.required' => 'Status kehadiran siswa wajib dipilih.',
            'records.*.status.enum' => 'Status kehadiran tidak valid.',
        ];
    }
}
