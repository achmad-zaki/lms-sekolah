<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Materi extends Model
{
    protected $table = 'materi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajaran_id',
        'judul',
        'deskripsi',
        'tipe',
        'path_file',
        'tautan_eksternal',
        'urutan',
        'is_dipublikasikan',
        'tanggal_publikasi',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'is_dipublikasikan' => 'boolean',
            'tanggal_publikasi' => 'datetime',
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
     * @return HasMany<ProgresMateri, $this>
     */
    public function progresMateri(): HasMany
    {
        return $this->hasMany(ProgresMateri::class, 'materi_id');
    }
}
