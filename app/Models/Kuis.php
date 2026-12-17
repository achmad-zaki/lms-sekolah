<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kuis extends Model
{
    protected $table = 'kuis';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajaran_id',
        'judul',
        'kategori',
        'deskripsi',
        'durasi_menit',
        'waktu_mulai',
        'waktu_selesai',
        'acak_soal',
        'tampilkan_nilai',
        'maksimal_percobaan',
        'is_dipublikasikan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'durasi_menit' => 'integer',
            'waktu_mulai' => 'datetime',
            'waktu_selesai' => 'datetime',
            'acak_soal' => 'boolean',
            'tampilkan_nilai' => 'boolean',
            'maksimal_percobaan' => 'integer',
            'is_dipublikasikan' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Pengajaran, $this>
     */
    public function pengajaran(): BelongsTo
    {
        return $this->belongsTo(Pengajaran::class, 'pengajaran_id');
    }

    /**
     * @return HasMany<Soal, $this>
     */
    public function soal(): HasMany
    {
        return $this->hasMany(Soal::class, 'kuis_id');
    }

    /**
     * @return HasMany<PengerjaanKuis, $this>
     */
    public function pengerjaanKuis(): HasMany
    {
        return $this->hasMany(PengerjaanKuis::class, 'kuis_id');
    }
}
