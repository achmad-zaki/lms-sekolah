<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JawabanKuis extends Model
{
    protected $table = 'jawaban_kuis';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengerjaan_kuis_id',
        'soal_id',
        'pilihan_jawaban_id',
        'jawaban_esai',
        'is_ragu',
        'is_benar',
        'nilai_diperoleh',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_ragu' => 'boolean',
            'is_benar' => 'boolean',
            'nilai_diperoleh' => 'decimal:2',
        ];
    }

    /**
     * @return BelongsTo<PengerjaanKuis, $this>
     */
    public function pengerjaanKuis(): BelongsTo
    {
        return $this->belongsTo(PengerjaanKuis::class, 'pengerjaan_kuis_id');
    }

    /**
     * @return BelongsTo<Soal, $this>
     */
    public function soal(): BelongsTo
    {
        return $this->belongsTo(Soal::class, 'soal_id');
    }

    /**
     * @return BelongsTo<PilihanJawaban, $this>
     */
    public function pilihanJawaban(): BelongsTo
    {
        return $this->belongsTo(PilihanJawaban::class, 'pilihan_jawaban_id');
    }
}
