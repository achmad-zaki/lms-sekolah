<?php

namespace Database\Factories;

use App\Enums\GradeLevel;
use App\Models\SchoolClass;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SchoolClass>
 */
class SchoolClassFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $grade = fake()->randomElement(GradeLevel::cases());
        $track = fake()->randomElement(['IPA', 'IPS']);
        $number = fake()->numberBetween(1, 5);

        return [
            'code' => sprintf('%s-%s-%d-%s', $grade->value, $track, $number, fake()->unique()->numerify('###')),
            'name' => sprintf('%s %s %d', $grade->value, $track, $number),
            'grade_level' => $grade,
            'homeroom_teacher' => fake()->name(),
            'academic_year' => '2025/2026',
            'semester' => 'genap',
            'subject_count' => fake()->numberBetween(10, 14),
            'capacity' => 36,
            'is_active' => true,
        ];
    }
}
