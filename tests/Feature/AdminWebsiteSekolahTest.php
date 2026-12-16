<?php

use App\Enums\TingkatPrestasi;
use App\Models\Berita;
use App\Models\Fasilitas;
use App\Models\Galeri;
use App\Models\Prestasi;
use App\Models\ProfilSekolah;
use App\Models\User;
use App\Support\ImageUploadHelper;
use Database\Seeders\LmsDataSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;

test('admin profil sekolah view and update work', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.profil-sekolah.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('school-profile/index'));

    $this->put(route('admin.profil-sekolah.update'), [
        'nama_sekolah' => 'SMA Negeri 1 Harapan Bangsa',
        'npsn' => '20201234',
        'akreditasi' => 'A',
        'visi' => 'Unggul dalam prestasi dan berkarakter.',
        'email' => 'info@sman1hb.sch.id',
    ])->assertRedirect()->assertSessionHas('success');

    $profil = ProfilSekolah::query()->firstOrFail();
    expect($profil->nama_sekolah)->toBe('SMA Negeri 1 Harapan Bangsa');
    expect($profil->npsn)->toBe('20201234');
    expect($profil->akreditasi)->toBe('A');
});

test('admin berita CRUD works with unique slug generation', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.berita.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('news/index'));

    $this->post(route('admin.berita.store'), [
        'judul' => 'Pembukaan Semester Baru',
        'konten' => 'Kegiatan belajar mengajar dimulai hari Senin.',
        'kategori' => 'Akademik',
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $berita = Berita::query()->where('judul', 'Pembukaan Semester Baru')->firstOrFail();
    expect($berita->slug)->toBe('pembukaan-semester-baru');

    $this->patch(route('admin.berita.update', $berita->id), [
        'judul' => 'Pembukaan Semester Genap',
        'konten' => 'Konten diperbarui.',
        'is_dipublikasikan' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($berita->fresh()?->judul)->toBe('Pembukaan Semester Genap');
    expect($berita->fresh()?->is_dipublikasikan)->toBeFalse();

    $this->delete(route('admin.berita.destroy', $berita->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Berita::query()->find($berita->id))->toBeNull();
});

test('admin fasilitas CRUD works', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.fasilitas.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('facilities/index'));

    $this->post(route('admin.fasilitas.store'), [
        'nama' => 'Laboratorium Komputer',
        'kategori' => 'Laboratorium',
        'kapasitas' => 40,
        'urutan' => 1,
        'is_aktif' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $fasilitas = Fasilitas::query()->where('nama', 'Laboratorium Komputer')->firstOrFail();

    $this->patch(route('admin.fasilitas.update', $fasilitas->id), [
        'nama' => 'Lab Komputer Terpadu',
        'urutan' => 2,
        'is_aktif' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($fasilitas->fresh()?->nama)->toBe('Lab Komputer Terpadu');
    expect($fasilitas->fresh()?->is_aktif)->toBeFalse();

    $this->delete(route('admin.fasilitas.destroy', $fasilitas->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Fasilitas::query()->find($fasilitas->id))->toBeNull();
});

test('admin prestasi CRUD works', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.prestasi.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('achievements/index'));

    $this->post(route('admin.prestasi.store'), [
        'judul' => 'OSN Informatika',
        'tingkat' => TingkatPrestasi::Nasional->value,
        'peringkat' => 'Medali Emas',
        'nama_peraih' => 'Budi Santoso',
        'tahun' => 2026,
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $prestasi = Prestasi::query()->where('judul', 'OSN Informatika')->firstOrFail();

    $this->patch(route('admin.prestasi.update', $prestasi->id), [
        'judul' => 'OSN Informatika Tingkat Nasional',
        'tingkat' => TingkatPrestasi::Internasional->value,
        'peringkat' => 'Medali Perak',
        'nama_peraih' => 'Budi Santoso',
        'tahun' => 2026,
        'is_dipublikasikan' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($prestasi->fresh()?->tingkat)->toBe(TingkatPrestasi::Internasional->value);

    $this->delete(route('admin.prestasi.destroy', $prestasi->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Prestasi::query()->find($prestasi->id))->toBeNull();
});

test('admin galeri CRUD works', function () {
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->get(route('admin.galeri.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('gallery/index'));

    $this->post(route('admin.galeri.store'), [
        'judul' => 'Upacara Hardiknas',
        'path_file' => '/images/galeri/hardiknas.jpg',
        'tanggal_kegiatan' => '2026-05-02',
        'urutan' => 1,
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $galeri = Galeri::query()->where('judul', 'Upacara Hardiknas')->firstOrFail();

    $this->patch(route('admin.galeri.update', $galeri->id), [
        'judul' => 'Upacara Hardiknas 2026',
        'path_file' => '/images/galeri/hardiknas-2026.jpg',
        'urutan' => 2,
        'is_dipublikasikan' => false,
    ])->assertRedirect()->assertSessionHas('success');

    expect($galeri->fresh()?->judul)->toBe('Upacara Hardiknas 2026');

    $this->delete(route('admin.galeri.destroy', $galeri->id))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Galeri::query()->find($galeri->id))->toBeNull();
});

test('non admin cannot access admin website sekolah routes', function () {
    $guruUser = User::query()->create([
        'nama' => 'Guru Uji Web',
        'username' => 'guru.uji.web',
        'email' => 'guru.uji.web@example.com',
        'password' => bcrypt('password'),
        'role' => 'guru',
        'is_aktif' => true,
        'wajib_ganti_password' => false,
    ]);
    $this->actingAs($guruUser);

    $this->get(route('admin.profil-sekolah.index'))->assertForbidden();
    $this->get(route('admin.berita.index'))->assertForbidden();
    $this->get(route('admin.fasilitas.index'))->assertForbidden();
    $this->get(route('admin.prestasi.index'))->assertForbidden();
    $this->get(route('admin.galeri.index'))->assertForbidden();
});

test('admin can upload images across website sekolah modules', function () {
    Storage::fake('public');
    $this->seed(LmsDataSeeder::class);
    $this->actingAs(User::query()->where('role', 'admin')->firstOrFail());

    $this->post(route('admin.profil-sekolah.update'), [
        '_method' => 'put',
        'nama_sekolah' => 'SMA Negeri Upload',
        'logo' => UploadedFile::fake()->image('logo.png'),
        'foto_kepala_sekolah' => UploadedFile::fake()->image('kepsek.jpg'),
    ])->assertRedirect()->assertSessionHas('success');

    $profil = ProfilSekolah::query()->firstOrFail();
    expect($profil->path_logo)->toStartWith('/storage/profil-sekolah/logo/');
    expect($profil->path_foto_kepala_sekolah)->toStartWith('/storage/profil-sekolah/kepsek/');
    Storage::disk('public')->assertExists(str_replace('/storage/', '', (string) $profil->path_logo));
    Storage::disk('public')->assertExists(str_replace('/storage/', '', (string) $profil->path_foto_kepala_sekolah));

    $this->post(route('admin.berita.store'), [
        'judul' => 'Berita Dengan Gambar',
        'konten' => 'Konten berita bergambar.',
        'is_dipublikasikan' => true,
        'gambar_utama' => UploadedFile::fake()->image('berita.jpg'),
    ])->assertRedirect()->assertSessionHas('success');

    $berita = Berita::query()->where('judul', 'Berita Dengan Gambar')->firstOrFail();
    expect($berita->path_gambar_utama)->toStartWith('/storage/berita/');
    Storage::disk('public')->assertExists(str_replace('/storage/', '', (string) $berita->path_gambar_utama));

    $this->post(route('admin.galeri.store'), [
        'judul' => 'Galeri Upload',
        'file' => UploadedFile::fake()->image('galeri.webp'),
        'urutan' => 1,
        'is_dipublikasikan' => true,
    ])->assertRedirect()->assertSessionHas('success');

    $galeri = Galeri::query()->where('judul', 'Galeri Upload')->firstOrFail();
    expect($galeri->path_file)->toStartWith('/storage/galeri/');
    Storage::disk('public')->assertExists(str_replace('/storage/', '', $galeri->path_file));

    $storedGalleryPath = str_replace('/storage/', '', $galeri->path_file);
    $failedUpload = Mockery::mock(UploadedFile::fake()->image('gagal.jpg'))->makePartial();
    $failedUpload->shouldReceive('store')->andReturn(false);
    expect(fn () => ImageUploadHelper::store($failedUpload, 'galeri', $galeri->path_file, $galeri->path_file))
        ->toThrow(ValidationException::class);
    Storage::disk('public')->assertExists($storedGalleryPath);
    $this->patch(route('admin.galeri.update', $galeri), [
        'judul' => 'Galeri baru', 'path_file' => $berita->path_gambar_utama,
        'urutan' => 1, 'is_dipublikasikan' => true,
    ])->assertSessionHasErrors('file');
    Storage::disk('public')->assertExists($storedGalleryPath);
    $this->patch(route('admin.galeri.update', $galeri), [
        'judul' => 'Galeri baru', 'path_file' => $berita->path_gambar_utama,
        'file' => UploadedFile::fake()->image('baru.jpg'), 'urutan' => 1, 'is_dipublikasikan' => true,
    ])->assertSessionHas('success');
    Storage::disk('public')->assertExists(str_replace('/storage/', '', $berita->path_gambar_utama));
    Storage::disk('public')->assertMissing($storedGalleryPath);
    $storedGalleryPath = str_replace('/storage/', '', $galeri->fresh()->path_file);
    Storage::disk('public')->assertExists($storedGalleryPath);
    $this->delete(route('admin.galeri.destroy', $galeri->id))->assertRedirect();
    Storage::disk('public')->assertMissing($storedGalleryPath);
});
