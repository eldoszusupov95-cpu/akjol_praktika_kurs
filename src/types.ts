export type UserRole = 'teacher' | 'student' | 'parent' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  fullName?: string;
  role: UserRole;
  photoURL?: string;
  phone?: string;
  schoolName?: string;
  classId?: string; // For students: e.g., "11-A"
  subjects?: string[]; // For teachers: e.g., ["Math", "Physics"]
  bio?: string;
  createdAt?: any;
}

export interface Student {
  id: string;
  name: string;
  fullName: string;
  photoURL?: string;
  classId: string; // e.g., "11-A"
  averageGrade?: number;
  attendanceRate?: number;
}

export interface Grade {
  id: string;
  studentId: string;
  teacherId: string;
  subject: string;
  score: number;
  date: string;
  comment?: string;
  createdAt?: any;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  subject?: string;
  teacherId?: string;
}

export type AttendanceStatus = AttendanceRecord['status'];

export interface SchoolClass {
  id: string;
  grade: number; // 1-11
  section: string; // A, B, C...
  teacherId?: string; // Class teacher
}

export type Language = 'kg' | 'ru' | 'en' | 'tr';
