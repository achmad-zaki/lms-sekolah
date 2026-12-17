<?php

namespace App\Http\Controllers\Siswa;

use App\Http\Controllers\Controller;
use App\Models\Pengajaran;
use App\Models\Pengumuman;
use App\Models\PengumumanDibaca;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PengumumanController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        $search = trim($request->string('search')->toString());
        $category = $request->string('category')->toString();
        if (! in_array($category, ['semua', 'sekolah', 'kelas', 'belum_dibaca'], true)) {
            $category = 'semua';
        }

        $teachingClassIds = Pengajaran::query()->forPortal($user)->select('kelas_id');

        $announcements = Pengumuman::query()
            ->where('tanggal_publikasi', '<=', now())
            ->whereIn('target_role', ['semua', 'siswa'])
            ->where(fn (Builder $q): Builder => $q->whereNull('kelas_id')->orWhereIn('kelas_id', $teachingClassIds))
            ->when($search !== '', fn (Builder $q): Builder => $q->where(fn (Builder $inner): Builder => $inner
                ->where('judul', 'like', "%{$search}%")
                ->orWhere('isi', 'like', "%{$search}%")))
            ->when($category === 'sekolah', fn (Builder $q): Builder => $q->whereNull('kelas_id'))
            ->when($category === 'kelas', fn (Builder $q): Builder => $q->whereNotNull('kelas_id'))
            ->when($category === 'belum_dibaca', fn (Builder $q): Builder => $q->whereDoesntHave('pembaca', fn (Builder $r): Builder => $r->where('user_id', $user->id)))
            ->with([
                'kelas:id,nama_kelas',
                'pembuat:id,nama',
                'pembaca' => fn ($q) => $q->where('user_id', $user->id)->select('id', 'pengumuman_id', 'user_id', 'dibaca_pada'),
            ])
            ->orderByDesc('is_disematkan')
            ->orderByDesc('tanggal_publikasi')
            ->get()
            ->map(fn (Pengumuman $item): array => [
                'id' => $item->id,
                'judul' => $item->judul,
                'isi' => $item->isi,
                'is_disematkan' => (bool) $item->is_disematkan,
                'kategori' => $item->kelas_id === null ? 'sekolah' : 'kelas',
                'scope_label' => $item->kelas !== null ? "Kelas {$item->kelas->nama_kelas}" : 'Sekolah',
                'pembuat_nama' => $item->pembuat?->nama ?? 'Admin Sekolah',
                'tanggal_label' => $item->tanggal_publikasi !== null
                    ? Date::parse($item->tanggal_publikasi)->setTimezone('Asia/Jakarta')->format('d/m/Y H:i').' WIB'
                    : '-',
                'is_read' => $item->pembaca->isNotEmpty(),
                'has_attachment' => $item->path_lampiran !== null && $item->path_lampiran !== '',
            ])
            ->values()
            ->all();

        return Inertia::render('siswa/pengumuman', [
            'filters' => [
                'search' => $search,
                'category' => $category,
            ],
            'announcements' => $announcements,
        ]);
    }

    public function markAsRead(Request $request, Pengumuman $pengumuman): RedirectResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $this->authorizeAnnouncement($user, $pengumuman);

        PengumumanDibaca::query()->firstOrCreate(
            [
                'pengumuman_id' => $pengumuman->id,
                'user_id' => $user->id,
            ],
            [
                'dibaca_pada' => now(),
            ],
        );

        return back();
    }

    public function download(Request $request, Pengumuman $pengumuman): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $this->authorizeAnnouncement($user, $pengumuman);

        abort_if($pengumuman->path_lampiran === null || ! Storage::disk('public')->exists($pengumuman->path_lampiran), 404);

        return Storage::disk('public')->download($pengumuman->path_lampiran);
    }

    private function authorizeAnnouncement(User $user, Pengumuman $pengumuman): void
    {
        $teachingClassIds = Pengajaran::query()->forPortal($user)->pluck('kelas_id')->all();

        $allowed = ($pengumuman->tanggal_publikasi === null || $pengumuman->tanggal_publikasi->lte(now()))
            && in_array($pengumuman->target_role, ['semua', 'siswa'], true)
            && ($pengumuman->kelas_id === null || in_array($pengumuman->kelas_id, $teachingClassIds, true));

        abort_unless($allowed, 404);
    }
}
