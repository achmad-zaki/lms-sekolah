<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Galeri extends Model
{
    protected $table = 'galeri';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'judul',
        'kategori',
        'deskripsi',
        'path_file',
        'tanggal_kegiatan',
        'is_dipublikasikan',
        'urutan',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_kegiatan' => 'date',
            'is_dipublikasikan' => 'boolean',
            'urutan' => 'integer',
        ];
    }
}
