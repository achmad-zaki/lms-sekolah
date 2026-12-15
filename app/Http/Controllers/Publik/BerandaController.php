<?php

namespace App\Http\Controllers\Publik;

use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Support\HardcodedLmsData;
use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    public function index(): Response
    {
        $classes = array_values(array_filter(
            HardcodedLmsData::classes(),
            fn (array $class): bool => $class['semester'] === 'genap' && $class['is_active'],
        ));
        $classIds = array_column($classes, 'id');

        $activeStudentsCount = count(array_filter(
            HardcodedLmsData::students(),
            fn (array $student): bool => $student['status'] === StudentStatus::Active
                && in_array($student['school_class_id'], $classIds, true),
        ));

        return Inertia::render('landing', [
            'stats' => [
                'active_students' => $activeStudentsCount,
                'active_classes' => count($classes),
                'qualified_teachers' => 42,
                'extracurricular_clubs' => 18,
            ],
        ]);
    }
}
