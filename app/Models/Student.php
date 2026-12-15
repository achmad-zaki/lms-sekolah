<?php

namespace App\Models;

use App\Enums\StudentStatus;
use Carbon\CarbonInterface;
use Database\Factories\StudentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $student_number
 * @property string $name
 * @property string|null $email
 * @property int $school_class_id
 * @property StudentStatus $status
 * @property CarbonInterface $enrolled_at
 * @property string $academic_year
 * @property-read SchoolClass|null $schoolClass
 */
class Student extends Model
{
    /** @use HasFactory<StudentFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'student_number',
        'name',
        'email',
        'school_class_id',
        'status',
        'enrolled_at',
        'academic_year',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => StudentStatus::class,
            'enrolled_at' => 'date',
        ];
    }

    /**
     * @return BelongsTo<SchoolClass, $this>
     */
    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    /**
     * @return HasMany<AssignmentSubmission, $this>
     */
    public function assignmentSubmissions(): HasMany
    {
        return $this->hasMany(AssignmentSubmission::class);
    }

    /**
     * @return HasMany<TuitionPayment, $this>
     */
    public function tuitionPayments(): HasMany
    {
        return $this->hasMany(TuitionPayment::class);
    }
}
