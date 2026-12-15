<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SesiAbsensi extends Model
{
    protected $table = 'sesi_absensi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajaran_id',
        'tanggal',
        'pertemuan_ke',
        'materi_bahasan',
        'waktu_buka',
        'waktu_tutup',
        'is_terbuka',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal' => 'date',
            'pertemuan_ke' => 'integer',
            'waktu_buka' => 'datetime',
            'waktu_tutup' => 'datetime',
            'is_terbuka' => 'boolean',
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
     * @return HasMany<Absensi, $this>
     */
    public function absensi(): HasMany
    {
        return $this->hasMany(Absensi::class, 'sesi_absensi_id');
    }
}
