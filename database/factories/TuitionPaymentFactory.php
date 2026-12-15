<?php

namespace Database\Factories;

use App\Enums\PaymentStatus;
use App\Models\Student;
use App\Models\TuitionPayment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TuitionPayment>
 */
class TuitionPaymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'student_id' => Student::factory(),
            'package_name' => 'SPP Bulanan',
            'amount' => 450000,
            'status' => PaymentStatus::Paid,
            'paid_at' => now()->subDays(fake()->numberBetween(1, 20))->format('Y-m-d'),
            'due_date' => now()->endOfMonth()->format('Y-m-d'),
            'academic_year' => '2025/2026',
            'semester' => 'genap',
        ];
    }

    public function pending(): static
    {
        return $this->state(fn (): array => [
            'status' => PaymentStatus::Pending,
            'paid_at' => null,
        ]);
    }

    public function overdue(): static
    {
        return $this->state(fn (): array => [
            'status' => PaymentStatus::Overdue,
            'paid_at' => null,
            'due_date' => now()->subDays(12)->format('Y-m-d'),
        ]);
    }
}
