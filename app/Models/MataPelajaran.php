<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MataPelajaran extends Model
{
    protected $table = 'mata_pelajaran';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'kode_mapel',
        'nama_mapel',
        'kelompok',
        'kkm',
        'deskripsi',
        'is_aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kkm' => 'integer',
            'is_aktif' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Pengajaran, $this>
     */
    public function pengajaran(): HasMany
    {
        return $this->hasMany(Pengajaran::class, 'mata_pelajaran_id');
    }
}
