<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Siswa extends Model
{
    protected $table = 'siswa';

    /** @param Builder<Siswa> $query */
    #[Scope]
    protected function forReport(Builder $query, string $search, int $kelasId): void
    {
        $query->when($search !== '', fn (Builder $q) => $q->where(fn (Builder $match) => $match
            ->where('nama_lengkap', 'like', "%{$search}%")
            ->orWhere('nis', 'like', "%{$search}%")))
            ->when($kelasId > 0, fn (Builder $q) => $q->whereHas('kelasSiswa',
                fn (Builder $membership) => $membership->where('kelas_id', $kelasId)->where('status', 'aktif')));
    }

    /**
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'nis',
        'nisn',
        'nama_lengkap',
        'jenis_kelamin',
        'tempat_lahir',
        'tanggal_lahir',
        'alamat',
        'no_telepon',
        'nama_orang_tua',
        'no_telepon_orang_tua',
        'tahun_masuk',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal_lahir' => 'date',
            'tahun_masuk' => 'integer',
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
     * @return HasMany<KelasSiswa, $this>
     */
    public function kelasSiswa(): HasMany
    {
        return $this->hasMany(KelasSiswa::class, 'siswa_id');
    }

    /**
     * @return BelongsToMany<Kelas, $this>
     */
    public function kelas(): BelongsToMany
    {
        return $this->belongsToMany(Kelas::class, 'kelas_siswa', 'siswa_id', 'kelas_id')
            ->withPivot(['tanggal_masuk', 'status'])
            ->withTimestamps();
    }

    /**
     * @return HasMany<PengumpulanTugas, $this>
     */
    public function pengumpulanTugas(): HasMany
    {
        return $this->hasMany(PengumpulanTugas::class, 'siswa_id');
    }

    /**
     * @return HasMany<Absensi, $this>
     */
    public function absensi(): HasMany
    {
        return $this->hasMany(Absensi::class, 'siswa_id');
    }

    /**
     * @return HasMany<PengerjaanKuis, $this>
     */
    public function pengerjaanKuis(): HasMany
    {
        return $this->hasMany(PengerjaanKuis::class, 'siswa_id');
    }

    /**
     * @return HasMany<ProgresMateri, $this>
     */
    public function progresMateri(): HasMany
    {
        return $this->hasMany(ProgresMateri::class, 'siswa_id');
    }
}
