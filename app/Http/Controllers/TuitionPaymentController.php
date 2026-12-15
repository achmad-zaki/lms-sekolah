<?php

namespace App\Http\Controllers;

use App\Enums\PaymentStatus;
use App\Http\Requests\StoreTuitionPaymentRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\TuitionPayment;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TuitionPaymentController extends Controller
{
    public function index(Request $request): Response
    {
        $semester = $request->string('semester')->toString();
        if (! in_array($semester, ['genap', 'ganjil'], true)) {
            $semester = 'genap';
        }

        $status = $request->string('status')->toString();
        if (PaymentStatus::tryFrom($status) === null) {
            $status = '';
        }

        $period = $request->string('period')->toString();
        if (! in_array($period, ['this_month', 'last_month', 'all'], true)) {
            $period = 'all';
        }

        $today = CarbonImmutable::today();
        $baseQuery = TuitionPayment::query()->where('semester', $semester);

        $paidTotal = (int) (clone $baseQuery)->where('status', PaymentStatus::Paid)->sum('amount');
        $pendingTotal = (int) (clone $baseQuery)->where('status', PaymentStatus::Pending)->sum('amount');
        $overdueTotal = (int) (clone $baseQuery)->where('status', PaymentStatus::Overdue)->sum('amount');

        $query = TuitionPayment::query()
            ->with('student.schoolClass:id,name')
            ->where('semester', $semester);

        if ($status !== '') {
            $query->where('status', $status);
        }

        if ($period === 'this_month') {
            $query->whereDate('due_date', '>=', $today->startOfMonth()->toDateString());
        } elseif ($period === 'last_month') {
            $query
                ->whereDate('due_date', '>=', $today->subMonth()->startOfMonth()->toDateString())
                ->whereDate('due_date', '<=', $today->subMonth()->endOfMonth()->toDateString());
        }

        $payments = $query
            ->orderByDesc('due_date')
            ->orderByDesc('id')
            ->limit(60)
            ->get()
            ->toBase()
            ->map(fn (TuitionPayment $payment): array => [
                'id' => $payment->id,
                'student_name' => $payment->student->name ?? '-',
                'student_number' => $payment->student->student_number ?? '-',
                'class_name' => $payment->student->schoolClass->name ?? '-',
                'package_name' => $payment->package_name,
                'amount' => $payment->amount,
                'status' => $payment->status->value,
                'status_label' => $payment->status->label(),
                'date_label' => ($payment->paid_at ?? $payment->due_date)->format('d/m/Y'),
            ])
            ->values()
            ->all();

        $semesterClassIds = SchoolClass::query()
            ->where('semester', $semester)
            ->pluck('id');

        $students = Student::query()
            ->whereIn('school_class_id', $semesterClassIds)
            ->orderBy('name')
            ->limit(60)
            ->get(['id', 'student_number', 'name'])
            ->toBase()
            ->map(fn (Student $student): array => [
                'id' => $student->id,
                'student_number' => $student->student_number,
                'name' => $student->name,
            ])
            ->values()
            ->all();

        return Inertia::render('payments/index', [
            'filters' => [
                'semester' => $semester,
                'status' => $status,
                'period' => $period,
            ],
            'summary' => [
                'paid_total' => $paidTotal,
                'pending_total' => $pendingTotal,
                'overdue_total' => $overdueTotal,
            ],
            'payments' => $payments,
            'students' => $students,
        ]);
    }

    public function store(StoreTuitionPaymentRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $status = PaymentStatus::from($validated['status']);

        TuitionPayment::query()->create([
            'student_id' => $validated['student_id'],
            'package_name' => $validated['package_name'],
            'amount' => $validated['amount'],
            'status' => $status,
            'paid_at' => $status === PaymentStatus::Paid ? now()->toDateString() : null,
            'due_date' => $validated['due_date'],
            'academic_year' => '2025/2026',
            'semester' => $validated['semester'],
        ]);

        return back()->with('success', 'Catatan pembayaran SPP berhasil disimpan.');
    }

    public function markPaid(TuitionPayment $tuitionPayment): RedirectResponse
    {
        $tuitionPayment->update([
            'status' => PaymentStatus::Paid,
            'paid_at' => now()->toDateString(),
        ]);

        return back()->with('success', 'Status pembayaran diperbarui menjadi Lunas.');
    }
}
