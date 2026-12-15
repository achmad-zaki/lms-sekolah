<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('galeri', function (Blueprint $table): void {
            $table->id();
            $table->string('judul');
            $table->string('kategori', 100)->nullable();
            $table->text('deskripsi')->nullable();
            $table->string('path_file');
            $table->date('tanggal_kegiatan')->nullable();
            $table->boolean('is_dipublikasikan')->default(true);
            $table->unsignedSmallInteger('urutan')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('galeri');
    }
};
