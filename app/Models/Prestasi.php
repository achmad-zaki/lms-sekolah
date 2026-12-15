<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Prestasi extends Model
{
    protected $table = 'prestasi';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'judul',
        'kategori',
        'tingkat',
        'peringkat',
        'nama_peraih',
        'tahun',
        'deskripsi',
        'path_gambar',
        'is_dipublikasikan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tahun' => 'integer',
            'is_dipublikasikan' => 'boolean',
        ];
    }
}
