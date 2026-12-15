<?php

namespace App\Enums;

enum StatusKepegawaian: string
{
    case Pns = 'pns';
    case Pppk = 'pppk';
    case Honorer = 'honorer';
    case TetapYayasan = 'tetap_yayasan';

    public function label(): string
    {
        return match ($this) {
            self::Pns => 'PNS',
            self::Pppk => 'PPPK',
            self::Honorer => 'Honorer',
            self::TetapYayasan => 'Tetap Yayasan',
        };
    }
}
