<?php

namespace App\Http\Controllers\Admin;

use App\Enums\StatusKepegawaian;
use App\Http\Controllers\Controller;
use App\Http\Requests\ResetUserPasswordRequest;
use App\Http\Requests\StoreGuruRequest;
use App\Http\Requests\UpdateGuruRequest;
use App\Models\Guru;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GuruController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim($request->string('search')->toString());
        $statusKepegawaian = $request->string('status_kepegawaian')->toString();
        $status = $request->string('status')->toString();

        if (StatusKepegawaian::tryFrom($statusKepegawaian) === null) {
            $statusKepegawaian = '';
        }

        if (! in_array($status, ['aktif', 'nonaktif'], true)) {
            $status = '';
        }

        $perPage = $request->integer('per_page', 10);
        if (! in_array($perPage, [10, 25, 50, 100], true)) {
            $perPage = 10;
        }

        $totalCount = Guru::query()->count();
        $activeCount = Guru::query()->where('is_aktif', true)->count();
        $inactiveCount = Guru::query()->where('is_aktif', false)->count();

        $paginator = Guru::query()
            ->with('user')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $nested) use ($search): void {
                    $nested->where('nama_lengkap', 'like', "%{$search}%")
                        ->orWhere('nip', 'like', "%{$search}%")
                        ->orWhere('nuptk', 'like', "%{$search}%")
                        ->orWhere('bidang_keahlian', 'like', "%{$search}%");
                });
            })
            ->when($statusKepegawaian !== '', fn (Builder $query): Builder => $query->where('status_kepegawaian', $statusKepegawaian))
            ->when($status !== '', fn (Builder $query): Builder => $query->where('is_aktif', $status === 'aktif'))
            ->orderByDesc('is_aktif')
            ->orderBy('nama_lengkap')
            ->paginate($perPage);

        $teachers = $paginator->getCollection()
            ->map(function (Guru $guru): array {
                $employmentStatus = StatusKepegawaian::from($guru->status_kepegawaian);

                return [
                    'id' => $guru->id,
                    'nip' => $guru->nip,
                    'nuptk' => $guru->nuptk,
                    'username' => $guru->user?->username,
                    'has_account' => $guru->user !== null,
                    'nama_lengkap' => $guru->nama_lengkap,
                    'jenis_kelamin' => $guru->jenis_kelamin,
                    'jenis_kelamin_label' => $guru->jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki',
                    'email' => $guru->user->email ?? '',
                    'bidang_keahlian' => $guru->bidang_keahlian,
                    'pendidikan_terakhir' => $guru->pendidikan_terakhir,
                    'no_telepon' => $guru->no_telepon,
                    'alamat' => $guru->alamat,
                    'status_kepegawaian' => $employmentStatus->value,
                    'status_kepegawaian_label' => $employmentStatus->label(),
                    'is_aktif' => $guru->is_aktif,
                    'status_label' => $guru->is_aktif ? 'Aktif' : 'Nonaktif',
                ];
            })
            ->all();

        return Inertia::render('teachers/index', [
            'filters' => [
                'search' => $search,
                'status_kepegawaian' => $statusKepegawaian,
                'status' => $status,
            ],
            'summary' => [
                'total' => $totalCount,
                'active' => $activeCount,
                'inactive' => $inactiveCount,
            ],
            'pagination' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem() ?? 0,
                'to' => $paginator->lastItem() ?? 0,
            ],
            'teachers' => $teachers,
        ]);
    }

    public function store(StoreGuruRequest $request): RedirectResponse
    {
        $nip = $this->nullableTrimmed($request, 'nip');
        $nuptk = $this->nullableTrimmed($request, 'nuptk');
        $namaLengkap = trim($request->string('nama_lengkap')->toString());
        $jenisKelamin = $request->string('jenis_kelamin')->toString();
        $email = $this->nullableTrimmed($request, 'email');
        $bidangKeahlian = $this->nullableTrimmed($request, 'bidang_keahlian');
        $pendidikanTerakhir = $this->nullableTrimmed($request, 'pendidikan_terakhir');
        $noTelepon = $this->nullableTrimmed($request, 'no_telepon');
        $alamat = $this->nullableTrimmed($request, 'alamat');
        $statusKepegawaian = StatusKepegawaian::from($request->string('status_kepegawaian')->toString())->value;
        $isAktif = $request->boolean('is_aktif');
        $rawPassword = $request->filled('password') ? $request->string('password')->toString() : Str::password(12);
        $username = $nip ?? $this->generateUniqueUsername($email, $namaLengkap);

        $guru = DB::transaction(function () use (
            $nip,
            $nuptk,
            $namaLengkap,
            $jenisKelamin,
            $email,
            $bidangKeahlian,
            $pendidikanTerakhir,
            $noTelepon,
            $alamat,
            $statusKepegawaian,
            $isAktif,
            $rawPassword,
            $username,
        ): Guru {
            $user = User::query()->create([
                'nama' => $namaLengkap,
                'username' => $username,
                'email' => $email,
                'password' => $rawPassword,
                'role' => 'guru',
                'is_aktif' => $isAktif,
                'wajib_ganti_password' => true,
            ]);

            return Guru::query()->create([
                'user_id' => $user->id,
                'nip' => $nip,
                'nuptk' => $nuptk,
                'nama_lengkap' => $namaLengkap,
                'jenis_kelamin' => $jenisKelamin,
                'bidang_keahlian' => $bidangKeahlian,
                'pendidikan_terakhir' => $pendidikanTerakhir,
                'no_telepon' => $noTelepon,
                'alamat' => $alamat,
                'status_kepegawaian' => $statusKepegawaian,
                'is_aktif' => $isAktif,
            ]);
        });

        return back()
            ->with('success', "Data guru {$guru->nama_lengkap} berhasil disimpan.")
            ->with('credential', [
                'nama' => $guru->nama_lengkap,
                'username' => $username,
                'password' => $rawPassword,
                'role' => 'guru',
            ]);
    }

    public function update(UpdateGuruRequest $request, Guru $guru): RedirectResponse
    {
        $createdCredential = null;

        DB::transaction(function () use ($request, $guru, &$createdCredential): void {
            $guru = Guru::query()->lockForUpdate()->findOrFail($guru->id);
            $updates = [
                'is_aktif' => $request->boolean('is_aktif'),
            ];

            if ($request->exists('nip')) {
                $updates['nip'] = $this->nullableTrimmed($request, 'nip');
            }

            if ($request->exists('nuptk')) {
                $updates['nuptk'] = $this->nullableTrimmed($request, 'nuptk');
            }

            if ($request->filled('nama_lengkap')) {
                $updates['nama_lengkap'] = trim($request->string('nama_lengkap')->toString());
            }

            if ($request->filled('jenis_kelamin')) {
                $updates['jenis_kelamin'] = $request->string('jenis_kelamin')->toString();
            }

            if ($request->exists('bidang_keahlian')) {
                $updates['bidang_keahlian'] = $this->nullableTrimmed($request, 'bidang_keahlian');
            }

            if ($request->exists('pendidikan_terakhir')) {
                $updates['pendidikan_terakhir'] = $this->nullableTrimmed($request, 'pendidikan_terakhir');
            }

            if ($request->exists('no_telepon')) {
                $updates['no_telepon'] = $this->nullableTrimmed($request, 'no_telepon');
            }

            if ($request->exists('alamat')) {
                $updates['alamat'] = $this->nullableTrimmed($request, 'alamat');
            }

            if ($request->filled('status_kepegawaian')) {
                $updates['status_kepegawaian'] = StatusKepegawaian::from($request->string('status_kepegawaian')->toString())->value;
            }

            $guru->update($updates);

            $user = $guru->user;
            $email = $request->exists('email') ? $this->nullableTrimmed($request, 'email') : $user?->email;

            if ($user !== null) {
                $user->update([
                    'nama' => $guru->nama_lengkap,
                    'username' => $guru->nip ?? $user->username,
                    'email' => $email,
                    'is_aktif' => $guru->is_aktif,
                ]);
            } else {
                $rawPassword = Str::password(12);
                $username = $guru->nip ?? $this->generateUniqueUsername($email, $guru->nama_lengkap);
                $user = User::query()->create([
                    'nama' => $guru->nama_lengkap,
                    'username' => $username,
                    'email' => $email,
                    'password' => $rawPassword,
                    'role' => 'guru',
                    'is_aktif' => $guru->is_aktif,
                    'wajib_ganti_password' => true,
                ]);
                $guru->update(['user_id' => $user->id]);
                $createdCredential = [
                    'nama' => $guru->nama_lengkap,
                    'username' => $username,
                    'password' => $rawPassword,
                    'role' => 'guru',
                ];
            }
        });

        $redirect = back()->with('success', "Data guru {$guru->nama_lengkap} berhasil diperbarui.");

        if ($createdCredential !== null) {
            $redirect->with('credential', $createdCredential);
        }

        return $redirect;
    }

    public function resetPassword(ResetUserPasswordRequest $request, Guru $guru): RedirectResponse
    {
        $rawPassword = $request->filled('password') ? $request->string('password')->toString() : Str::password(12);

        $user = DB::transaction(function () use ($guru, $rawPassword): User {
            $guru = Guru::query()->lockForUpdate()->findOrFail($guru->id);
            $user = $guru->user;

            if ($user === null) {
                $username = $guru->nip ?? $this->generateUniqueUsername(null, $guru->nama_lengkap);
                $user = User::query()->create([
                    'nama' => $guru->nama_lengkap,
                    'username' => $username,
                    'email' => null,
                    'password' => $rawPassword,
                    'role' => 'guru',
                    'is_aktif' => $guru->is_aktif,
                    'wajib_ganti_password' => true,
                ]);
                $guru->update(['user_id' => $user->id]);

                return $user;
            }

            $user->forceFill([
                'password' => $rawPassword,
                'wajib_ganti_password' => true,
            ])->save();

            return $user;
        });

        return back()
            ->with('success', "Kata sandi akun {$guru->nama_lengkap} berhasil diatur ulang.")
            ->with('credential', [
                'nama' => $guru->nama_lengkap,
                'username' => $user->username,
                'password' => $rawPassword,
                'role' => 'guru',
            ]);
    }

    public function destroy(Guru $guru): RedirectResponse
    {
        if ($guru->pengajaran()->exists() || $guru->penilaianTugas()->exists()) {
            return back()->with('error', 'Guru memiliki data pengajaran atau penilaian dan tidak dapat dihapus.');
        }

        $name = $guru->nama_lengkap;

        DB::transaction(function () use ($guru): void {
            $user = $guru->user;
            $guru->delete();
            $user?->delete();
        });

        return back()->with('success', "Data guru {$name} berhasil dihapus.");
    }

    private function nullableTrimmed(Request $request, string $key): ?string
    {
        if (! $request->filled($key)) {
            return null;
        }

        $value = trim($request->string($key)->toString());

        return $value === '' ? null : $value;
    }

    private function generateUniqueUsername(?string $email, string $namaLengkap): string
    {
        $source = $email !== null ? Str::before($email, '@') : $namaLengkap;
        $base = Str::limit(Str::slug($source, '.'), 80, '');
        $prefix = $base !== '' ? $base : 'guru';
        $candidate = $prefix;

        while (User::query()->where('username', $candidate)->exists()) {
            $candidate = Str::limit($prefix, 75, '').'-'.Str::lower(Str::random(4));
        }

        return $candidate;
    }
}
