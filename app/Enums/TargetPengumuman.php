<?php

namespace App\Enums;

enum TargetPengumuman: string
{
    case Semua = 'semua';
    case Guru = 'guru';
    case Siswa = 'siswa';

    public function label(): string
    {
        return match ($this) {
            self::Semua => 'Semua Pengguna',
            self::Guru => 'Guru',
            self::Siswa => 'Siswa',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            static fn (self $target): array => [
                'value' => $target->value,
                'label' => $target->label(),
            ],
            self::cases(),
        );
    }
}
