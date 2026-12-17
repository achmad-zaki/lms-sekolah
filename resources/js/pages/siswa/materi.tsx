import { Head, router } from '@inertiajs/react';
import {
    RiBook2Line,
    RiCheckboxCircleLine,
    RiDownloadLine,
    RiExternalLinkLine,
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
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { StudentLayout } from '@/layouts/student-layout';
import { cn } from '@/lib/utils';
import {
    index as materiIndex,
    toggleSelesai as toggleMateriComplete,
    unduh as downloadMateri,
} from '@/routes/siswa/materi';

interface MateriRow {
    id: number;
    pengajaran_id: number;
    judul: string;
    deskripsi: string | null;
    tipe: 'dokumen' | 'video' | 'tautan' | 'teks';
    mapel: string;
    guru: string;
    file_url: string | null;
    has_file: boolean;
    tautan_eksternal: string | null;
    is_completed: boolean;
}

const TIPE_LABELS: Record<MateriRow['tipe'], string> = {
    dokumen: 'Dokumen / PDF',
    video: 'Video Pembelajaran',
    tautan: 'Tautan',
    teks: 'Bacaan Teks',
};

export default function SiswaMateri({
    filters,
    subjects,
    materials,
}: {
    filters: { search: string; pengajaran_id: number | null };
    subjects: { id: number; nama_mapel: string }[];
    materials: MateriRow[];
}) {
    const [searchText, setSearchText] = useState(filters.search);
    const [viewing, setViewing] = useState<MateriRow | null>(null);

    const applyFilters = (next: {
        search?: string;
        pengajaran_id?: number | null;
    }) => {
        const query: Record<string, string | number> = {};
        const s =
            next.search !== undefined ? next.search.trim() : filters.search;
        const p =
            next.pengajaran_id !== undefined
                ? next.pengajaran_id
                : filters.pengajaran_id;

        if (s !== '') {
            query.search = s;
        }
        if (p !== null && p > 0) {
            query.pengajaran_id = p;
        }

        router.get(
            materiIndex.url({ query }),
            {},
            { preserveState: true, replace: true },
        );
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        applyFilters({ search: searchText });
    };

    const handleToggleComplete = (materiId: number) => {
        router.post(
            toggleMateriComplete.url(materiId),
            {},
            { preserveScroll: true },
        );
    };

    return (
        <StudentLayout title="Materi Pembelajaran" activeNav="materi">
            <Head title="Materi Pembelajaran" />

            <div className="flex flex-col gap-4 lg:gap-5">
                <section className="flex flex-col gap-4 rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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
                                    placeholder="Cari judul atau deskripsi materi..."
                                    aria-label="Cari materi"
                                />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton type="submit" size="sm">
                                        <RiSearchLine className="size-4" />
                                        Cari
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </form>

                        <Select
                            value={
                                filters.pengajaran_id
                                    ? String(filters.pengajaran_id)
                                    : 'all'
                            }
                            onValueChange={(value) =>
                                applyFilters({
                                    pengajaran_id:
                                        value === 'all' ? null : Number(value),
                                })
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter mata pelajaran"
                                className="min-h-11 w-full md:w-64"
                            >
                                <SelectValue placeholder="Semua Mata Pelajaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="all">
                                        Semua Mata Pelajaran
                                    </SelectItem>
                                    {subjects.map((subject) => (
                                        <SelectItem
                                            key={subject.id}
                                            value={String(subject.id)}
                                        >
                                            {subject.nama_mapel}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    {materials.length === 0 ? (
                        <div className="rounded-2xl bg-shell p-8 text-center">
                            <RiBook2Line
                                className="mx-auto size-8 text-ink-muted"
                                aria-hidden="true"
                            />
                            <p className="mt-2 text-sm font-medium text-ink">
                                Belum ada materi pembelajaran
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Materi yang dipublikasikan guru akan muncul di
                                sini.
                            </p>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {materials.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-shell/60 p-4"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="rounded-md bg-card px-2 py-0.5 font-semibold text-ink-muted">
                                                    {item.mapel}
                                                </span>
                                                <span className="rounded-md bg-navy-soft px-2 py-0.5 font-semibold text-navy-ink">
                                                    {TIPE_LABELS[item.tipe]}
                                                </span>
                                            </div>
                                            <span
                                                className={cn(
                                                    'inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold',
                                                    item.is_completed
                                                        ? 'bg-brand-soft text-brand-hover'
                                                        : 'bg-accent-soft text-accent-ink',
                                                )}
                                            >
                                                {item.is_completed && (
                                                    <RiCheckboxCircleLine
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                                {item.is_completed
                                                    ? 'Selesai dipelajari'
                                                    : 'Belum dipelajari'}
                                            </span>
                                        </div>

                                        <h2 className="mt-2 text-base font-bold text-ink">
                                            {item.judul}
                                        </h2>
                                        {item.deskripsi && (
                                            <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                                                {item.deskripsi}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                                        <span className="text-xs text-ink-muted">
                                            {item.guru}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {item.has_file && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="min-h-11"
                                                    asChild
                                                >
                                                    <a
                                                        href={downloadMateri.url(
                                                            item.id,
                                                        )}
                                                    >
                                                        <RiDownloadLine data-icon="inline-start" />
                                                        Unduh
                                                    </a>
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="min-h-11"
                                                onClick={() => setViewing(item)}
                                            >
                                                Pelajari
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant={
                                                    item.is_completed
                                                        ? 'secondary'
                                                        : 'default'
                                                }
                                                className="min-h-11"
                                                onClick={() =>
                                                    handleToggleComplete(
                                                        item.id,
                                                    )
                                                }
                                            >
                                                {item.is_completed
                                                    ? 'Batalkan Selesai'
                                                    : 'Tandai Selesai'}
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
                open={Boolean(viewing)}
                onOpenChange={(isOpen) => {
                    if (!isOpen) {
                        setViewing(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    {viewing && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{viewing.judul}</DialogTitle>
                                <DialogDescription>
                                    {viewing.mapel} · {viewing.guru} ·{' '}
                                    {TIPE_LABELS[viewing.tipe]}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="max-h-[65dvh] space-y-4 overflow-y-auto py-2">
                                {viewing.deskripsi && (
                                    <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink">
                                        {viewing.deskripsi}
                                    </p>
                                )}

                                {viewing.tipe === 'dokumen' &&
                                    viewing.file_url && (
                                        <iframe
                                            title={viewing.judul}
                                            src={viewing.file_url}
                                            className="h-80 w-full rounded-xl border border-border-subtle"
                                        />
                                    )}

                                {viewing.tipe === 'video' &&
                                    viewing.file_url && (
                                        <video
                                            controls
                                            src={viewing.file_url}
                                            className="w-full rounded-xl border border-border-subtle"
                                        />
                                    )}

                                {viewing.tautan_eksternal && (
                                    <Button variant="outline" asChild>
                                        <a
                                            href={viewing.tautan_eksternal}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <RiExternalLinkLine data-icon="inline-start" />
                                            Buka Tautan Materi
                                        </a>
                                    </Button>
                                )}
                            </div>

                            <DialogFooter className="gap-2">
                                {viewing.has_file && (
                                    <Button variant="outline" asChild>
                                        <a
                                            href={downloadMateri.url(
                                                viewing.id,
                                            )}
                                        >
                                            <RiDownloadLine data-icon="inline-start" />
                                            Unduh Lampiran
                                        </a>
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    onClick={() => {
                                        if (!viewing.is_completed) {
                                            handleToggleComplete(viewing.id);
                                        }
                                        setViewing(null);
                                    }}
                                >
                                    {viewing.is_completed
                                        ? 'Tutup'
                                        : 'Selesai & Tutup'}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </StudentLayout>
    );
}
