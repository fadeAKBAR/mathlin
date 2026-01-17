export interface ClassGroup {
    id: string;
    name: string; // e.g., "X MIPA 1"
  }
  
  export interface Student {
    id: string;
    nisn: string;
    name: string;
    classId: string;
  }
  
  export enum AttendanceStatus {
    PRESENT = 'Hadir',
    SICK = 'Sakit',
    PERMISSION = 'Izin',
    ABSENT = 'Alpa',
    LATE = 'Terlambat'
  }
  
  export interface AttendanceRecord {
    id: string;
    studentId: string;
    date: string; // ISO Date string YYYY-MM-DD
    status: AttendanceStatus;
    timestamp: number;
  }
  
  export interface TeachingSchedule {
    id: string;
    day: string; // "Senin", "Selasa", etc.
    startTime: string;
    endTime: string;
    classId: string;
  }
  
  export interface AppSettings {
    gasUrl: string; // Google Apps Script Web App URL
    teacherName: string;
    schoolName: string;
  }
  
  // Helper for App State
  export interface AppState {
    classes: ClassGroup[];
    students: Student[];
    attendance: AttendanceRecord[];
    schedules: TeachingSchedule[];
    settings: AppSettings;
  }

  export type PageView = 'dashboard' | 'attendance' | 'data-master' | 'reports' | 'settings' | 'qr-gallery';