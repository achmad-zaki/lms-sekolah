<?php

namespace App\Http\Controllers;

use App\Enums\GradeLevel;
use App\Http\Requests\StoreSchoolClassRequest;
use App\Models\SchoolClass;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolClassController extends Controller
{
    public function index(Request $request): Response
    {
        $semester = $request->string('semester')->toString();
        if (! in_array($semester, ['genap', 'ganjil'], true)) {
            $semester = 'genap';
        }

        $grade = $request->string('grade')->toString();
        if (GradeLevel::tryFrom($grade) === null) {
            $grade = '';
        }

        $query = SchoolClass::query()
            ->withCount('students')
            ->where('semester', $semester);

        if ($grade !== '') {
            $query->where('grade_level', $grade);
        }

        $classes = $query
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get()
            ->toBase()
            ->map(fn (SchoolClass $schoolClass): array => [
                'id' => $schoolClass->id,
                'code' => $schoolClass->code,
                'name' => $schoolClass->name,
                'grade_level' => $schoolClass->grade_level->value,
                'grade_label' => $schoolClass->grade_level->label(),
                'homeroom_teacher' => $schoolClass->homeroom_teacher,
                'semester' => $schoolClass->semester,
                'subject_count' => $schoolClass->subject_count,
                'capacity' => $schoolClass->capacity,
                'students_count' => (int) $schoolClass->students_count,
                'is_active' => $schoolClass->is_active,
            ])
            ->values()
            ->all();

        return Inertia::render('classes/index', [
            'filters' => [
                'semester' => $semester,
                'grade' => $grade,
            ],
            'classes' => $classes,
        ]);
    }

    public function store(StoreSchoolClassRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        SchoolClass::query()->create([
            'code' => strtoupper($validated['code']),
            'name' => $validated['name'],
            'grade_level' => $validated['grade_level'],
            'homeroom_teacher' => $validated['homeroom_teacher'],
            'academic_year' => '2025/2026',
            'semester' => $validated['semester'],
            'subject_count' => $validated['subject_count'],
            'capacity' => $validated['capacity'],
            'is_active' => true,
        ]);

        return back()->with('success', "Kelas {$validated['name']} berhasil ditambahkan.");
    }
}
