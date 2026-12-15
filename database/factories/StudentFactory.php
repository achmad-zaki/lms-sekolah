<?php

namespace Database\Factories;

use App\Enums\StudentStatus;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Student>
 */
class StudentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'student_number' => fake()->unique()->numerify('2026######'),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'school_class_id' => SchoolClass::factory(),
            'status' => StudentStatus::Active,
            'enrolled_at' => fake()->dateTimeBetween('-6 months', 'now')->format('Y-m-d'),
            'academic_year' => '2025/2026',
        ];
    }

    public function pending(): static
    {
        return $this->state(fn (): array => [
            'status' => StudentStatus::Pending,
        ]);
    }
}
