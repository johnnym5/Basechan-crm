
export type StudentStatus = 'Lead' | 'Contacted' | 'Applied' | 'Reviewing' | 'Accepted' | 'Enrolled';

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  program: string;
  intake: string;
  country: string;
  status: StudentStatus;
  tags: string[];
  updatedAt: number;
  counselorId?: string;
  branch?: string;
  startYear?: string;
  instituteId?: string;
  // Financial Hub / POF Fields
  pofRequired?: number;
  pofCurrent?: number;
  pofStatus?: 'Pending' | 'Verified' | 'Rejected';
}

export interface Institute {
  id: string;
  name: string;
  location: string;
  courses: string[];
  updatedAt: number;
}

export interface Task {
  id: string;
  studentId: string;
  title: string;
  dueDate: number;
  assignedTo: string;
  status: 'Pending' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  updatedAt: number;
}

export interface Activity {
  id: string;
  studentId: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  timestamp: number;
  updatedAt: number;
}

export interface DocumentAsset {
  id: string;
  studentId: string;
  name: string;
  category: 'ID' | 'Certificate' | 'Application' | 'Financial' | 'Other';
  size: string;
  url?: string;
  uploadedAt: number;
  updatedAt: number;
}

export interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  type: 'student-staff' | 'staff-internal';
  studentId?: string; // Only for student-staff chat
  timestamp: number;
  updatedAt: number;
}

export interface UserProfile {
  id: string;
  uid: string;
  username: string;
  email: string;
  name: string;
  role: 'superadmin' | 'admin' | 'staff' | 'counselor' | 'finance' | 'student';
  isActive: boolean;
  createdAt: any;
  lastActive?: any;
  permissions?: {
    showCRM: boolean;
    showPOF: boolean;
    showAnalytics: boolean;
    canAdd: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canViewAllData: boolean;
  };
}

export interface SystemLog {
  id: string;
  action: string;
  details: string;
  performedBy: string;
  performedByName: string;
  type: 'info' | 'warning' | 'critical' | 'error';
  createdAt: any;
  terminalId: string;
}
