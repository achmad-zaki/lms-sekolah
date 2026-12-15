<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Carbon\CarbonInterface;
use Database\Factories\TuitionPaymentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $student_id
 * @property string $package_name
 * @property int $amount
 * @property PaymentStatus $status
 * @property CarbonInterface|null $paid_at
 * @property CarbonInterface $due_date
 * @property string $academic_year
 * @property string $semester
 * @property-read Student|null $student
 */
class TuitionPayment extends Model
{
    /** @use HasFactory<TuitionPaymentFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'student_id',
        'package_name',
        'amount',
        'status',
        'paid_at',
        'due_date',
        'academic_year',
        'semester',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'status' => PaymentStatus::class,
            'paid_at' => 'date',
            'due_date' => 'date',
        ];
    }

    /**
     * @return BelongsTo<Student, $this>
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
