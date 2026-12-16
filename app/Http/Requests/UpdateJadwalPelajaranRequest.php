<?php

namespace App\Http\Requests;

use App\Enums\HariPelajaran;
use App\Enums\UserRole;
use App\Models\JadwalPelajaran;
use App\Models\Pengajaran;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateJadwalPelajaranRequest extends FormRequest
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
            'pengajaran_id' => [
                'required',
                'integer',
                Rule::exists(Pengajaran::class, 'id'),
            ],
            'hari' => ['required', Rule::enum(HariPelajaran::class)],
            'jam_mulai' => ['required', 'date_format:H:i'],
            'jam_selesai' => ['required', 'date_format:H:i', 'after:jam_mulai'],
            'ruangan' => ['nullable', 'string', 'max:50'],
        ];
    }

    /**
     * @return list<Closure(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $routeSchedule = $this->route('jadwal_pelajaran');
                $scheduleId = $routeSchedule instanceof JadwalPelajaran
                    ? $routeSchedule->id
                    : (int) $routeSchedule;

                $hasConflict = JadwalPelajaran::hasScheduleConflict(
                    $this->integer('pengajaran_id'),
                    $this->string('hari')->toString(),
                    $this->string('jam_mulai')->toString(),
                    $this->string('jam_selesai')->toString(),
                    $scheduleId,
                );

                if ($hasConflict) {
                    $validator->errors()->add(
                        'jam_mulai',
                        'Jadwal bentrok dengan jadwal kelas atau guru pada hari dan jam tersebut.',
                    );
                }
            },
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
            'hari.required' => 'Hari pelajaran wajib dipilih.',
            'jam_mulai.required' => 'Jam mulai wajib diisi.',
            'jam_mulai.date_format' => 'Format jam mulai harus JJ:MM.',
            'jam_selesai.required' => 'Jam selesai wajib diisi.',
            'jam_selesai.date_format' => 'Format jam selesai harus JJ:MM.',
            'jam_selesai.after' => 'Jam selesai harus setelah jam mulai.',
            'ruangan.max' => 'Nama ruangan maksimal 50 karakter.',
        ];
    }
}
