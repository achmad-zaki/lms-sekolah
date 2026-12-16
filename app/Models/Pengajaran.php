<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pengajaran extends Model
{
    protected $table = 'pengajaran';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'kelas_id',
        'mata_pelajaran_id',
        'guru_id',
        'kkm',
        'is_aktif',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kkm' => 'integer',
            'is_aktif' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Kelas, $this>
     */
    public function kelas(): BelongsTo
    {
        return $this->belongsTo(Kelas::class, 'kelas_id');
    }

    /**
     * @return BelongsTo<MataPelajaran, $this>
     */
    public function mataPelajaran(): BelongsTo
    {
        return $this->belongsTo(MataPelajaran::class, 'mata_pelajaran_id');
    }

    /**
     * @return BelongsTo<Guru, $this>
     */
    public function guru(): BelongsTo
    {
        return $this->belongsTo(Guru::class, 'guru_id');
    }

    /**
     * @return HasMany<JadwalPelajaran, $this>
     */
    public function jadwalPelajaran(): HasMany
    {
        return $this->hasMany(JadwalPelajaran::class, 'pengajaran_id');
    }

    /**
     * @return HasMany<Materi, $this>
     */
    public function materi(): HasMany
    {
        return $this->hasMany(Materi::class, 'pengajaran_id');
    }

    /**
     * @return HasMany<Tugas, $this>
     */
    public function tugas(): HasMany
    {
        return $this->hasMany(Tugas::class, 'pengajaran_id');
    }

    /**
     * @return HasMany<SesiAbsensi, $this>
     */
    public function sesiAbsensi(): HasMany
    {
        return $this->hasMany(SesiAbsensi::class, 'pengajaran_id');
    }

    /**
     * @return HasMany<Kuis, $this>
     */
    public function kuis(): HasMany
    {
        return $this->hasMany(Kuis::class, 'pengajaran_id');
    }

    /**
     * @return list<array{id: int, label: string}>
     */
    public static function opsiAktif(): array
    {
        return array_values(self::query()
            ->with(['kelas', 'mataPelajaran', 'guru'])
            ->where('is_aktif', true)
            ->orderByDesc('id')
            ->get()
            ->map(function (self $pengajaran): array {
                $kelasNama = $pengajaran->kelas->nama_kelas ?? '-';
                $mapelNama = $pengajaran->mataPelajaran->nama_mapel ?? '-';
                $guruNama = $pengajaran->guru->nama_lengkap ?? '-';

                return [
                    'id' => $pengajaran->id,
                    'label' => "{$kelasNama} · {$mapelNama} ({$guruNama})",
                ];
            })
            ->all());
    }
}
