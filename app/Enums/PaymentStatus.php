<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Paid = 'paid';
    case Pending = 'pending';
    case Overdue = 'overdue';

    public function label(): string
    {
        return match ($this) {
            self::Paid => 'Lunas',
            self::Pending => 'Menunggu',
            self::Overdue => 'Terlambat',
        };
    }
}
