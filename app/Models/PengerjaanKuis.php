<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PengerjaanKuis extends Model
{
    protected $table = 'pengerjaan_kuis';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'kuis_id',
        'siswa_id',
        'percobaan_ke',
        'waktu_mulai',
        'waktu_selesai',
        'status',
        'nilai_akhir',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'percobaan_ke' => 'integer',
            'waktu_mulai' => 'datetime',
            'waktu_selesai' => 'datetime',
            'nilai_akhir' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<Kuis, $this>
     */
    public function kuis(): BelongsTo
    {
        return $this->belongsTo(Kuis::class, 'kuis_id');
    }

    /**
     * @return BelongsTo<Siswa, $this>
     */
    public function siswa(): BelongsTo
    {
        return $this->belongsTo(Siswa::class, 'siswa_id');
    }

    /**
     * @return HasMany<JawabanKuis, $this>
     */
    public function jawabanKuis(): HasMany
    {
        return $this->hasMany(JawabanKuis::class, 'pengerjaan_kuis_id');
    }
}
