<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengerjaan_kuis', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('kuis_id')->constrained('kuis')->restrictOnDelete();
            $table->foreignId('siswa_id')->constrained('siswa')->restrictOnDelete();
            $table->unsignedTinyInteger('percobaan_ke')->default(1);
            $table->timestamp('waktu_mulai');
            $table->timestamp('waktu_selesai')->nullable();
            $table->enum('status', ['sedang_mengerjakan', 'selesai', 'dinilai'])->default('sedang_mengerjakan');
            $table->decimal('nilai_akhir', 5, 2)->nullable();
            $table->timestamps();

            $table->unique(['kuis_id', 'siswa_id', 'percobaan_ke']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengerjaan_kuis');
    }
};
