<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sesi_absensi', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengajaran_id')->constrained('pengajaran')->restrictOnDelete();
            $table->date('tanggal');
            $table->unsignedSmallInteger('pertemuan_ke');
            $table->string('materi_bahasan')->nullable();
            $table->timestamp('waktu_buka')->nullable();
            $table->timestamp('waktu_tutup')->nullable();
            $table->boolean('is_terbuka')->default(true);
            $table->timestamps();

            $table->unique(['pengajaran_id', 'tanggal', 'pertemuan_ke']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sesi_absensi');
    }
};
