<?php

namespace App\Http\Requests;

use App\Enums\UserRole;
use App\Models\Pengajaran;
use App\Models\SesiAbsensi;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSesiAbsensiRequest extends FormRequest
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
        $sesiAbsensiId = $sesiAbsensi instanceof SesiAbsensi ? $sesiAbsensi->id : 0;

        return [
            'pengajaran_id' => ['required', 'integer', Rule::exists(Pengajaran::class, 'id')],
            'tanggal' => ['required', 'date'],
            'pertemuan_ke' => [
                'required',
                'integer',
                'min:1',
                'max:500',
                Rule::unique('sesi_absensi', 'pertemuan_ke')
                    ->ignore($sesiAbsensiId)
                    ->where(function (Builder $query): void {
                        $query->where('pengajaran_id', $this->integer('pengajaran_id'))
                            ->whereDate('tanggal', $this->string('tanggal')->toString());
                    }),
            ],
            'materi_bahasan' => ['nullable', 'string', 'max:255'],
            'waktu_buka' => ['nullable', 'date'],
            'waktu_tutup' => ['nullable', 'date', 'after_or_equal:waktu_buka'],
            'is_terbuka' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'pengajaran_id.required' => 'Pilih penugasan mengajar terlebih dahulu.',
            'pengajaran_id.exists' => 'Penugasan mengajar tidak ditemukan.',
            'tanggal.required' => 'Tanggal sesi absensi wajib diisi.',
            'tanggal.date' => 'Format tanggal sesi absensi tidak valid.',
            'pertemuan_ke.required' => 'Pertemuan ke wajib diisi.',
            'pertemuan_ke.min' => 'Pertemuan ke minimal 1.',
            'pertemuan_ke.unique' => 'Sesi absensi untuk penugasan, tanggal, dan pertemuan ini sudah ada.',
            'waktu_tutup.after_or_equal' => 'Waktu tutup harus sama dengan atau setelah waktu buka.',
            'is_terbuka.required' => 'Status sesi absensi wajib dipilih.',
        ];
    }
}
