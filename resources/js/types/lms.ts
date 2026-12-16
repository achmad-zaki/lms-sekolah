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

export interface FlashMessages {
    success: string | null;
    error: string | null;
}

export interface DashboardFilters {
    semester: Semester;
    enrollment_range: EnrollmentRange;
    attendance_days: AttendanceDays;
    payment_period: PaymentPeriod;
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
    paid_tuition: {
        value: number;
        paid_count: number;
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

export interface StudentRow {
    id: number;
    school_class_id?: number;
    student_number: string;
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
