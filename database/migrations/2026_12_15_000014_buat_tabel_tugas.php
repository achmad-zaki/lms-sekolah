<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tugas', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengajaran_id')->constrained('pengajaran')->restrictOnDelete();
            $table->string('judul');
            $table->text('instruksi')->nullable();
            $table->string('path_lampiran')->nullable();
            $table->unsignedTinyInteger('bobot_nilai')->default(100);
            $table->unsignedSmallInteger('nilai_maksimal')->default(100);
            $table->timestamp('batas_pengumpulan');
            $table->boolean('izinkan_terlambat')->default(false);
            $table->boolean('is_dipublikasikan')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tugas');
    }
};
