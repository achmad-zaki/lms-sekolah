<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StudentStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateStudentStatusRequest;
use App\Support\HardcodedLmsData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiswaController extends Controller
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

        if (StudentStatus::tryFrom($status) === null) {
            $status = '';
        }

        $classes = array_values(array_filter(
            HardcodedLmsData::classes(),
            fn (array $schoolClass): bool => $schoolClass['semester'] === $semester,
        ));

        usort($classes, function (array $a, array $b): int {
            $gradeCompare = $a['grade_level']->value <=> $b['grade_level']->value;

            return $gradeCompare !== 0 ? $gradeCompare : ($a['name'] <=> $b['name']);
        });

        $semesterClassIds = array_column($classes, 'id');
        $semesterStudents = array_values(array_filter(
            HardcodedLmsData::students(),
            fn (array $student): bool => in_array($student['school_class_id'], $semesterClassIds, true),
        ));

        $filteredStudents = array_values(array_filter(
            $semesterStudents,
            function (array $student) use ($search, $status, $classId): bool {
                if ($search !== '') {
                    $needle = mb_strtolower($search);
                    $matchesName = str_contains(mb_strtolower($student['name']), $needle);
                    $matchesNumber = str_contains(mb_strtolower($student['student_number']), $needle);

                    if (! $matchesName && ! $matchesNumber) {
                        return false;
                    }
                }

                if ($status !== '' && $student['status']->value !== $status) {
                    return false;
                }

                if ($classId > 0 && $student['school_class_id'] !== $classId) {
                    return false;
                }

                return true;
            },
        ));

        usort($filteredStudents, function (array $a, array $b): int {
            $dateCompare = $b['enrolled_at']->timestamp <=> $a['enrolled_at']->timestamp;

            return $dateCompare !== 0 ? $dateCompare : ($b['id'] <=> $a['id']);
        });

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $filteredTotal = count($filteredStudents);
        $lastPage = max(1, (int) ceil($filteredTotal / $perPage));
        $currentPage = min(max(1, $request->integer('page', 1)), $lastPage);
        $offset = ($currentPage - 1) * $perPage;

        $students = array_map(
            fn (array $student): array => [
                'id' => $student['id'],
                'student_number' => $student['student_number'],
                'name' => $student['name'],
                'email' => $student['email'],
                'class_name' => $student['class_name'],
                'homeroom_teacher' => $student['homeroom_teacher'],
                'status' => $student['status']->value,
                'status_label' => $student['status']->label(),
                'enrolled_at' => $student['enrolled_at']->toDateString(),
                'enrolled_label' => $student['enrolled_at']->format('d/m/Y'),
            ],
            array_slice($filteredStudents, $offset, $perPage),
        );

        $totalInSemester = count($semesterStudents);
        $activeCount = count(array_filter(
            $semesterStudents,
            fn (array $student): bool => $student['status'] === StudentStatus::Active,
        ));
        $pendingCount = count(array_filter(
            $semesterStudents,
            fn (array $student): bool => $student['status'] === StudentStatus::Pending,
        ));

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
            'pagination' => [
                'current_page' => $currentPage,
                'last_page' => $lastPage,
                'per_page' => $perPage,
                'total' => $filteredTotal,
                'from' => $filteredTotal > 0 ? $offset + 1 : 0,
                'to' => min($offset + $perPage, $filteredTotal),
            ],
            'students' => $students,
            'classes' => array_map(
                fn (array $schoolClass): array => [
                    'id' => $schoolClass['id'],
                    'name' => $schoolClass['name'],
                    'grade_level' => $schoolClass['grade_level']->value,
                ],
                $classes,
            ),
        ]);
    }

    public function create(): void {}

    public function store(StoreStudentRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        return back()->with('success', "Data siswa {$validated['name']} berhasil disimpan.");
    }

    public function show(): void {}

    public function edit(): void {}

    public function update(UpdateStudentStatusRequest $request, int $siswa): RedirectResponse
    {
        $newStatus = StudentStatus::from($request->validated('status'));

        $matchedStudent = null;
        foreach (HardcodedLmsData::students() as $item) {
            if ($item['id'] === $siswa) {
                $matchedStudent = $item;
                break;
            }
        }

        $studentName = $matchedStudent['name'] ?? "Siswa #{$siswa}";

        return back()->with('success', "Status {$studentName} diperbarui menjadi {$newStatus->label()}.");
    }

    public function destroy(): void {}
}
