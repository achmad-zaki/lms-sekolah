<?php

namespace App\Models;

use App\Enums\GradeLevel;
use Carbon\CarbonInterface;
use Database\Factories\DailyAttendanceSummaryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property CarbonInterface $recorded_date
 * @property GradeLevel $grade_level
 * @property string $academic_year
 * @property string $semester
 * @property int $present_count
 * @property int $total_count
 * @property float $attendance_rate
 */
class DailyAttendanceSummary extends Model
{
    /** @use HasFactory<DailyAttendanceSummaryFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'recorded_date',
        'grade_level',
        'academic_year',
        'semester',
        'present_count',
        'total_count',
        'attendance_rate',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'recorded_date' => 'date',
            'grade_level' => GradeLevel::class,
            'present_count' => 'integer',
            'total_count' => 'integer',
            'attendance_rate' => 'float',
        ];
    }
}
