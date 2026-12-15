import { createInertiaApp } from '@inertiajs/react';

const envAppName = import.meta.env.VITE_APP_NAME;
const appName =
    envAppName && envAppName !== 'Laravel' ? envAppName : 'LMS Sekolah';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    progress: {
        color: '#4B5563',
    },
});
