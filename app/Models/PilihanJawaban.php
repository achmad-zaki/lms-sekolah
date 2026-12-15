<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PilihanJawaban extends Model
{
    protected $table = 'pilihan_jawaban';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'soal_id',
        'label',
        'teks_pilihan',
        'is_benar',
        'urutan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_benar' => 'boolean',
            'urutan' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Soal, $this>
     */
    public function soal(): BelongsTo
    {
        return $this->belongsTo(Soal::class, 'soal_id');
    }

    /**
     * @return HasMany<JawabanKuis, $this>
     */
    public function jawabanKuis(): HasMany
    {
        return $this->hasMany(JawabanKuis::class, 'pilihan_jawaban_id');
    }
}
