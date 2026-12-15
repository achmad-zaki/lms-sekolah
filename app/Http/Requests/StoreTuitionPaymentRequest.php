<?php

namespace App\Http\Requests;

use App\Enums\PaymentStatus;
use App\Support\HardcodedLmsData;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTuitionPaymentRequest extends FormRequest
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
            'student_id' => [
                'required',
                'integer',
                Rule::in(array_column(HardcodedLmsData::students(), 'id')),
            ],
            'package_name' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'integer', 'min:10000', 'max:50000000'],
            'status' => ['required', Rule::enum(PaymentStatus::class)],
            'due_date' => ['required', 'date'],
            'semester' => ['required', Rule::in(['genap', 'ganjil'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'student_id.required' => 'Pilih siswa terlebih dahulu.',
            'student_id.in' => 'Siswa tidak ditemukan.',
            'package_name.required' => 'Jenis tagihan wajib diisi.',
            'amount.required' => 'Nominal pembayaran wajib diisi.',
            'amount.min' => 'Nominal minimal adalah Rp 10.000.',
            'status.required' => 'Status pembayaran wajib dipilih.',
            'due_date.required' => 'Tanggal jatuh tempo wajib diisi.',
        ];
    }
}
