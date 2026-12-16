<?php

use App\Enums\UserRole;
use App\Http\Controllers\Admin\AbsensiController as AdminAbsensiController;
use App\Http\Controllers\Admin\AkunController as AdminAkunController;
use App\Http\Controllers\Admin\BeritaController as AdminBeritaController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\FasilitasController as AdminFasilitasController;
use App\Http\Controllers\Admin\GaleriController as AdminGaleriController;
use App\Http\Controllers\Admin\GuruController as AdminGuruController;
use App\Http\Controllers\Admin\JadwalPelajaranController as AdminJadwalPelajaranController;
use App\Http\Controllers\Admin\KelasController as AdminKelasController;
use App\Http\Controllers\Admin\KuisController as AdminKuisController;
use App\Http\Controllers\Admin\MataPelajaranController as AdminMataPelajaranController;
use App\Http\Controllers\Admin\MateriController as AdminMateriController;
use App\Http\Controllers\Admin\PengajaranController as AdminPengajaranController;
use App\Http\Controllers\Admin\PengaturanController as AdminPengaturanController;
use App\Http\Controllers\Admin\PengumumanController as AdminPengumumanController;
use App\Http\Controllers\Admin\PenilaianController as AdminPenilaianController;
use App\Http\Controllers\Admin\PrestasiController as AdminPrestasiController;
use App\Http\Controllers\Admin\ProfilSekolahController as AdminProfilSekolahController;
use App\Http\Controllers\Admin\RekapAbsensiController as AdminRekapAbsensiController;
use App\Http\Controllers\Admin\RekapNilaiController as AdminRekapNilaiController;
use App\Http\Controllers\Admin\SemesterController as AdminSemesterController;
use App\Http\Controllers\Admin\SiswaController as AdminSiswaController;
use App\Http\Controllers\Admin\TahunAjaranController as AdminTahunAjaranController;
use App\Http\Controllers\Admin\TugasController as AdminTugasController;
use App\Http\Controllers\Guru\AbsensiController as GuruAbsensiController;
use App\Http\Controllers\Guru\DashboardController as GuruDashboardController;
use App\Http\Controllers\Guru\JadwalPelajaranController as GuruJadwalPelajaranController;
use App\Http\Controllers\Guru\KuisController as GuruKuisController;
use App\Http\Controllers\Guru\MateriController as GuruMateriController;
use App\Http\Controllers\Guru\PengumpulanTugasController as GuruPengumpulanTugasController;
use App\Http\Controllers\Guru\PengumumanController as GuruPengumumanController;
use App\Http\Controllers\Guru\PenilaianController as GuruPenilaianController;
use App\Http\Controllers\Guru\SesiAbsensiController as GuruSesiAbsensiController;
use App\Http\Controllers\Guru\TugasController as GuruTugasController;
use App\Http\Controllers\Publik\BerandaController;
use App\Http\Controllers\Publik\BeritaController as PublikBeritaController;
use App\Http\Controllers\Publik\FasilitasController as PublikFasilitasController;
use App\Http\Controllers\Publik\GaleriController as PublikGaleriController;
use App\Http\Controllers\Publik\PrestasiController as PublikPrestasiController;
use App\Http\Controllers\Publik\ProfilSekolahController as PublikProfilSekolahController;
use App\Http\Controllers\Siswa\AbsensiController as SiswaAbsensiController;
use App\Http\Controllers\Siswa\DashboardController as SiswaDashboardController;
use App\Http\Controllers\Siswa\JadwalPelajaranController as SiswaJadwalPelajaranController;
use App\Http\Controllers\Siswa\KuisController as SiswaKuisController;
use App\Http\Controllers\Siswa\MateriController as SiswaMateriController;
use App\Http\Controllers\Siswa\NilaiController as SiswaNilaiController;
use App\Http\Controllers\Siswa\PengerjaanKuisController as SiswaPengerjaanKuisController;
use App\Http\Controllers\Siswa\PengumpulanTugasController as SiswaPengumpulanTugasController;
use App\Http\Controllers\Siswa\PengumumanController as SiswaPengumumanController;
use App\Http\Controllers\Siswa\TugasController as SiswaTugasController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Rute Publik
|--------------------------------------------------------------------------
*/
Route::get('/', [BerandaController::class, 'index'])->name('home');
Route::get('/dashboard', function (Request $request): RedirectResponse {
    $user = $request->user();

    if ($user === null || ! $user->is_aktif) {
        abort(403, 'Akun Anda tidak aktif atau tidak memiliki akses.');
    }

    $role = UserRole::from($user->role);

    return to_route($role->dashboardRouteName(), $role === UserRole::Admin ? $request->query() : []);
})->middleware(['auth'])->name('dashboard');
Route::get('/profil-sekolah', [PublikProfilSekolahController::class, 'index'])->name('publik.profil-sekolah');
Route::resource('berita', PublikBeritaController::class)->only(['index', 'show'])->names('publik.berita');
Route::resource('fasilitas', PublikFasilitasController::class)->only(['index', 'show'])->names('publik.fasilitas');
Route::resource('prestasi', PublikPrestasiController::class)->only(['index', 'show'])->names('publik.prestasi');
Route::resource('galeri', PublikGaleriController::class)->only(['index', 'show'])->names('publik.galeri');

/*
|--------------------------------------------------------------------------
| Rute Admin
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->name('admin.')->middleware(['auth', 'role:admin'])->group(function (): void {
    Route::get('/', fn (Request $request): RedirectResponse => to_route('admin.dashboard', $request->query()));
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::resource('siswa', AdminSiswaController::class)->except(['create', 'show', 'edit']);
    Route::resource('guru', AdminGuruController::class)->except(['create', 'show', 'edit']);
    Route::resource('mata-pelajaran', AdminMataPelajaranController::class)->except(['create', 'show', 'edit']);
    Route::resource('tahun-ajaran', AdminTahunAjaranController::class)->except(['create', 'show', 'edit']);
    Route::resource('semester', AdminSemesterController::class)->except(['create', 'show', 'edit']);
    Route::resource('kelas', AdminKelasController::class)->except(['create', 'show', 'edit'])->parameters(['kelas' => 'kelas']);
    Route::resource('pengajaran', AdminPengajaranController::class)->except(['create', 'show', 'edit']);
    Route::resource('jadwal-pelajaran', AdminJadwalPelajaranController::class)->except(['create', 'show', 'edit']);
    Route::resource('materi', AdminMateriController::class)->except(['create', 'show', 'edit']);
    Route::resource('tugas', AdminTugasController::class)->except(['create', 'show', 'edit'])->parameters(['tugas' => 'tugas']);
    Route::resource('kuis', AdminKuisController::class)->except(['create', 'show', 'edit'])->parameters(['kuis' => 'kuis']);
    Route::resource('penilaian', AdminPenilaianController::class)->only(['index']);
    Route::resource('absensi', AdminAbsensiController::class)->except(['create', 'edit'])->parameters(['absensi' => 'sesiAbsensi']);
    Route::put('absensi/{sesiAbsensi}/kehadiran', [AdminAbsensiController::class, 'simpanKehadiran'])->name('absensi.kehadiran');
    Route::resource('pengumuman', AdminPengumumanController::class)->except(['create', 'show', 'edit']);

    Route::get('/profil-sekolah', [AdminProfilSekolahController::class, 'index'])->name('profil-sekolah.index');
    Route::put('/profil-sekolah', [AdminProfilSekolahController::class, 'update'])->name('profil-sekolah.update');

    Route::resource('berita', AdminBeritaController::class)->except(['create', 'show', 'edit'])->parameters(['berita' => 'berita']);
    Route::resource('fasilitas', AdminFasilitasController::class)->except(['create', 'show', 'edit'])->parameters(['fasilitas' => 'fasilitas']);
    Route::resource('prestasi', AdminPrestasiController::class)->except(['create', 'show', 'edit'])->parameters(['prestasi' => 'prestasi']);
    Route::resource('galeri', AdminGaleriController::class)->except(['create', 'show', 'edit'])->parameters(['galeri' => 'galeri']);
    Route::get('rekap-absensi/export', [AdminRekapAbsensiController::class, 'export'])->name('rekap-absensi.export');
    Route::get('rekap-absensi/pdf', [AdminRekapAbsensiController::class, 'exportPdf'])->name('rekap-absensi.pdf');
    Route::resource('rekap-absensi', AdminRekapAbsensiController::class)->only(['index']);
    Route::get('rekap-nilai/export', [AdminRekapNilaiController::class, 'export'])->name('rekap-nilai.export');
    Route::get('rekap-nilai/pdf', [AdminRekapNilaiController::class, 'exportPdf'])->name('rekap-nilai.pdf');
    Route::resource('rekap-nilai', AdminRekapNilaiController::class)->only(['index']);
    Route::resource('akun', AdminAkunController::class);

    Route::get('/pengaturan', [AdminPengaturanController::class, 'index'])->name('pengaturan.index');
    Route::put('/pengaturan', [AdminPengaturanController::class, 'update'])->name('pengaturan.update');
});

/*
|--------------------------------------------------------------------------
| Rute Guru
|--------------------------------------------------------------------------
*/
Route::prefix('guru')->name('guru.')->middleware(['auth', 'role:guru'])->group(function (): void {
    Route::get('/', [GuruDashboardController::class, 'index'])->name('dashboard');

    Route::resource('jadwal-pelajaran', GuruJadwalPelajaranController::class)->only(['index', 'show']);
    Route::resource('materi', GuruMateriController::class);
    Route::resource('tugas', GuruTugasController::class);
    Route::resource('pengumpulan-tugas', GuruPengumpulanTugasController::class)->only(['index', 'show', 'update']);
    Route::resource('kuis', GuruKuisController::class);
    Route::resource('penilaian', GuruPenilaianController::class)->only(['index', 'show', 'update']);
    Route::resource('sesi-absensi', GuruSesiAbsensiController::class);
    Route::resource('absensi', GuruAbsensiController::class)->only(['index', 'show', 'update']);
    Route::resource('pengumuman', GuruPengumumanController::class)->only(['index', 'show']);
});

/*
|--------------------------------------------------------------------------
| Rute Siswa
|--------------------------------------------------------------------------
*/
Route::prefix('siswa')->name('siswa.')->middleware(['auth', 'role:siswa'])->group(function (): void {
    Route::get('/', [SiswaDashboardController::class, 'index'])->name('dashboard');

    Route::resource('jadwal-pelajaran', SiswaJadwalPelajaranController::class)->only(['index', 'show']);
    Route::resource('materi', SiswaMateriController::class)->only(['index', 'show']);
    Route::resource('tugas', SiswaTugasController::class)->only(['index', 'show']);
    Route::resource('pengumpulan-tugas', SiswaPengumpulanTugasController::class)->except(['destroy']);
    Route::resource('kuis', SiswaKuisController::class)->only(['index', 'show']);
    Route::resource('pengerjaan-kuis', SiswaPengerjaanKuisController::class)->only(['index', 'create', 'store', 'show', 'update']);
    Route::resource('nilai', SiswaNilaiController::class)->only(['index', 'show']);
    Route::resource('absensi', SiswaAbsensiController::class)->only(['index', 'show']);
    Route::resource('pengumuman', SiswaPengumumanController::class)->only(['index', 'show']);
});
