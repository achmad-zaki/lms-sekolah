<?php

namespace App\Http\Controllers\Admin;

use App\Enums\HariPelajaran;
use App\Enums\JenisSemester;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreJadwalPelajaranRequest;
use App\Http\Requests\UpdateJadwalPelajaranRequest;
use App\Models\Guru;
use App\Models\JadwalPelajaran;
use App\Models\Kelas;
use App\Models\Pengajaran;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class JadwalPelajaranController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $hari = $request->string('hari')->toString();
        $kelasId = $request->integer('kelas_id');
        $guruId = $request->integer('guru_id');

        if (HariPelajaran::tryFrom($hari) === null) {
            $hari = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = JadwalPelajaran::query()->count();
        $classesCount = JadwalPelajaran::query()
            ->join('pengajaran', 'jadwal_pelajaran.pengajaran_id', '=', 'pengajaran.id')
            ->distinct('pengajaran.kelas_id')
            ->count('pengajaran.kelas_id');
        $teachersCount = JadwalPelajaran::query()
            ->join('pengajaran', 'jadwal_pelajaran.pengajaran_id', '=', 'pengajaran.id')
            ->distinct('pengajaran.guru_id')
            ->count('pengajaran.guru_id');

        $assignments = Pengajaran::query()
            ->with(['kelas.tahunAjaran', 'kelas.semester', 'mataPelajaran', 'guru'])
            ->where('is_aktif', true)
            ->orderByDesc('id')
            ->get();

        $classes = Kelas::query()
            ->where('is_aktif', true)
            ->orderByRaw("CASE tingkat WHEN 'X' THEN 1 WHEN 'XI' THEN 2 WHEN 'XII' THEN 3 ELSE 4 END")
            ->orderBy('nama_kelas')
            ->get(['id', 'nama_kelas']);

        $teachers = Guru::query()
            ->where('is_aktif', true)
            ->orderBy('nama_lengkap')
            ->get(['id', 'nama_lengkap', 'nip']);

        $paginator = JadwalPelajaran::query()
            ->with(['pengajaran.kelas.tahunAjaran', 'pengajaran.kelas.semester', 'pengajaran.mataPelajaran', 'pengajaran.guru'])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('ruangan', 'like', "%{$search}%")
                        ->orWhereHas('pengajaran.kelas', fn (Builder $q): Builder => $q->where('nama_kelas', 'like', "%{$search}%"))
                        ->orWhereHas('pengajaran.mataPelajaran', fn (Builder $q): Builder => $q->where('nama_mapel', 'like', "%{$search}%"))
                        ->orWhereHas('pengajaran.guru', fn (Builder $q): Builder => $q->where('nama_lengkap', 'like', "%{$search}%"));
                });
            })
            ->when($hari !== '', fn (Builder $query): Builder => $query->where('hari', $hari))
            ->when($kelasId > 0, fn (Builder $query): Builder => $query->whereHas('pengajaran', fn (Builder $q): Builder => $q->where('kelas_id', $kelasId)))
            ->when($guruId > 0, fn (Builder $query): Builder => $query->whereHas('pengajaran', fn (Builder $q): Builder => $q->where('guru_id', $guruId)))
            ->orderByRaw("CASE hari WHEN 'senin' THEN 1 WHEN 'selasa' THEN 2 WHEN 'rabu' THEN 3 WHEN 'kamis' THEN 4 WHEN 'jumat' THEN 5 ELSE 6 END")
            ->orderBy('jam_mulai')
            ->paginate($perPage);

        $schedules = $paginator->getCollection()
            ->map(function (JadwalPelajaran $jadwal): array {
                $day = HariPelajaran::from($jadwal->hari);
                $pengajaran = $jadwal->pengajaran;
                $kelas = $pengajaran?->kelas;
                $semesterLabel = $kelas?->semester !== null
                    ? JenisSemester::from($kelas->semester->jenis)->label()
                    : '-';
                $tahunAjaranNama = $kelas->tahunAjaran->nama ?? '-';

                return [
                    'id' => $jadwal->id,
                    'pengajaran_id' => $jadwal->pengajaran_id,
                    'kelas_nama' => $kelas->nama_kelas ?? '-',
                    'periode_label' => "{$tahunAjaranNama} ({$semesterLabel})",
                    'mapel_nama' => $pengajaran->mataPelajaran->nama_mapel ?? '-',
                    'mapel_kode' => $pengajaran->mataPelajaran->kode_mapel ?? '-',
                    'guru_nama' => $pengajaran->guru->nama_lengkap ?? '-',
                    'hari' => $day->value,
                    'hari_label' => $day->label(),
                    'jam_mulai' => substr((string) $jadwal->jam_mulai, 0, 5),
                    'jam_selesai' => substr((string) $jadwal->jam_selesai, 0, 5),
                    'ruangan' => $jadwal->ruangan,
                ];
            })
            ->all();

        return Inertia::render('schedules/index', [
            'filters' => [
                'search' => $search,
                'hari' => $hari,
                'kelas_id' => $kelasId > 0 ? $kelasId : null,
                'guru_id' => $guruId > 0 ? $guruId : null,
            ],
            'summary' => [
                'total' => $totalCount,
                'classes' => $classesCount,
                'teachers' => $teachersCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'schedules' => $schedules,
            'assignments' => $assignments->map(function (Pengajaran $pengajaran): array {
                $kelasNama = $pengajaran->kelas->nama_kelas ?? '-';
                $mapelNama = $pengajaran->mataPelajaran->nama_mapel ?? '-';
                $guruNama = $pengajaran->guru->nama_lengkap ?? '-';

                return [
                    'id' => $pengajaran->id,
                    'label' => "{$kelasNama} · {$mapelNama} ({$guruNama})",
                ];
            })->all(),
            'classes' => $classes->map(fn (Kelas $kelas): array => [
                'id' => $kelas->id,
                'nama_kelas' => $kelas->nama_kelas,
            ])->all(),
            'teachers' => $teachers->map(fn (Guru $guru): array => [
                'id' => $guru->id,
                'nama_lengkap' => $guru->nama_lengkap,
                'nip' => $guru->nip,
            ])->all(),
        ]);
    }

    public function store(StoreJadwalPelajaranRequest $request): RedirectResponse
    {
        $this->saveSchedule($request, new JadwalPelajaran);

        return back()->with('success', 'Jadwal pelajaran berhasil disimpan.');
    }

    public function update(UpdateJadwalPelajaranRequest $request, JadwalPelajaran $jadwalPelajaran): RedirectResponse
    {
        $this->saveSchedule($request, $jadwalPelajaran);

        return back()->with('success', 'Jadwal pelajaran berhasil diperbarui.');
    }

    private function saveSchedule(Request $request, JadwalPelajaran $schedule): void
    {
        $assignmentId = $request->integer('pengajaran_id');
        $semesterId = Pengajaran::query()->with('kelas')->findOrFail($assignmentId)->kelas->semester_id;
        $day = HariPelajaran::from($request->string('hari')->toString())->value;
        $start = $request->string('jam_mulai')->toString();
        $end = $request->string('jam_selesai')->toString();

        DB::transaction(function () use ($request, $schedule, $assignmentId, $semesterId, $day, $start, $end): void {
            DB::table('semester')->where('id', $semesterId)->update(['id' => DB::raw('id')]);
            if (JadwalPelajaran::hasScheduleConflict($assignmentId, $day, $start, $end, $schedule->id)) {
                throw ValidationException::withMessages(['jam_mulai' => 'Jadwal bentrok dengan jadwal kelas atau guru pada hari dan jam tersebut.']);
            }
            $schedule->fill([
                'pengajaran_id' => $assignmentId,
                'hari' => $day,
                'jam_mulai' => $start.':00',
                'jam_selesai' => $end.':00',
                'ruangan' => $request->input('ruangan'),
            ])->save();
        }, 3);
    }

    public function destroy(JadwalPelajaran $jadwalPelajaran): RedirectResponse
    {
        $jadwalPelajaran->delete();

        return back()->with('success', 'Jadwal pelajaran berhasil dihapus.');
    }
}
