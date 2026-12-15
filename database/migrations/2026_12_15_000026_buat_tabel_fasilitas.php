<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fasilitas', function (Blueprint $table): void {
            $table->id();
            $table->string('nama');
            $table->string('kategori', 100)->nullable();
            $table->text('deskripsi')->nullable();
            $table->string('path_gambar')->nullable();
            $table->unsignedSmallInteger('kapasitas')->nullable();
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->boolean('is_aktif')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fasilitas');
    }
};
