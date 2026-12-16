<?php

namespace App\Http\Requests;

use App\Enums\SiswaStatus;
use App\Enums\UserRole;
use App\Models\Kelas;
use App\Models\Siswa;
use App\Models\User;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStudentRequest extends FormRequest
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
        $routeStudent = $this->route('siswa');
        $siswa = $routeStudent instanceof Siswa
            ? $routeStudent
            : Siswa::query()->find((int) $routeStudent);
        $studentId = $siswa?->id;
        $userId = $siswa?->user_id;

        return [
            'student_number' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique(Siswa::class, 'nis')->ignore($studentId),
                Rule::unique(User::class, 'username')->ignore($userId),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'gender' => ['sometimes', 'required', Rule::in(['L', 'P'])],
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique(User::class, 'email')->ignore($userId),
            ],
            'school_class_id' => [
                'sometimes',
                'required',
                'integer',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! Kelas::query()->aktifDiSemesterAktif()->whereKey((int) $value)->exists()) {
                        $fail('Kelas yang dipilih tidak aktif atau tidak ditemukan.');
                    }
                },
            ],
            'status' => ['required', Rule::enum(SiswaStatus::class)],
            'enrolled_at' => ['sometimes', 'required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_number.required' => 'NIS wajib diisi.',
            'student_number.unique' => 'NIS atau username tersebut sudah terdaftar.',
            'name.required' => 'Nama lengkap siswa wajib diisi.',
            'gender.required' => 'Jenis kelamin wajib dipilih.',
            'gender.in' => 'Jenis kelamin tidak valid.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.unique' => 'Alamat email tersebut sudah digunakan.',
            'school_class_id.required' => 'Pilih kelas untuk siswa.',
            'school_class_id.exists' => 'Kelas yang dipilih tidak ditemukan.',
            'status.required' => 'Status siswa wajib dipilih.',
            'enrolled_at.required' => 'Tanggal pendaftaran wajib diisi.',
        ];
    }
}
