<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prestasi', function (Blueprint $table): void {
            $table->id();
            $table->string('judul');
            $table->string('kategori', 100)->nullable();
            $table->enum('tingkat', ['sekolah', 'kota', 'provinsi', 'nasional', 'internasional'])->default('kota');
            $table->string('peringkat', 100);
            $table->string('nama_peraih');
            $table->year('tahun');
            $table->text('deskripsi')->nullable();
            $table->string('path_gambar')->nullable();
            $table->boolean('is_dipublikasikan')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prestasi');
    }
};
