<?php

namespace Database\Factories;

use App\Enums\GradeLevel;
use App\Models\DailyAttendanceSummary;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<DailyAttendanceSummary>
 */
class DailyAttendanceSummaryFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $total = 108;
        $present = fake()->numberBetween(92, 106);

        return [
            'recorded_date' => fake()->unique()->dateTimeBetween('-30 days', 'now')->format('Y-m-d'),
            'grade_level' => fake()->randomElement(GradeLevel::cases()),
            'academic_year' => '2025/2026',
            'semester' => 'genap',
            'present_count' => $present,
            'total_count' => $total,
            'attendance_rate' => round(($present / $total) * 100, 2),
        ];
    }
}
