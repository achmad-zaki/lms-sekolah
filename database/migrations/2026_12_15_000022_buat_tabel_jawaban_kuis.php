<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jawaban_kuis', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengerjaan_kuis_id')->constrained('pengerjaan_kuis')->cascadeOnDelete();
            $table->foreignId('soal_id')->constrained('soal')->restrictOnDelete();
            $table->foreignId('pilihan_jawaban_id')->nullable()->constrained('pilihan_jawaban')->nullOnDelete();
            $table->text('jawaban_esai')->nullable();
            $table->boolean('is_benar')->nullable();
            $table->decimal('nilai_diperoleh', 5, 2)->nullable();
            $table->timestamps();

            $table->unique(['pengerjaan_kuis_id', 'soal_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jawaban_kuis');
    }
};
