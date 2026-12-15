<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fasilitas extends Model
{
    protected $table = 'fasilitas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'kategori',
        'deskripsi',
        'path_gambar',
        'kapasitas',
        'urutan',
        'is_aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kapasitas' => 'integer',
            'urutan' => 'integer',
            'is_aktif' => 'boolean',
        ];
    }
}
