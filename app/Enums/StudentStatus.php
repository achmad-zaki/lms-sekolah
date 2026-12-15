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

    public function toDatabaseValue(): string
    {
        return match ($this) {
            self::Active => 'aktif',
            self::Pending => 'pindah',
            self::Inactive => 'nonaktif',
        };
    }

    public static function fromDatabase(string $status): self
    {
        return match ($status) {
            'aktif' => self::Active,
            'pindah' => self::Pending,
            'nonaktif', 'lulus' => self::Inactive,
            default => self::Active,
        };
    }
}
