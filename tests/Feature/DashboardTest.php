<?php

use App\Models\Absensi;
use App\Models\Kelas;
use App\Models\MataPelajaran;
use App\Models\Pengajaran;
use App\Models\PengumpulanTugas;
use App\Models\SesiAbsensi;
use App\Models\User;
use Database\Seeders\LmsDataSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('dashboard shows database metrics and records for the active semester', function () {
    $this->travelTo(now()->setDate(2026, 3, 31)->startOfDay());
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();
    $class = Kelas::query()->where('kode_kelas', 'X-A')->firstOrFail();
    $students = $class->siswa()->orderBy('siswa.id')->limit(2)->get();
    $subjectId = MataPelajaran::query()->where('kode_mapel', 'MTK-01')->value('id');
    $teaching = Pengajaran::query()->create([
        'kelas_id' => $class->id,
        'mata_pelajaran_id' => $subjectId,
        'guru_id' => $class->wali_kelas_id,
        'is_aktif' => true,
    ]);
    $task = $teaching->tugas()->create([
        'judul' => 'Tugas Dashboard',
        'batas_pengumpulan' => now(),
    ]);
    PengumpulanTugas::query()->create([
        'tugas_id' => $task->id,
        'siswa_id' => $students[0]->id,
        'waktu_pengumpulan' => now(),
        'status' => 'dikumpulkan',
    ]);
    $session = SesiAbsensi::query()->create([
        'pengajaran_id' => $teaching->id,
        'tanggal' => now()->subDay()->toDateString(),
        'pertemuan_ke' => 1,
    ]);
    foreach (['hadir', 'sakit'] as $index => $status) {
        Absensi::query()->create([
            'sesi_absensi_id' => $session->id,
            'siswa_id' => $students[$index]->id,
            'status' => $status,
            'dicatat_oleh' => $admin->id,
        ]);
    }

    $this->actingAs($admin)->get('/admin/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('filters.semester', 'genap')
            ->where('kpis.active_students.value', 25)
            ->where('kpis.active_classes.value', 6)
            ->where('kpis.active_classes.subject_total', 1)
            ->where('kpis.submissions.value', 1)
            ->where('kpis.paid_tuition.value', 0)
            ->has('enrollmentChart', 6)
            ->where('enrollmentChart.4.key', '2026-02')
            ->where('enrollmentChart.5.count', 30)
            ->has('attendanceChart.days', 15)
            ->where('attendanceChart.series.0.values.13', 50)
            ->where('attendanceChart.series.0.values.14', null)
            ->has('latestRegistrations', 6)
            ->where('latestRegistrations.0.id', $students[0]->id)
            ->where('latestRegistrations.0.name', 'Aditya Pratama')
            ->has('latestPayments', 0)
            ->where('quickEntryOptions.classes.0.id', $class->id)
        );
});

test('dashboard query filters update enrollment range, attendance days, and payment period', function () {
    $this->travelTo(now()->setDate(2026, 3, 31)->startOfDay());
    $this->seed(LmsDataSeeder::class);
    $admin = User::query()->where('role', 'admin')->firstOrFail();

    $this->actingAs($admin)->get(route('admin.dashboard', [
        'semester' => 'ganjil',
        'enrollment_range' => '12m',
        'attendance_days' => 7,
        'payment_period' => 'all',
    ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('dashboard')
            ->where('filters.semester', 'ganjil')
            ->where('filters.enrollment_range', '12m')
            ->where('filters.attendance_days', 7)
            ->where('filters.payment_period', 'all')
            ->where('kpis.active_classes.value', 2)
            ->where('kpis.active_students.value', 4)
            ->has('enrollmentChart', 12)
            ->has('attendanceChart.days', 7)
            ->has('latestRegistrations', 4)
            ->has('quickEntryOptions.classes', 0)
            ->has('latestPayments', 0)
        );
});
