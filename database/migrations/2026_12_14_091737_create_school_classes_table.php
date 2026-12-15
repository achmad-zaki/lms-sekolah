<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_classes', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('name', 80);
            $table->string('grade_level', 8)->index();
            $table->string('homeroom_teacher', 120);
            $table->string('academic_year', 16)->default('2025/2026');
            $table->string('semester', 16)->default('genap');
            $table->unsignedSmallInteger('subject_count')->default(12);
            $table->unsignedSmallInteger('capacity')->default(36);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['academic_year', 'semester', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_classes');
    }
};
