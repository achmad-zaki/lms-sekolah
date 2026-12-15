export interface NavLinkItem {
    href: string;
    label: string;
}

export interface CurriculumItem {
    id: string;
    title: string;
    gradeNote: string;
    description: string;
    icon: 'computer' | 'math' | 'science' | 'language' | 'humanities' | 'arts';
}

export interface ActivityItem {
    id: string;
    title: string;
    schedule: string;
    description: string;
    highlights: string[];
    icon: 'athletics' | 'publication' | 'performing';
}

export interface TestimonialItem {
    id: string;
    quote: string;
    name: string;
    role: string;
}

export const SCHOOL_PROFILE = {
    name: 'SMA Nusantara Harapan',
    shortCode: 'NH',
    logoImage: '/images/logo.png',
    accreditation: 'Akreditasi A (Unggul)',
    academicYear: 'Tahun Ajaran 2025/2026',
    address: 'Jl. Pendidikan Raya No. 48, Cibeunying, Kota Bandung 40115',
    phone: '(022) 731-4820',
    email: 'info@smanusantaraharapan.sch.id',
    hours: 'Senin – Jumat, 07.00 – 15.30 WIB',
    heroImage:
        '/images/Collaborative%20Study%20in%20a%20Bright%20School%20Library.webp',
    heroImageAlt:
        'Lima siswa SMA Nusantara Harapan berdiskusi kelompok menggunakan laptop dan buku di perpustakaan sekolah',
} as const;

export const LANDING_NAV_LINKS: NavLinkItem[] = [
    { href: '#beranda', label: 'Beranda' },
    { href: '#tentang', label: 'Tentang Kami' },
    { href: '#kurikulum', label: 'Kurikulum' },
    { href: '#kegiatan', label: 'Kegiatan' },
    { href: '#ppdb', label: 'PPDB' },
];

export const HERO_FACTS = [
    {
        label: 'Status Akreditasi',
        value: 'Akreditasi A (BAN-PDM)',
    },
    {
        label: 'Program Belajar',
        value: 'Kelas X – XII · Peminatan IPA & IPS',
    },
    {
        label: 'Sistem Akademik',
        value: 'LMS Terpadu Absensi, Tugas & SPP',
    },
] as const;

export const PRINCIPAL_MESSAGE = {
    eyebrow: 'Sambutan Kepala Sekolah',
    quote: 'Sekolah yang baik tidak hanya mengejar nilai ujian, tetapi melatih siswa bertanya dengan kritis, bekerja sama secara jujur, dan bertanggung jawab atas proses belajarnya setiap hari.',
    name: 'Dr. Hendra Kusuma, M.Pd.',
    role: 'Kepala SMA Nusantara Harapan',
    pillars: [
        'Pendampingan wali kelas untuk setiap rombel maksimal 36 siswa',
        'Laporan kehadiran harian dan progres tugas dapat dipantau berkala',
        'Pembiasaan literasi, riset kecil, dan proyek kolaboratif antar kelas',
    ],
} as const;

export const CURRICULUM_ITEMS: CurriculumItem[] = [
    {
        id: 'informatika',
        title: 'Ilmu Komputer & Informatika',
        gradeNote: 'Kelas X – XII',
        description:
            'Dasar pemrograman, algoritma, pengelolaan data, dan proyek aplikasi web sederhana dengan praktik langsung di laboratorium komputer.',
        icon: 'computer',
    },
    {
        id: 'matematika',
        title: 'Matematika & Penalaran Logis',
        gradeNote: 'Wajib & Peminatan',
        description:
            'Penguatan aljabar, kalkulus dasar, peluang, dan pemodelan soal kontekstual untuk menyiapkan kesiapan studi lanjut.',
        icon: 'math',
    },
    {
        id: 'sains',
        title: 'Sains & Praktikum IPA',
        gradeNote: 'Fisika, Kimia, Biologi',
        description:
            'Pembelajaran berbasis eksperimen laboratorium, penulisan laporan ilmiah, dan pembinaan olimpiade sains tingkat kota hingga nasional.',
        icon: 'science',
    },
    {
        id: 'bahasa',
        title: 'Bahasa & Literasi Global',
        gradeNote: 'Indonesia & Inggris',
        description:
            'Keterampilan menulis esai argumentatif, presentasi akademik, debat terstruktur, serta percakapan aktif bahasa asing.',
        icon: 'language',
    },
    {
        id: 'humaniora',
        title: 'Humaniora & Ilmu Sosial',
        gradeNote: 'Ekonomi, Sejarah, Sosiologi',
        description:
            'Memahami dinamika masyarakat, literasi ekonomi mikro, sejarah kebangsaan, dan analisis studi kasus lingkungan sekitar.',
        icon: 'humanities',
    },
    {
        id: 'seni',
        title: 'Seni Rupa & Desain Kreatif',
        gradeNote: 'Karya & Pameran',
        description:
            'Eksplorasi ilustrasi, desain komunikasi visual, dan kriya modern yang ditutup dengan pameran karya siswa setiap akhir semester.',
        icon: 'arts',
    },
];

export const CO_CURRICULAR_ACTIVITIES: ActivityItem[] = [
    {
        id: 'olahraga',
        title: 'Olahraga & Atletik',
        schedule: 'Selasa & Kamis · 15.30 WIB',
        description:
            'Latihan rutin yang menumbuhkan sportivitas, kebugaran, dan kekompakan tim di lapangan sekolah bersama pelatih bersertifikat.',
        highlights: ['Basket', 'Futsal', 'Bulu Tangkis', 'Atletik'],
        icon: 'athletics',
    },
    {
        id: 'jurnalistik',
        title: 'Jurnalistik & Publikasi Sekolah',
        schedule: 'Rabu · 15.00 WIB',
        description:
            'Wadah bagi siswa yang gemar menulis, memotret, dan menyunting berita untuk menerbitkan buletin bulanan serta majalah tahunan sekolah.',
        highlights: ['Pers Siswa', 'Fotografi', 'Majalah Sekolah'],
        icon: 'publication',
    },
    {
        id: 'seni-musik',
        title: 'Seni Pertunjukan & Musik',
        schedule: 'Jumat · 14.30 WIB',
        description:
            'Ruang berekspresi di luar kelas akademik untuk melatih rasa percaya diri di panggung pentas seni, upacara, dan festival pelajar.',
        highlights: ['Paduan Suara', 'Teater', 'Tari Tradisional', 'Ansambel'],
        icon: 'performing',
    },
];

export const TESTIMONIALS: TestimonialItem[] = [
    {
        id: 'orang-tua',
        quote: 'Sebagai orang tua, saya merasa tenang karena kehadiran anak dan rincian SPP tercatat rapi. Guru wali kelas juga cepat merespons ketika ada kendala tugas di semester genap.',
        name: 'Ibu Ratna Dewi',
        role: 'Orang Tua Siswa Kelas XI IPA 1',
    },
    {
        id: 'siswa',
        quote: 'Suasana belajar di perpustakaan dan laboratorium bikin tugas kelompok jadi seru. Kami juga terbiasa mengumpulkan tugas tepat waktu lewat portal LMS sekolah.',
        name: 'Naufal Ramadhan',
        role: 'Ketua OSIS · Kelas XII IPA 2',
    },
];
