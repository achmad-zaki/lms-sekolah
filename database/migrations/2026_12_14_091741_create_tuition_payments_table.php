<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tuition_payments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('package_name', 100);
            $table->unsignedInteger('amount');
            $table->string('status', 16)->default('pending')->index();
            $table->date('paid_at')->nullable()->index();
            $table->date('due_date')->index();
            $table->string('academic_year', 16)->default('2025/2026');
            $table->string('semester', 16)->default('genap');
            $table->timestamps();

            $table->index(['semester', 'status', 'due_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tuition_payments');
    }
};
