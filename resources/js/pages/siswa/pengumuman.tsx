import { Head, router } from '@inertiajs/react';
import {
    RiAttachmentLine,
    RiCheckDoubleLine,
    RiDownloadLine,
    RiMegaphoneLine,
    RiPushpinLine,
    RiSearchLine,
} from '@remixicon/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
} from '@/components/ui/input-group';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import {
    baca as markAnnouncementRead,
    index as pengumumanIndex,
    lampiran as downloadAttachment,
} from '@/routes/siswa/pengumuman';

interface AnnouncementRow {
    id: number;
    judul: string;
    isi: string;
    is_disematkan: boolean;
    kategori: 'sekolah' | 'kelas';
    scope_label: string;
    pembuat_nama: string;
    tanggal_label: string;
    is_read: boolean;
    has_attachment: boolean;
}

const CATEGORIES = [
    { key: 'semua', label: 'Semua' },
    { key: 'sekolah', label: 'Sekolah' },
    { key: 'kelas', label: 'Guru / Kelas' },
    { key: 'belum_dibaca', label: 'Belum Dibaca' },
] as const;

export default function SiswaPengumuman({
    filters,
    announcements,
}: {
    filters: { search: string; category: string };
    announcements: AnnouncementRow[];
}) {
    const [searchText, setSearchText] = useState(filters.search);
    const [selected, setSelected] = useState<AnnouncementRow | null>(null);

    const applyFilters = (next: { search?: string; category?: string }) => {
        const query: Record<string, string> = {};
        const searchVal =
            next.search !== undefined ? next.search.trim() : filters.search;
        const catVal =
            next.category !== undefined ? next.category : filters.category;

        if (searchVal !== '') {
            query.search = searchVal;
        }
        if (catVal && catVal !== 'semua') {
            query.category = catVal;
        }

        router.get(
            pengumumanIndex.url({ query }),
            {},
            { preserveState: true, replace: true },
        );
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        applyFilters({ search: searchText });
    };

    const openDetail = (item: AnnouncementRow) => {
        setSelected(item);
        if (!item.is_read) {
            router.post(
                markAnnouncementRead.url(item.id),
                {},
                { preserveScroll: true, preserveState: true },
            );
        }
    };

    return (
        <StudentLayout title="Pengumuman" activeNav="pengumuman">
            <Head title="Pengumuman" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="flex flex-col gap-4 rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                        <form
                            onSubmit={handleSearch}
                            className="w-full md:max-w-md"
                        >
                            <InputGroup>
                                <InputGroupInput
                                    type="search"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari judul atau isi pengumuman..."
                                    aria-label="Cari pengumuman"
                                />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton type="submit" size="sm">
                                        <RiSearchLine className="size-4" />
                                        Cari
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </form>

                        <div className="flex flex-wrap gap-1.5">
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() =>
                                        applyFilters({ category: cat.key })
                                    }
                                    className={cn(
                                        'min-h-11 rounded-xl px-3.5 text-xs font-semibold transition-colors',
                                        filters.category === cat.key
                                            ? 'bg-brand text-white'
                                            : 'bg-shell text-ink-muted hover:bg-canvas hover:text-ink',
                                    )}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {announcements.length === 0 ? (
                        <div className="rounded-2xl bg-shell p-8 text-center">
                            <RiMegaphoneLine
                                className="mx-auto size-8 text-ink-muted"
                                aria-hidden="true"
                            />
                            <p className="mt-2 text-sm font-medium text-ink">
                                Tidak ada pengumuman ditemukan
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Coba ubah kata kunci atau filter kategori.
                            </p>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {announcements.map((item) => (
                                <li
                                    key={item.id}
                                    className={cn(
                                        'flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors',
                                        item.is_read
                                            ? 'border-border-subtle bg-shell/60'
                                            : 'border-brand/40 bg-brand-tint/40',
                                    )}
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {item.is_disematkan && (
                                                    <span className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-2 py-0.5 font-semibold text-brand-hover">
                                                        <RiPushpinLine
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                        Disematkan
                                                    </span>
                                                )}
                                                <span className="rounded-md bg-card px-2 py-0.5 font-semibold text-ink-muted">
                                                    {item.scope_label}
                                                </span>
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold',
                                                        item.is_read
                                                            ? 'bg-canvas text-ink-muted'
                                                            : 'bg-accent-soft text-accent-ink',
                                                    )}
                                                >
                                                    {item.is_read && (
                                                        <RiCheckDoubleLine
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    {item.is_read
                                                        ? 'Sudah dibaca'
                                                        : 'Belum dibaca'}
                                                </span>
                                            </div>
                                            <span className="text-ink-muted tabular-nums">
                                                {item.tanggal_label}
                                            </span>
                                        </div>

                                        <h2 className="mt-2 text-base font-bold text-ink">
                                            {item.judul}
                                        </h2>
                                        <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                                            {item.isi}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                                        <span className="text-xs text-ink-muted">
                                            Oleh {item.pembuat_nama}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {item.has_attachment && (
                                                <a
                                                    href={downloadAttachment.url(
                                                        item.id,
                                                    )}
                                                    className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-border-subtle bg-card px-3 text-xs font-semibold text-ink hover:bg-canvas"
                                                >
                                                    <RiAttachmentLine className="size-3.5" />
                                                    Lampiran
                                                </a>
                                            )}
                                            <Button
                                                type="button"
                                                size="sm"
                                                className="min-h-11"
                                                onClick={() => openDetail(item)}
                                            >
                                                Baca Detail
                                            </Button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <Dialog
                open={Boolean(selected)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setSelected(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    {selected && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{selected.judul}</DialogTitle>
                                <DialogDescription>
                                    {selected.scope_label} ·{' '}
                                    {selected.pembuat_nama} ·{' '}
                                    {selected.tanggal_label}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="max-h-[60dvh] overflow-y-auto py-2 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                                {selected.isi}
                            </div>
                            <DialogFooter className="gap-2">
                                {selected.has_attachment && (
                                    <Button variant="outline" asChild>
                                        <a
                                            href={downloadAttachment.url(
                                                selected.id,
                                            )}
                                        >
                                            <RiDownloadLine data-icon="inline-start" />
                                            Unduh Lampiran
                                        </a>
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    onClick={() => setSelected(null)}
                                >
                                    Tutup
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </StudentLayout>
    );
}
