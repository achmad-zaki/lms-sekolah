<?php

namespace App\Enums;

enum KelompokMapel: string
{
    case Umum = 'umum';
    case Peminatan = 'peminatan';
    case MuatanLokal = 'muatan_lokal';

    public function label(): string
    {
        return match ($this) {
            self::Umum => 'Umum',
            self::Peminatan => 'Peminatan',
            self::MuatanLokal => 'Muatan Lokal',
        };
    }
}
