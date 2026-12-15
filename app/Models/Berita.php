<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Berita extends Model
{
    protected $table = 'berita';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'penulis_id',
        'judul',
        'slug',
        'ringkasan',
        'konten',
        'path_gambar_utama',
        'kategori',
        'is_dipublikasikan',
        'tanggal_publikasi',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_dipublikasikan' => 'boolean',
            'tanggal_publikasi' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function penulis(): BelongsTo
    {
        return $this->belongsTo(User::class, 'penulis_id');
    }
}
