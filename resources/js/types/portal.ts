export interface StudentContext {
    nama_lengkap: string;
    nis: string;
    foto_profil_url: string | null;
    kelas_nama: string | null;
    wali_kelas: string | null;
    semester_label: string;
    unread_announcements: number;
}

export interface StudentProfileSummary {
    nama_lengkap: string;
    nis: string;
    kelas_nama: string | null;
    tingkat: string | null;
    jurusan: string | null;
    wali_kelas: string | null;
    semester_label: string;
    today_label: string;
    today_day: string;
}

export interface StudentAttendanceCounts {
    total: number;
    hadir: number;
    izin: number;
    sakit: number;
    alpa: number;
    terlambat?: number;
}

export interface StudentDashboardSummary {
    total_subjects: number;
    pending_tasks: number;
    active_quizzes: number;
    attendance_rate: number | null;
    attendance_counts: StudentAttendanceCounts;
    average_grade: number | null;
}

export interface StudentScheduleItem {
    id: number | string;
    pengajaran_id: number;
    hari: string;
    hari_label: string;
    jam_mulai: string;
    jam_selesai: string;
    ruangan: string | null;
    mapel: string;
    guru: string;
}

export interface StudentTaskItem {
    id: number;
    pengajaran_id: number;
    judul: string;
    mapel: string;
    batas_pengumpulan_label: string;
    is_overdue: boolean;
    is_submitted: boolean;
    status: 'belum' | 'terlambat' | 'dikumpulkan' | 'dinilai';
    nilai: string | null;
    nilai_maksimal: number;
    can_submit: boolean;
}

export interface StudentQuizItem {
    id: number;
    pengajaran_id: number;
    judul: string;
    mapel: string;
    durasi_menit: number;
    waktu_label: string;
    percobaan_ke: number;
    maksimal_percobaan: number;
    status: 'berlangsung' | 'akan_datang' | 'sudah_dikerjakan' | 'selesai';
    nilai_akhir: string | null;
}

export interface StudentSubjectCard {
    id: number;
    nama_mapel: string;
    kode_mapel: string;
    kelas_nama: string;
    guru_nama: string;
    materi_count: number;
    tugas_count: number;
    pending_tugas_count: number;
    kuis_count: number;
    jadwal_ringkas: string[];
}

export interface StudentAttendanceItem {
    id: number;
    pengajaran_id: number | null;
    tanggal_label: string;
    pertemuan_ke: number | null;
    mapel: string;
    status: 'hadir' | 'izin' | 'sakit' | 'alpa';
    status_label: string;
    keterangan: string | null;
}

export interface StudentAnnouncementItem {
    id: number;
    judul: string;
    isi: string;
    is_disematkan: boolean;
    tanggal_label: string;
    scope_label: string;
}

export interface StudentGradeTrendPoint {
    label: string;
    judul: string;
    nilai: number;
}

export interface StudentSubjectProgressItem {
    id: number;
    nama_mapel: string;
    completed_materi: number;
    total_materi: number;
    percent: number;
}

export interface StudentLearningProgressSummary {
    overall_percent: number;
    completed_materials: number;
    total_materials: number;
    submitted_tasks: number;
    total_tasks: number;
    completed_quizzes: number;
    total_quizzes: number;
    by_subject: StudentSubjectProgressItem[];
}

export interface StudentDashboardData {
    profile: StudentProfileSummary;
    summary: StudentDashboardSummary;
    schedule: StudentScheduleItem[];
    upcoming_tasks: StudentTaskItem[];
    upcoming_quizzes: StudentQuizItem[];
    subjects: StudentSubjectCard[];
    recent_attendance: StudentAttendanceItem[];
    announcements: StudentAnnouncementItem[];
    grade_trend?: StudentGradeTrendPoint[];
    learning_progress?: StudentLearningProgressSummary;
}
