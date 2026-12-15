<?php

namespace App\Enums;

enum GradeLevel: string
{
    case GradeTen = 'X';
    case GradeEleven = 'XI';
    case GradeTwelve = 'XII';

    public function label(): string
    {
        return match ($this) {
            self::GradeTen => 'Kelas X',
            self::GradeEleven => 'Kelas XI',
            self::GradeTwelve => 'Kelas XII',
        };
    }
}
