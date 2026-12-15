<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SchoolClassController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\TuitionPaymentController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard')->name('home');

Route::prefix('dashboard')->group(function (): void {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    Route::get('/siswa', [StudentController::class, 'index'])->name('students.index');
    Route::post('/siswa', [StudentController::class, 'store'])->name('students.store');
    Route::patch('/siswa/{student}/status', [StudentController::class, 'updateStatus'])->name('students.status.update');

    Route::get('/kelas', [SchoolClassController::class, 'index'])->name('classes.index');
    Route::post('/kelas', [SchoolClassController::class, 'store'])->name('classes.store');

    Route::get('/pembayaran', [TuitionPaymentController::class, 'index'])->name('payments.index');
    Route::post('/pembayaran', [TuitionPaymentController::class, 'store'])->name('payments.store');
    Route::patch('/pembayaran/{tuitionPayment}/lunas', [TuitionPaymentController::class, 'markPaid'])->name('payments.mark-paid');
});
