<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kelas', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tahun_ajaran_id')->constrained('tahun_ajaran')->restrictOnDelete();
            $table->foreignId('semester_id')->constrained('semester')->restrictOnDelete();
            $table->foreignId('wali_kelas_id')->nullable()->constrained('guru')->nullOnDelete();
            $table->string('kode_kelas', 30);
            $table->string('nama_kelas', 100);
            $table->enum('tingkat', ['X', 'XI', 'XII']);
            $table->string('jurusan', 50)->nullable();
            $table->unsignedSmallInteger('kapasitas')->default(36);
            $table->boolean('is_aktif')->default(true);
            $table->timestamps();

            $table->unique(['tahun_ajaran_id', 'semester_id', 'kode_kelas']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kelas');
    }
};
