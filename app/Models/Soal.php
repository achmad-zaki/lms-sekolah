<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Soal extends Model
{
    protected $table = 'soal';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'kuis_id',
        'tipe',
        'pertanyaan',
        'path_gambar',
        'bobot',
        'urutan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'bobot' => 'decimal:2',
            'urutan' => 'integer',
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
     * @return HasMany<PilihanJawaban, $this>
     */
    public function pilihanJawaban(): HasMany
    {
        return $this->hasMany(PilihanJawaban::class, 'soal_id');
    }

    /**
     * @return HasMany<JawabanKuis, $this>
     */
    public function jawabanKuis(): HasMany
    {
        return $this->hasMany(JawabanKuis::class, 'soal_id');
    }
}
