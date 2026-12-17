<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PengumpulanTugas extends Model
{
    protected $table = 'pengumpulan_tugas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'tugas_id',
        'siswa_id',
        'catatan_siswa',
        'path_file',
        'tautan_jawaban',
        'waktu_pengumpulan',
        'status',
        'nilai',
        'umpan_balik',
        'dinilai_oleh',
        'waktu_dinilai',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'waktu_pengumpulan' => 'datetime',
            'nilai' => 'decimal:2',
            'waktu_dinilai' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Tugas, $this>
     */
    public function tugas(): BelongsTo
    {
        return $this->belongsTo(Tugas::class, 'tugas_id');
    }

    /**
     * @return BelongsTo<Siswa, $this>
     */
    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class, 'siswa_id');
    }

    /**
     * @return BelongsTo<Guru, $this>
     */
    public function penilai(): BelongsTo
    {
        return $this->belongsTo(Guru::class, 'dinilai_oleh');
    }

    /**
     * @return HasMany<RiwayatPengumpulanTugas, $this>
     */
    public function riwayat(): HasMany
    {
        return $this->hasMany(RiwayatPengumpulanTugas::class, 'pengumpulan_tugas_id');
    }
}
