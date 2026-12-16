<?php

namespace App\Enums;

enum TingkatPrestasi: string
{
    case Sekolah = 'sekolah';
    case Kota = 'kota';
    case Provinsi = 'provinsi';
    case Nasional = 'nasional';
    case Internasional = 'internasional';

    public function label(): string
    {
        return match ($this) {
            self::Sekolah => 'Sekolah',
            self::Kota => 'Kota / Kabupaten',
            self::Provinsi => 'Provinsi',
            self::Nasional => 'Nasional',
            self::Internasional => 'Internasional',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $tingkat): array => [
                'value' => $tingkat->value,
                'label' => $tingkat->label(),
            ],
            self::cases(),
        );
    }
}
