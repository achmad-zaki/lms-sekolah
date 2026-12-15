<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Guru extends Model
{
    protected $table = 'guru';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'nip',
        'nuptk',
        'nama_lengkap',
        'jenis_kelamin',
        'bidang_keahlian',
        'pendidikan_terakhir',
        'no_telepon',
        'alamat',
        'status_kepegawaian',
        'is_aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_aktif' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return HasMany<Kelas, $this>
     */
    public function kelasWali(): HasMany
    {
        return $this->hasMany(Kelas::class, 'wali_kelas_id');
    }

    /**
     * @return HasMany<Pengajaran, $this>
     */
    public function pengajaran(): HasMany
    {
        return $this->hasMany(Pengajaran::class, 'guru_id');
    }

    /**
     * @return HasMany<PengumpulanTugas, $this>
     */
    public function penilaianTugas(): HasMany
    {
        return $this->hasMany(PengumpulanTugas::class, 'dinilai_oleh');
    }
}
