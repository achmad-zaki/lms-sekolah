import type { Auth } from '@/types/auth';
import type { FlashMessages } from '@/types/lms';
import type { StudentContext } from '@/types/portal';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            flash: FlashMessages;
            studentContext?: StudentContext | null;
            [key: string]: unknown;
        };
    }
}
