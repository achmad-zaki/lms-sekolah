<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProfilSekolah extends Model
{
    protected $table = 'profil_sekolah';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama_sekolah',
        'npsn',
        'akreditasi',
        'visi',
        'misi',
        'sejarah',
        'sambutan_kepala_sekolah',
        'nama_kepala_sekolah',
        'path_foto_kepala_sekolah',
        'path_logo',
        'alamat',
        'telepon',
        'email',
        'jam_operasional',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [];
    }
}
