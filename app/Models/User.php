<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use Notifiable;

    protected $table = 'users';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'nama',
        'username',
        'email',
        'password',
        'role',
        'foto_profil',
        'is_aktif',
        'wajib_ganti_password',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_aktif' => 'boolean',
            'wajib_ganti_password' => 'boolean',
        ];
    }

    /**
     * @return HasOne<Siswa, $this>
     */
    public function siswa(): HasOne
    {
        return $this->hasOne(Siswa::class, 'user_id');
    }

    /**
     * @return HasOne<Guru, $this>
     */
    public function guru(): HasOne
    {
        return $this->hasOne(Guru::class, 'user_id');
    }

    /**
     * @return HasMany<Pengumuman, $this>
     */
    public function pengumuman(): HasMany
    {
        return $this->hasMany(Pengumuman::class, 'pembuat_id');
    }

    /**
     * @return HasMany<Berita, $this>
     */
    public function berita(): HasMany
    {
        return $this->hasMany(Berita::class, 'penulis_id');
    }

    /**
     * @return HasMany<Absensi, $this>
     */
    public function absensiDicatat(): HasMany
    {
        return $this->hasMany(Absensi::class, 'dicatat_oleh');
    }
}
