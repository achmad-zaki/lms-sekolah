<?php

namespace App\Enums;

enum TipeMateri: string
{
    case Dokumen = 'dokumen';
    case Video = 'video';
    case Tautan = 'tautan';
    case Teks = 'teks';

    public function label(): string
    {
        return match ($this) {
            self::Dokumen => 'Dokumen',
            self::Video => 'Video',
            self::Tautan => 'Tautan',
            self::Teks => 'Teks',
        };
    }
}
