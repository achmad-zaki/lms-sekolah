<?php

namespace Database\Factories;

use App\Models\AssignmentSubmission;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AssignmentSubmission>
 */
class AssignmentSubmissionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'school_class_id' => SchoolClass::factory(),
            'student_id' => Student::factory(),
            'title' => fake()->sentence(4),
            'submitted_at' => fake()->dateTimeBetween('-30 days', 'now'),
            'score' => fake()->numberBetween(70, 98),
        ];
    }
}
