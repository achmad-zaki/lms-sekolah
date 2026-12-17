export type Semester = 'genap' | 'ganjil';
export type EnrollmentRange = '6m' | '12m';
export type AttendanceDays = 7 | 15 | 30;
export type PaymentPeriod = 'this_month' | 'last_month' | 'all';
export type StudentStatusValue =
    | 'active'
    | 'pending'
    | 'inactive'
    | 'aktif'
    | 'lulus'
    | 'pindah'
    | 'nonaktif';
export type PaymentStatusValue = 'paid' | 'pending' | 'overdue';
export type GradeLevelValue = 'X' | 'XI' | 'XII';

export interface CreatedCredential {
    nama: string;
    username: string;
    password: string;
    role: 'siswa' | 'guru';
}

export interface FlashMessages {
    success: string | null;
    error: string | null;
    credential?: CreatedCredential | null;
}

export interface DashboardFilters {
    semester: Semester;
    enrollment_range: EnrollmentRange;
    attendance_days: AttendanceDays;
}

export interface DashboardKpis {
    active_students: {
        value: number;
        pending_count: number;
        delta_percent: number | null;
        comparison_label: string;
    };
    active_classes: {
        value: number;
        subject_total: number;
        comparison_label: string;
    };
    submissions: {
        value: number;
        delta_percent: number | null;
        comparison_label: string;
    };
}

export interface EnrollmentPoint {
    key: string;
    label: string;
    full_label: string;
    count: number;
    delta_percent: number | null;
}

export interface AttendanceDay {
    date: string;
    label: string;
    full_label: string;
}

export interface AttendanceSeries {
    key: GradeLevelValue;
    label: string;
    values: Array<number | null>;
}

export interface AttendanceChartData {
    days: AttendanceDay[];
    series: AttendanceSeries[];
}

export type EmploymentStatusValue =
    | 'pns'
    | 'pppk'
    | 'honorer'
    | 'tetap_yayasan';

export interface TeacherRow {
    id: number;
    nip: string | null;
    nuptk: string | null;
    username?: string | null;
    has_account?: boolean;
    nama_lengkap: string;
    jenis_kelamin: 'L' | 'P';
    jenis_kelamin_label: string;
    email: string;
    bidang_keahlian: string | null;
    pendidikan_terakhir: string | null;
    no_telepon: string | null;
    alamat: string | null;
    status_kepegawaian: EmploymentStatusValue;
    status_kepegawaian_label: string;
    is_aktif: boolean;
    status_label: string;
}

export type SubjectGroupValue = 'umum' | 'peminatan' | 'muatan_lokal';

export interface SubjectRow {
    id: number;
    kode_mapel: string;
    nama_mapel: string;
    kelompok: SubjectGroupValue;
    kelompok_label: string;
    kkm: number;
    deskripsi: string | null;
    is_aktif: boolean;
    status_label: string;
}

export interface AcademicYearRow {
    id: number;
    nama: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_aktif: boolean;
    status_label: string;
    semester_count: number;
    kelas_count: number;
}

export type SemesterTypeValue = 'ganjil' | 'genap';

export interface AcademicYearOption {
    id: number;
    nama: string;
    is_aktif: boolean;
}

export interface SemesterRow {
    id: number;
    tahun_ajaran_id: number;
    tahun_ajaran_nama: string;
    jenis: SemesterTypeValue;
    jenis_label: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    is_aktif: boolean;
    status_label: string;
    kelas_count: number;
}

export interface SemesterOption {
    id: number;
    tahun_ajaran_id: number;
    tahun_ajaran_nama: string;
    jenis: SemesterTypeValue;
    jenis_label: string;
    is_aktif: boolean;
}

export interface TeacherOption {
    id: number;
    nama_lengkap: string;
    nip: string | null;
}

export interface KelasRow {
    id: number;
    tahun_ajaran_id: number;
    tahun_ajaran_nama: string;
    semester_id: number;
    semester_label: string;
    wali_kelas_id: number | null;
    wali_kelas_nama: string;
    kode_kelas: string;
    nama_kelas: string;
    tingkat: GradeLevelValue;
    tingkat_label: string;
    jurusan: string | null;
    kapasitas: number;
    is_aktif: boolean;
    status_label: string;
    siswa_count: number;
    pengajaran_count: number;
}

export interface TeachingClassOption {
    id: number;
    nama_kelas: string;
    periode_label: string;
}

export interface SubjectOption {
    id: number;
    kode_mapel: string;
    nama_mapel: string;
    kkm: number;
}

export interface TeachingAssignmentRow {
    id: number;
    kelas_id: number;
    kelas_nama: string;
    periode_label: string;
    mata_pelajaran_id: number;
    mapel_kode: string;
    mapel_nama: string;
    mapel_kkm: number;
    guru_id: number;
    guru_nama: string;
    kkm: number | null;
    effective_kkm: number;
    is_aktif: boolean;
    status_label: string;
    materi_count: number;
    tugas_count: number;
    kuis_count: number;
}

export type DayOfWeekValue =
    | 'senin'
    | 'selasa'
    | 'rabu'
    | 'kamis'
    | 'jumat'
    | 'sabtu';

export interface ScheduleAssignmentOption {
    id: number;
    label: string;
}

export interface ScheduleClassOption {
    id: number;
    nama_kelas: string;
}

export interface ScheduleRow {
    id: number;
    pengajaran_id: number;
    kelas_nama: string;
    periode_label: string;
    mapel_nama: string;
    mapel_kode: string;
    guru_nama: string;
    hari: DayOfWeekValue;
    hari_label: string;
    jam_mulai: string;
    jam_selesai: string;
    ruangan: string | null;
}

export type MaterialTypeValue = 'dokumen' | 'video' | 'tautan' | 'teks';

export interface MaterialRow {
    id: number;
    pengajaran_id: number;
    kelas_nama: string;
    mapel_nama: string;
    guru_nama: string;
    judul: string;
    deskripsi: string | null;
    tipe: MaterialTypeValue;
    tipe_label: string;
    tautan_eksternal: string | null;
    urutan: number;
    is_dipublikasikan: boolean;
    status_label: string;
    tanggal_publikasi: string | null;
}

export interface TaskRow {
    id: number;
    pengajaran_id: number;
    kelas_nama: string;
    mapel_nama: string;
    guru_nama: string;
    judul: string;
    instruksi: string | null;
    bobot_nilai: number;
    nilai_maksimal: number;
    batas_pengumpulan: string;
    izinkan_terlambat: boolean;
    is_dipublikasikan: boolean;
    status_label: string;
    pengumpulan_count: number;
}

export interface QuizRow {
    id: number;
    pengajaran_id: number;
    kelas_nama: string;
    mapel_nama: string;
    guru_nama: string;
    judul: string;
    deskripsi: string | null;
    durasi_menit: number;
    waktu_mulai: string | null;
    waktu_selesai: string | null;
    acak_soal: boolean;
    tampilkan_nilai: boolean;
    maksimal_percobaan: number;
    is_dipublikasikan: boolean;
    status_label: string;
    soal_count: number;
    pengerjaan_count: number;
}

export interface GradeRow {
    id: number;
    sumber: 'tugas' | 'kuis';
    sumber_label: string;
    siswa_nama: string;
    siswa_nis: string;
    kelas_nama: string;
    mapel_nama: string;
    judul: string;
    nilai: number | null;
    status_key: 'dinilai' | 'belum_dinilai';
    status_label: string;
    tanggal: string;
    penilai: string;
    umpan_balik: string | null;
}

export interface StudentRow {
    id: number;
    school_class_id?: number;
    student_number: string;
    username?: string | null;
    has_account?: boolean;
    name: string;
    gender?: 'L' | 'P';
    gender_label?: string;
    email: string | null;
    class_name: string;
    homeroom_teacher: string;
    status: StudentStatusValue;
    status_label: string;
    enrolled_at: string;
    enrolled_label?: string;
}

export interface PaymentRow {
    id: number;
    student_name: string;
    student_number?: string;
    class_name: string;
    package_name: string;
    amount: number;
    status: PaymentStatusValue;
    status_label: string;
    date_label: string;
}

export interface ClassOption {
    id: number;
    name: string;
    grade_level: GradeLevelValue;
}

export interface StudentOption {
    id: number;
    student_number: string;
    username?: string | null;
    has_account?: boolean;
    name: string;
}

export interface SchoolClassRow {
    id: number;
    code: string;
    name: string;
    grade_level: GradeLevelValue;
    grade_label: string;
    homeroom_teacher: string;
    semester: Semester;
    subject_count: number;
    capacity: number;
    students_count: number;
    is_active: boolean;
}

export type AttendanceStatusValue = 'hadir' | 'izin' | 'sakit' | 'alpa';

export interface AttendanceStatusOption {
    value: AttendanceStatusValue;
    label: string;
}

export interface AttendanceSessionRow {
    id: number;
    pengajaran_id: number;
    kelas_nama: string;
    mapel_nama: string;
    guru_nama: string;
    tanggal: string;
    pertemuan_ke: number;
    materi_bahasan: string | null;
    waktu_buka: string | null;
    waktu_tutup: string | null;
    is_terbuka: boolean;
    status_label: string;
    total_absensi_count: number;
    hadir_count: number;
    izin_count: number;
    sakit_count: number;
    alpa_count: number;
}

export interface AttendanceStudentRow {
    siswa_id: number;
    nis: string;
    nama_lengkap: string;
    status: AttendanceStatusValue;
    keterangan: string;
    sudah_dicatat: boolean;
    waktu_catat: string | null;
}

export type AnnouncementTargetValue = 'semua' | 'guru' | 'siswa';

export interface AnnouncementTargetOption {
    value: AnnouncementTargetValue;
    label: string;
}

export interface AnnouncementRow {
    id: number;
    kelas_id: number | null;
    kelas_nama: string;
    pembuat_nama: string;
    judul: string;
    isi: string;
    target_role: AnnouncementTargetValue;
    target_label: string;
    is_disematkan: boolean;
    tanggal_publikasi: string | null;
}

export interface SchoolProfileData {
    id: number | null;
    nama_sekolah: string;
    npsn: string;
    akreditasi: string;
    visi: string;
    misi: string;
    sejarah: string;
    sambutan_kepala_sekolah: string;
    nama_kepala_sekolah: string;
    path_foto_kepala_sekolah: string;
    path_logo: string;
    alamat: string;
    telepon: string;
    email: string;
    jam_operasional: string;
    updated_at: string | null;
}

export interface NewsRow {
    id: number;
    penulis_nama: string;
    judul: string;
    slug: string;
    ringkasan: string | null;
    konten: string;
    path_gambar_utama: string | null;
    kategori: string | null;
    is_dipublikasikan: boolean;
    status_label: string;
    tanggal_publikasi: string | null;
}

export interface FacilityRow {
    id: number;
    nama: string;
    kategori: string | null;
    deskripsi: string | null;
    path_gambar: string | null;
    kapasitas: number | null;
    urutan: number;
    is_aktif: boolean;
    status_label: string;
}

export type AchievementLevelValue =
    | 'sekolah'
    | 'kota'
    | 'provinsi'
    | 'nasional'
    | 'internasional';

export interface AchievementLevelOption {
    value: AchievementLevelValue;
    label: string;
}

export interface AchievementRow {
    id: number;
    judul: string;
    kategori: string | null;
    tingkat: AchievementLevelValue;
    tingkat_label: string;
    peringkat: string;
    nama_peraih: string;
    tahun: number;
    deskripsi: string | null;
    path_gambar: string | null;
    is_dipublikasikan: boolean;
    status_label: string;
}

export interface GalleryRow {
    id: number;
    judul: string;
    kategori: string | null;
    deskripsi: string | null;
    path_file: string;
    tanggal_kegiatan: string | null;
    is_dipublikasikan: boolean;
    status_label: string;
    urutan: number;
}

export interface AttendanceRecapRow {
    siswa_id: number;
    nis: string;
    nama_lengkap: string;
    kelas_nama: string;
    hadir_count: number;
    izin_count: number;
    sakit_count: number;
    alpa_count: number;
    total_count: number;
    persentase_hadir: number;
}

export interface GradeRecapRow {
    siswa_id: number;
    nis: string;
    nama_lengkap: string;
    kelas_nama: string;
    tugas_count: number;
    rata_tugas: number | null;
    kuis_count: number;
    rata_kuis: number | null;
    rata_keseluruhan: number | null;
}
