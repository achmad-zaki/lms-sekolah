import { Head } from '@inertiajs/react';
import { LmsLayout } from '@/layouts/lms-layout';
import type { Semester } from '@/types';

export default function SettingsIndex({ semester }: { semester: Semester }) {
    return (
        <LmsLayout
            title="Pengaturan"
            activeNav="pengaturan"
            semester={semester}
        >
            <Head title="Pengaturan" />
            <p className="text-sm text-ink-muted">
                Belum ada pengaturan yang dapat diubah.
            </p>
        </LmsLayout>
    );
}
