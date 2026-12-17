<?php

namespace App\Models;

use App\Enums\SiswaStatus;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use Notifiable;

    protected $table = 'users';

    public function canLogin(): bool
    {
        return $this->is_aktif
            && ($this->role !== 'siswa' || ! $this->siswa()->where('status', '!=', SiswaStatus::Aktif->value)->exists())
            && ($this->role !== 'guru' || ! $this->guru()->where('is_aktif', false)->exists());
    }

    public function canAccessPortal(): bool
    {
        return $this->canLogin() && ! $this->wajib_ganti_password;
    }

    /** @return Attribute<string|null, string|null> */
    protected function email(): Attribute
    {
        return Attribute::make(set: fn (?string $value): ?string => $value === null ? null : mb_strtolower($value));
    }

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
        'preferensi_notifikasi',
        'tema',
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
            'preferensi_notifikasi' => 'array',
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
