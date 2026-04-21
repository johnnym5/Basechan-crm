
export type UserRole = 
  | 'superadmin' 
  | 'admin' 
  | 'teacher' 
  | 'accountant' 
  | 'counselor' 
  | 'agent' 
  | 'student' 
  | 'parent'
  | 'operations';

export type UserStatus = 'Active' | 'Inactive' | 'Suspended' | 'Pending';

export interface UserProfile {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  schoolId?: string;
  branchId?: string;
  profilePhotoUrl?: string;
  lastLoginAt?: number;
  createdAt: number;
  updatedAt: number;
  passphrase?: string;
  username?: string;
}

export interface Student {
  id: string;
  userId: string;
  schoolId: string;
  name: string;
  email: string;
  phone: string;
  dob?: number;
  gender?: string;
  address?: string;
  parentId?: string;
  currentGrade?: string;
  academicYear?: string;
  status: 'Inquiry' | 'Application' | 'Review' | 'Accepted' | 'Enrolled' | 'Withdrawn';
  stage: string;
  tags: string[];
  branch?: string;
  assignedStaffId?: string;
  pofRequired?: number;
  pofCurrent?: number;
  pofStatus?: 'Pending' | 'Verified' | 'Rejected';
  createdAt: number;
  updatedAt: number;
  sortOrder?: number;
}

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  studentId: string;
  date: number;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  markedById: string;
  notes?: string;
  createdAt: number;
}

export interface Invoice {
  id: string;
  schoolId: string;
  studentId: string;
  amount: number;
  currency: string;
  type: 'Tuition' | 'Service Fee' | 'Exam' | 'Other';
  status: 'Paid' | 'Partial' | 'Unpaid';
  dueDate: number;
  paidAmount: number;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

export interface School {
  id: string;
  name: string;
  country: string;
  city: string;
  type: 'University' | 'College' | 'High School';
  academicCalendar?: string;
  lastUpdated: number;
}

export interface SyncOperation {
  id: string;
  store: string;
  action: 'save' | 'delete';
  data: any;
  timestamp: number;
}

export interface Notice {
  id: string;
  schoolId: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'critical';
  target: 'all' | 'staff' | 'student' | 'parent';
  author: string;
  createdAt: number;
}
