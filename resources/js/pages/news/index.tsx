import { Head, router } from '@inertiajs/react';
import {
    RiAddLine,
    RiCheckboxCircleLine,
    RiCloseLine,
    RiDeleteBinLine,
    RiDraftLine,
    RiEditLine,
    RiNewspaperLine,
    RiSearchLine,
} from '@remixicon/react';
import { useState } from 'react';
import { destroy as destroyBerita } from '@/actions/App/Http/Controllers/Admin/BeritaController';
import { CreateNewsModal } from '@/components/lms/create-news-modal';
import { StatusBadge } from '@/components/lms/status-badge';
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
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { LmsLayout } from '@/layouts/lms-layout';
import { formatTanggalIndonesia } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { index as beritaIndex } from '@/routes/admin/berita';
import type { NewsRow } from '@/types';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface NewsIndexProps {
    filters: {
        search: string;
        kategori: string;
        status: string;
    };
    summary: {
        total: number;
        published: number;
        draft: number;
    };
    pagination: PaginationMeta;
    news: NewsRow[];
    categories: string[];
}

function buildPaginationPages(
    currentPage: number,
    lastPage: number,
): (number | 'ellipsis')[] {
    if (lastPage <= 7) {
        return Array.from({ length: lastPage }, (_, index) => index + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(lastPage - 1, currentPage + 1);

    if (start > 2) {
        pages.push('ellipsis');
    }

    for (let page = start; page <= end; page += 1) {
        pages.push(page);
    }

    if (end < lastPage - 1) {
        pages.push('ellipsis');
    }

    pages.push(lastPage);

    return pages;
}

export default function NewsIndex({
    filters,
    summary,
    pagination,
    news,
    categories,
}: NewsIndexProps) {
    const [searchText, setSearchText] = useState(filters.search);
    const [isFiltering, setIsFiltering] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingNews, setEditingNews] = useState<NewsRow | null>(null);
    const [deletingNews, setDeletingNews] = useState<NewsRow | null>(null);

    const buildFilterQuery = (overrides?: {
        search?: string;
        kategori?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const search =
            overrides && 'search' in overrides
                ? (overrides.search ?? '')
                : searchText;
        const kategori =
            overrides && 'kategori' in overrides
                ? (overrides.kategori ?? '')
                : filters.kategori;
        const status =
            overrides && 'status' in overrides
                ? (overrides.status ?? '')
                : filters.status;
        const page = overrides?.page ?? 1;
        const perPage = overrides?.per_page ?? pagination.per_page;

        return {
            ...(search.trim() !== '' ? { search: search.trim() } : {}),
            ...(kategori !== '' ? { kategori } : {}),
            ...(status !== '' ? { status } : {}),
            ...(perPage !== 10 ? { per_page: perPage } : {}),
            ...(page > 1 ? { page } : {}),
        };
    };

    const navigateWithFilters = (next?: {
        search?: string;
        kategori?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }) => {
        const query = buildFilterQuery(next);

        setIsFiltering(true);
        router.get(
            beritaIndex.url({ query }),
            {},
            {
                preserveState: true,
                replace: true,
                onFinish: () => setIsFiltering(false),
            },
        );
    };

    const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        navigateWithFilters({ search: searchText });
    };

    const handleResetFilters = () => {
        setSearchText('');
        navigateWithFilters({
            search: '',
            kategori: '',
            status: '',
            per_page: 10,
            page: 1,
        });
    };

    const handleConfirmDelete = () => {
        if (!deletingNews) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyBerita.url(deletingNews.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingNews(null);
            },
        });
    };

    const hasActiveFilters =
        filters.search !== '' ||
        filters.kategori !== '' ||
        filters.status !== '' ||
        pagination.per_page !== 10 ||
        searchText !== '';

    const pages = buildPaginationPages(
        pagination.current_page,
        pagination.last_page,
    );

    return (
        <LmsLayout
            title="Berita"
            activeNav="berita"
            semester="genap"
            isLoading={isFiltering}
        >
            <Head title="Berita" />

            <div className="flex flex-col gap-4">
                <section
                    aria-label="Ringkasan berita"
                    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
                >
                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Total Berita
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.total)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shell text-ink-muted"
                        >
                            <RiNewspaperLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Berita Terbit
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.published)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-hover"
                        >
                            <RiCheckboxCircleLine className="size-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[20px] border border-border-subtle bg-card p-4">
                        <div>
                            <p className="text-xs font-semibold text-ink-muted">
                                Draf Berita
                            </p>
                            <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                                {formatNumber(summary.draft)}
                            </p>
                        </div>
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink"
                        >
                            <RiDraftLine className="size-5" />
                        </span>
                    </div>
                </section>

                <section className="rounded-[20px] border border-border-subtle bg-card p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-ink">
                                Daftar Berita Sekolah
                            </h2>
                            <p className="text-xs text-ink-muted">
                                Kelola artikel berita dan informasi kegiatan
                                pada website publik sekolah.
                            </p>
                        </div>

                        <Button
                            type="button"
                            onClick={() => {
                                setEditingNews(null);
                                setCreateModalOpen(true);
                            }}
                        >
                            <RiAddLine data-icon="inline-start" />
                            Tambah Berita
                        </Button>
                    </div>

                    <form
                        onSubmit={handleSearchSubmit}
                        className="grid grid-cols-1 gap-3 md:grid-cols-12"
                    >
                        <div className="md:col-span-4">
                            <InputGroup>
                                <InputGroupAddon align="inline-start">
                                    <RiSearchLine />
                                </InputGroupAddon>
                                <InputGroupInput
                                    type="text"
                                    value={searchText}
                                    onChange={(event) =>
                                        setSearchText(event.target.value)
                                    }
                                    placeholder="Cari judul, ringkasan, kategori..."
                                />
                                {searchText !== '' && (
                                    <InputGroupAddon align="inline-end">
                                        <InputGroupButton
                                            size="icon-xs"
                                            type="button"
                                            aria-label="Hapus pencarian"
                                            onClick={() => setSearchText('')}
                                        >
                                            <RiCloseLine />
                                        </InputGroupButton>
                                    </InputGroupAddon>
                                )}
                            </InputGroup>
                        </div>

                        <div className="md:col-span-3">
                            <Select
                                value={filters.kategori || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        kategori: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Semua Kategori" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Kategori
                                        </SelectItem>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="md:col-span-2">
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) =>
                                    navigateWithFilters({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Semua Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value="all">
                                            Semua Status
                                        </SelectItem>
                                        <SelectItem value="terbit">
                                            Terbit
                                        </SelectItem>
                                        <SelectItem value="draf">
                                            Draf
                                        </SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-center gap-2 md:col-span-3">
                            <Button type="submit" className="flex-1">
                                Terapkan
                            </Button>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleResetFilters}
                                >
                                    Reset Filter
                                </Button>
                            )}
                        </div>
                    </form>

                    {news.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-border-control/50 bg-shell px-4 py-10 text-center">
                            <p className="text-sm font-semibold text-ink">
                                Tidak ada berita yang cocok dengan filter saat
                                ini.
                            </p>
                            <p className="mt-1 text-xs text-ink-muted">
                                Reset filter atau tambahkan berita baru.
                            </p>
                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="lg"
                                        onClick={handleResetFilters}
                                    >
                                        Reset Filter
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    size="lg"
                                    onClick={() => {
                                        setEditingNews(null);
                                        setCreateModalOpen(true);
                                    }}
                                >
                                    Tambah Berita
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="mt-5 w-full overflow-x-auto">
                                <Table className="min-w-[820px]">
                                    <TableHeader>
                                        <TableRow className="border-border-hairline hover:bg-transparent">
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Judul Berita
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Kategori
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Publikasi
                                            </TableHead>
                                            <TableHead className="text-xs font-semibold text-muted-foreground">
                                                Status
                                            </TableHead>
                                            <TableHead className="text-right text-xs font-semibold text-muted-foreground">
                                                Aksi
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {news.map((item) => (
                                            <TableRow
                                                key={item.id}
                                                className="border-border-hairline/70"
                                            >
                                                <TableCell className="max-w-sm">
                                                    <div className="font-semibold text-foreground">
                                                        {item.judul}
                                                    </div>
                                                    <div className="truncate text-xs text-muted-foreground">
                                                        /{item.slug}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-xs font-medium text-foreground">
                                                    {item.kategori || '-'}
                                                </TableCell>
                                                <TableCell className="text-xs text-muted-foreground tabular-nums">
                                                    <div>
                                                        {item.tanggal_publikasi
                                                            ? `${formatTanggalIndonesia(item.tanggal_publikasi)}${item.tanggal_publikasi.length >= 16 ? ` · ${item.tanggal_publikasi.slice(11, 16)}` : ''}`
                                                            : '-'}
                                                    </div>
                                                    <div>
                                                        {item.penulis_nama}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={
                                                            item.is_dipublikasikan
                                                                ? 'aktif'
                                                                : 'nonaktif'
                                                        }
                                                        label={
                                                            item.status_label
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            aria-label={`Edit ${item.judul}`}
                                                            onClick={() => {
                                                                setEditingNews(
                                                                    item,
                                                                );
                                                                setCreateModalOpen(
                                                                    true,
                                                                );
                                                            }}
                                                        >
                                                            <RiEditLine />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="destructive"
                                                            size="icon-sm"
                                                            aria-label={`Hapus ${item.judul}`}
                                                            onClick={() =>
                                                                setDeletingNews(
                                                                    item,
                                                                )
                                                            }
                                                        >
                                                            <RiDeleteBinLine />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="border-border-hairline mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-wrap items-center gap-3">
                                    <p className="text-xs text-ink-muted tabular-nums">
                                        Menampilkan{' '}
                                        <span className="font-semibold text-ink">
                                            {pagination.from}-{pagination.to}
                                        </span>{' '}
                                        dari{' '}
                                        <span className="font-semibold text-ink">
                                            {formatNumber(pagination.total)}
                                        </span>{' '}
                                        berita
                                    </p>

                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-ink-muted">
                                            Tampilkan
                                        </span>
                                        <Select
                                            value={String(pagination.per_page)}
                                            onValueChange={(value) =>
                                                navigateWithFilters({
                                                    per_page: Number(value),
                                                    page: 1,
                                                })
                                            }
                                        >
                                            <SelectTrigger
                                                size="sm"
                                                className="w-20"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectItem value="10">
                                                        10
                                                    </SelectItem>
                                                    <SelectItem value="25">
                                                        25
                                                    </SelectItem>
                                                    <SelectItem value="50">
                                                        50
                                                    </SelectItem>
                                                    <SelectItem value="100">
                                                        100
                                                    </SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {pagination.last_page > 1 && (
                                    <Pagination className="mx-0 w-auto justify-start sm:justify-end">
                                        <PaginationContent>
                                            <PaginationItem>
                                                <PaginationPrevious
                                                    href="#"
                                                    aria-disabled={
                                                        pagination.current_page <=
                                                        1
                                                    }
                                                    className={
                                                        pagination.current_page <=
                                                        1
                                                            ? 'pointer-events-none opacity-40'
                                                            : undefined
                                                    }
                                                    onClick={(event) => {
                                                        event.preventDefault();
                                                        if (
                                                            pagination.current_page >
                                                            1
                                                        ) {
                                                            navigateWithFilters(
                                                                {
                                                                    page:
                                                                        pagination.current_page -
                                                                        1,
                                                                },
                                                            );
                                                        }
                                                    }}
                                                />
                                            </PaginationItem>

                                            {pages.map((page, index) => (
                                                <PaginationItem
                                                    key={`${page}-${index}`}
                                                >
                                                    {page === 'ellipsis' ? (
                                                        <PaginationEllipsis />
                                                    ) : (
                                                        <PaginationLink
                                                            href="#"
                                                            isActive={
                                                                page ===
                                                                pagination.current_page
                                                            }
                                                            onClick={(
                                                                event,
                                                            ) => {
                                                                event.preventDefault();
                                                                if (
                                                                    page !==
                                                                    pagination.current_page
                                                                ) {
                                                                    navigateWithFilters(
                                                                        {
                                                                            page,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                        >
                                                            {page}
                                                        </PaginationLink>
                                                    )}
                                                </PaginationItem>
                                            ))}

                                            <PaginationItem>
                                                <PaginationNext
                                                    href="#"
                                                    aria-disabled={
                                                        pagination.current_page >=
                                                        pagination.last_page
                                                    }
                                                    className={
                                                        pagination.current_page >=
                                                        pagination.last_page
                                                            ? 'pointer-events-none opacity-40'
                                                            : undefined
                                                    }
                                                    onClick={(event) => {
                                                        event.preventDefault();
                                                        if (
                                                            pagination.current_page <
                                                            pagination.last_page
                                                        ) {
                                                            navigateWithFilters(
                                                                {
                                                                    page:
                                                                        pagination.current_page +
                                                                        1,
                                                                },
                                                            );
                                                        }
                                                    }}
                                                />
                                            </PaginationItem>
                                        </PaginationContent>
                                    </Pagination>
                                )}
                            </div>
                        </>
                    )}
                </section>
            </div>

            <CreateNewsModal
                open={createModalOpen}
                news={editingNews}
                onClose={() => {
                    setCreateModalOpen(false);
                    setEditingNews(null);
                }}
            />

            <Dialog
                open={Boolean(deletingNews)}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingNews(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Berita</DialogTitle>
                        <DialogDescription>
                            {deletingNews
                                ? `Apakah Anda yakin ingin menghapus berita "${deletingNews.judul}"?`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingNews(null)}
                            disabled={isDeleting}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Menghapus...' : 'Hapus Berita'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </LmsLayout>
    );
}
