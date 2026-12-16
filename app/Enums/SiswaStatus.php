<?php

namespace App\Enums;

enum SiswaStatus: string
{
    case Aktif = 'aktif';
    case Lulus = 'lulus';
    case Pindah = 'pindah';
    case Nonaktif = 'nonaktif';

    public function enrollmentStatus(): string
    {
        return match ($this) {
            self::Aktif => 'aktif',
            self::Pindah => 'pindah',
            self::Lulus, self::Nonaktif => 'keluar',
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::Aktif => 'Aktif',
            self::Lulus => 'Lulus',
            self::Pindah => 'Pindah',
            self::Nonaktif => 'Nonaktif',
        };
    }
}
