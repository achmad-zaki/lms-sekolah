<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatPengumpulanTugas extends Model
{
    protected $table = 'pengumpulan_tugas_riwayat';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengumpulan_tugas_id',
        'catatan_siswa',
        'path_file',
        'tautan_jawaban',
        'waktu_pengumpulan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'waktu_pengumpulan' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<PengumpulanTugas, $this>
     */
    public function pengumpulanTugas(): BelongsTo
    {
        return $this->belongsTo(PengumpulanTugas::class, 'pengumpulan_tugas_id');
    }
}
