<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pengumuman', function (Blueprint $table): void {
            $table->string('path_lampiran')->nullable()->after('isi');
        });

        Schema::create('pengumuman_dibaca', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengumuman_id')->constrained('pengumuman')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamp('dibaca_pada');
            $table->timestamps();

            $table->unique(['pengumuman_id', 'user_id']);
        });

        Schema::create('progres_materi', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('materi_id')->constrained('materi')->cascadeOnDelete();
            $table->foreignId('siswa_id')->constrained('siswa')->cascadeOnDelete();
            $table->timestamp('selesai_pada');
            $table->timestamps();

            $table->unique(['materi_id', 'siswa_id']);
        });

        Schema::table('tugas', function (Blueprint $table): void {
            $table->boolean('izinkan_pengumpulan_ulang')->default(false)->after('izinkan_terlambat');
        });

        Schema::create('pengumpulan_tugas_riwayat', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('pengumpulan_tugas_id')->constrained('pengumpulan_tugas')->cascadeOnDelete();
            $table->text('catatan_siswa')->nullable();
            $table->string('path_file')->nullable();
            $table->string('tautan_jawaban')->nullable();
            $table->timestamp('waktu_pengumpulan');
            $table->timestamps();
        });

        Schema::table('kuis', function (Blueprint $table): void {
            $table->string('kategori', 20)->default('kuis')->after('judul');
        });

        Schema::table('soal', function (Blueprint $table): void {
            $table->string('tipe', 30)->default('pilihan_ganda')->change();
        });

        Schema::table('jawaban_kuis', function (Blueprint $table): void {
            $table->boolean('is_ragu')->default(false)->after('jawaban_esai');
        });

        Schema::table('sesi_absensi', function (Blueprint $table): void {
            $table->string('kode_qr', 64)->nullable()->unique()->after('materi_bahasan');
        });

        Schema::table('absensi', function (Blueprint $table): void {
            $table->string('status', 20)->default('hadir')->change();
            $table->string('path_lampiran')->nullable()->after('keterangan');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->json('preferensi_notifikasi')->nullable()->after('wajib_ganti_password');
            $table->string('tema', 16)->default('system')->after('preferensi_notifikasi');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['preferensi_notifikasi', 'tema']);
        });

        Schema::table('absensi', function (Blueprint $table): void {
            $table->dropColumn('path_lampiran');
        });

        Schema::table('sesi_absensi', function (Blueprint $table): void {
            $table->dropUnique(['kode_qr']);
            $table->dropColumn('kode_qr');
        });

        Schema::table('jawaban_kuis', function (Blueprint $table): void {
            $table->dropColumn('is_ragu');
        });

        Schema::table('kuis', function (Blueprint $table): void {
            $table->dropColumn('kategori');
        });

        Schema::dropIfExists('pengumpulan_tugas_riwayat');

        Schema::table('tugas', function (Blueprint $table): void {
            $table->dropColumn('izinkan_pengumpulan_ulang');
        });

        Schema::dropIfExists('progres_materi');
        Schema::dropIfExists('pengumuman_dibaca');

        Schema::table('pengumuman', function (Blueprint $table): void {
            $table->dropColumn('path_lampiran');
        });
    }
};
