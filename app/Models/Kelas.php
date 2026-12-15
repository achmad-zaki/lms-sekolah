<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kelas extends Model
{
    protected $table = 'kelas';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'tahun_ajaran_id',
        'semester_id',
        'wali_kelas_id',
        'kode_kelas',
        'nama_kelas',
        'tingkat',
        'jurusan',
        'kapasitas',
        'is_aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kapasitas' => 'integer',
            'is_aktif' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<TahunAjaran, $this>
     */
    public function tahunAjaran(): BelongsTo
    {
        return $this->belongsTo(TahunAjaran::class, 'tahun_ajaran_id');
    }

    /**
     * @return BelongsTo<Semester, $this>
     */
    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class, 'semester_id');
    }

    /**
     * @return BelongsTo<Guru, $this>
     */
    public function waliKelas(): BelongsTo
    {
        return $this->belongsTo(Guru::class, 'wali_kelas_id');
    }

    /**
     * @return HasMany<KelasSiswa, $this>
     */
    public function kelasSiswa(): HasMany
    {
        return $this->hasMany(KelasSiswa::class, 'kelas_id');
    }

    /**
     * @return BelongsToMany<Siswa, $this>
     */
    public function siswa(): BelongsToMany
    {
        return $this->belongsToMany(Siswa::class, 'kelas_siswa', 'kelas_id', 'siswa_id')
            ->withPivot(['tanggal_masuk', 'status'])
            ->withTimestamps();
    }

    /**
     * @return HasMany<Pengajaran, $this>
     */
    public function pengajaran(): HasMany
    {
        return $this->hasMany(Pengajaran::class, 'kelas_id');
    }

    /**
     * @return HasMany<Pengumuman, $this>
     */
    public function pengumuman(): HasMany
    {
        return $this->hasMany(Pengumuman::class, 'kelas_id');
    }

    /**
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeAktifDiSemesterAktif(Builder $query): Builder
    {
        return $query
            ->where('is_aktif', true)
            ->whereHas('semester', fn (Builder $semesterQuery): Builder => $semesterQuery->where('is_aktif', true));
    }
}
