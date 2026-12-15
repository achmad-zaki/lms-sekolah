<?php

namespace App\Enums;

enum StudentStatus: string
{
    case Active = 'active';
    case Pending = 'pending';
    case Inactive = 'inactive';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Aktif',
            self::Pending => 'Menunggu',
            self::Inactive => 'Nonaktif',
        };
    }
}
