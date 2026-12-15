<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JadwalPelajaran extends Model
{
    protected $table = 'jadwal_pelajaran';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajaran_id',
        'hari',
        'jam_mulai',
        'jam_selesai',
        'ruangan',
    ];

    /**
     * @return BelongsTo<Pengajaran, $this>
     */
    public function pengajaran(): BelongsTo
    {
        return $this->belongsTo(Pengajaran::class, 'pengajaran_id');
    }
}
