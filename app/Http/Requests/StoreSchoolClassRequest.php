<?php

namespace App\Http\Requests;

use App\Enums\GradeLevel;
use App\Support\HardcodedLmsData;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSchoolClassRequest extends FormRequest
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
            'code' => [
                'required',
                'string',
                'max:32',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $existingCodes = array_column(HardcodedLmsData::classes(), 'code');
                    if (in_array(strtoupper((string) $value), $existingCodes, true)) {
                        $fail('Kode kelas sudah digunakan.');
                    }
                },
            ],
            'name' => ['required', 'string', 'max:80'],
            'grade_level' => ['required', Rule::enum(GradeLevel::class)],
            'homeroom_teacher' => ['required', 'string', 'max:120'],
            'semester' => ['required', Rule::in(['genap', 'ganjil'])],
            'subject_count' => ['required', 'integer', 'min:1', 'max:30'],
            'capacity' => ['required', 'integer', 'min:5', 'max:60'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.required' => 'Kode kelas wajib diisi.',
            'code.unique' => 'Kode kelas sudah digunakan.',
            'name.required' => 'Nama kelas wajib diisi.',
            'grade_level.required' => 'Tingkat kelas wajib dipilih.',
            'homeroom_teacher.required' => 'Nama wali kelas wajib diisi.',
            'subject_count.required' => 'Jumlah mata pelajaran wajib diisi.',
            'capacity.required' => 'Kapasitas siswa wajib diisi.',
        ];
    }
}
