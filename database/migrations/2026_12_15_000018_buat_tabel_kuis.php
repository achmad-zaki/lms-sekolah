<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kuis', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengajaran_id')->constrained('pengajaran')->restrictOnDelete();
            $table->string('judul');
            $table->text('deskripsi')->nullable();
            $table->unsignedSmallInteger('durasi_menit')->default(60);
            $table->timestamp('waktu_mulai')->nullable();
            $table->timestamp('waktu_selesai')->nullable();
            $table->boolean('acak_soal')->default(false);
            $table->boolean('tampilkan_nilai')->default(true);
            $table->unsignedTinyInteger('maksimal_percobaan')->default(1);
            $table->boolean('is_dipublikasikan')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kuis');
    }
};
