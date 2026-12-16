<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JadwalPelajaran extends Model
{
    protected $table = 'jadwal_pelajaran';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'pengajaran_id',
        'hari',
        'jam_mulai',
        'jam_selesai',
        'ruangan',
    ];

    /**
     * @return BelongsTo<Pengajaran, $this>
     */
    public function pengajaran(): BelongsTo
    {
        return $this->belongsTo(Pengajaran::class, 'pengajaran_id');
    }

    public static function hasScheduleConflict(
        int $pengajaranId,
        string $hari,
        string $jamMulai,
        string $jamSelesai,
        ?int $ignoreId = null,
    ): bool {
        $pengajaran = Pengajaran::query()->find($pengajaranId);
        if ($pengajaran === null) {
            return false;
        }

        $startTime = strlen($jamMulai) === 5 ? "{$jamMulai}:00" : $jamMulai;
        $endTime = strlen($jamSelesai) === 5 ? "{$jamSelesai}:00" : $jamSelesai;

        return self::query()
            ->where('hari', $hari)
            ->when($ignoreId !== null, fn (Builder $query): Builder => $query->whereKeyNot($ignoreId))
            ->where('jam_mulai', '<', $endTime)
            ->where('jam_selesai', '>', $startTime)
            ->whereHas('pengajaran', function (Builder $query) use ($pengajaran): void {
                $query->where('kelas_id', $pengajaran->kelas_id)
                    ->orWhere('guru_id', $pengajaran->guru_id);
            })
            ->exists();
    }
}
