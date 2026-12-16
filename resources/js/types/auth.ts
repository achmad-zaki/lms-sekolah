export type User = {
    id: number;
    nama: string;
    username?: string;
    role?: 'admin' | 'guru' | 'siswa';
    email: string | null;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
};

export type Auth = {
    user: User | null;
};
