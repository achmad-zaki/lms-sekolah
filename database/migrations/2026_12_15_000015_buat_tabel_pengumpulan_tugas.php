<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengumpulan_tugas', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tugas_id')->constrained('tugas')->cascadeOnDelete();
            $table->foreignId('siswa_id')->constrained('siswa')->restrictOnDelete();
            $table->text('catatan_siswa')->nullable();
            $table->string('path_file')->nullable();
            $table->string('tautan_jawaban')->nullable();
            $table->timestamp('waktu_pengumpulan');
            $table->enum('status', ['dikumpulkan', 'terlambat', 'dinilai', 'revisi'])->default('dikumpulkan');
            $table->decimal('nilai', 5, 2)->nullable();
            $table->text('umpan_balik')->nullable();
            $table->foreignId('dinilai_oleh')->nullable()->constrained('guru')->nullOnDelete();
            $table->timestamp('waktu_dinilai')->nullable();
            $table->timestamps();

            $table->unique(['tugas_id', 'siswa_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengumpulan_tugas');
    }
};
