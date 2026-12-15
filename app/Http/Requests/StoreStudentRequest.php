<?php

namespace App\Http\Requests;

use App\Enums\StudentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'student_number' => ['required', 'string', 'max:32', 'unique:students,student_number'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['nullable', 'email', 'max:160'],
            'school_class_id' => ['required', 'integer', 'exists:school_classes,id'],
            'status' => ['required', Rule::enum(StudentStatus::class)],
            'enrolled_at' => ['required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_number.required' => 'NIS wajib diisi.',
            'student_number.unique' => 'NIS tersebut sudah terdaftar.',
            'name.required' => 'Nama lengkap siswa wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'school_class_id.required' => 'Pilih kelas untuk siswa.',
            'school_class_id.exists' => 'Kelas yang dipilih tidak ditemukan.',
            'status.required' => 'Status siswa wajib dipilih.',
            'enrolled_at.required' => 'Tanggal pendaftaran wajib diisi.',
        ];
    }
}
