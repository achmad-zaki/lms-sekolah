<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pengumuman extends Model
{
    protected $table = 'pengumuman';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pembuat_id',
        'kelas_id',
        'judul',
        'isi',
        'path_lampiran',
        'target_role',
        'is_disematkan',
        'tanggal_publikasi',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_disematkan' => 'boolean',
            'tanggal_publikasi' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function pembuat(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pembuat_id');
    }

    /**
     * @return BelongsTo<Kelas, $this>
     */
    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class, 'kelas_id');
    }

    /**
     * @return HasMany<PengumumanDibaca, $this>
     */
    public function pembaca(): HasMany
    {
        return $this->hasMany(PengumumanDibaca::class, 'pengumuman_id');
    }
}
