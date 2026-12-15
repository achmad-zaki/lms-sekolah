<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('daily_attendance_summaries', function (Blueprint $table): void {
            $table->id();
            $table->date('recorded_date')->index();
            $table->string('grade_level', 8);
            $table->string('academic_year', 16)->default('2025/2026');
            $table->string('semester', 16)->default('genap');
            $table->unsignedSmallInteger('present_count');
            $table->unsignedSmallInteger('total_count');
            $table->decimal('attendance_rate', 5, 2);
            $table->timestamps();

            $table->unique(
                ['recorded_date', 'grade_level', 'academic_year', 'semester'],
                'daily_attendance_unique_day_grade_term',
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('daily_attendance_summaries');
    }
};
