<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tugas extends Model
{
    protected $table = 'tugas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajaran_id',
        'judul',
        'instruksi',
        'path_lampiran',
        'bobot_nilai',
        'nilai_maksimal',
        'batas_pengumpulan',
        'izinkan_terlambat',
        'izinkan_pengumpulan_ulang',
        'is_dipublikasikan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'bobot_nilai' => 'integer',
            'nilai_maksimal' => 'integer',
            'batas_pengumpulan' => 'datetime',
            'izinkan_terlambat' => 'boolean',
            'izinkan_pengumpulan_ulang' => 'boolean',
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
     * @return HasMany<PengumpulanTugas, $this>
     */
    public function pengumpulanTugas(): HasMany
    {
        return $this->hasMany(PengumpulanTugas::class, 'tugas_id');
    }
}
