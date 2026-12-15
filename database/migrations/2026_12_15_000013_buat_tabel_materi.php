<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('materi', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengajaran_id')->constrained('pengajaran')->restrictOnDelete();
            $table->string('judul');
            $table->text('deskripsi')->nullable();
            $table->enum('tipe', ['dokumen', 'video', 'tautan', 'teks'])->default('dokumen');
            $table->string('path_file')->nullable();
            $table->string('tautan_eksternal')->nullable();
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->boolean('is_dipublikasikan')->default(true);
            $table->timestamp('tanggal_publikasi')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('materi');
    }
};
