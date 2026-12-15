<?php

namespace App\Http\Controllers;

use App\Enums\StudentStatus;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateStudentStatusRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    public function index(Request $request): Response
    {
        $semester = $request->string('semester')->toString();
        if (! in_array($semester, ['genap', 'ganjil'], true)) {
            $semester = 'genap';
        }

        $search = trim($request->string('search')->toString());
        $status = $request->string('status')->toString();
        $classId = $request->integer('class_id');

        $classes = SchoolClass::query()
            ->where('semester', $semester)
            ->orderBy('grade_level')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level']);

        $query = Student::query()
            ->with('schoolClass:id,name,grade_level,homeroom_teacher')
            ->whereIn('school_class_id', $classes->pluck('id'));

        if ($search !== '') {
            $query->where(function ($subQuery) use ($search): void {
                $subQuery
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('student_number', 'like', "%{$search}%");
            });
        }

        if (StudentStatus::tryFrom($status) !== null) {
            $query->where('status', $status);
        } else {
            $status = '';
        }

        if ($classId > 0) {
            $query->where('school_class_id', $classId);
        }

        $students = $query
            ->orderByDesc('enrolled_at')
            ->orderByDesc('id')
            ->limit(50)
            ->get()
            ->toBase()
            ->map(fn (Student $student): array => [
                'id' => $student->id,
                'student_number' => $student->student_number,
                'name' => $student->name,
                'email' => $student->email,
                'class_name' => $student->schoolClass->name ?? '-',
                'homeroom_teacher' => $student->schoolClass->homeroom_teacher ?? '-',
                'status' => $student->status->value,
                'status_label' => $student->status->label(),
                'enrolled_at' => $student->enrolled_at->toDateString(),
                'enrolled_label' => $student->enrolled_at->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $totalInSemester = Student::query()
            ->whereIn('school_class_id', $classes->pluck('id'))
            ->count();

        $activeCount = Student::query()
            ->whereIn('school_class_id', $classes->pluck('id'))
            ->where('status', StudentStatus::Active)
            ->count();

        $pendingCount = Student::query()
            ->whereIn('school_class_id', $classes->pluck('id'))
            ->where('status', StudentStatus::Pending)
            ->count();

        return Inertia::render('students/index', [
            'filters' => [
                'semester' => $semester,
                'search' => $search,
                'status' => $status,
                'class_id' => $classId > 0 ? $classId : null,
            ],
            'summary' => [
                'total' => $totalInSemester,
                'active' => $activeCount,
                'pending' => $pendingCount,
            ],
            'students' => $students,
            'classes' => $classes
                ->toBase()
                ->map(fn (SchoolClass $schoolClass): array => [
                    'id' => $schoolClass->id,
                    'name' => $schoolClass->name,
                    'grade_level' => $schoolClass->grade_level->value,
                ])
                ->values()
                ->all(),
        ]);
    }

    public function store(StoreStudentRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        Student::query()->create([
            'student_number' => $validated['student_number'],
            'name' => $validated['name'],
            'email' => $validated['email'] ?? null,
            'school_class_id' => $validated['school_class_id'],
            'status' => $validated['status'],
            'enrolled_at' => $validated['enrolled_at'],
            'academic_year' => '2025/2026',
        ]);

        return back()->with('success', "Data siswa {$validated['name']} berhasil disimpan.");
    }

    public function updateStatus(UpdateStudentStatusRequest $request, Student $student): RedirectResponse
    {
        $newStatus = StudentStatus::from($request->validated('status'));

        $student->update([
            'status' => $newStatus,
        ]);

        return back()->with('success', "Status {$student->name} diperbarui menjadi {$newStatus->label()}.");
    }
}
