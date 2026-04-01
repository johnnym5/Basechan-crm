
export type UserRole = 'superadmin' | 'admin' | 'staff' | 'counselor' | 'finance' | 'student';

export type StudentStatus = 'Lead' | 'Contacted' | 'Applied' | 'Reviewing' | 'Accepted' | 'Enrolled' | 'Graduated';

export interface Application {
  id: string;
  schoolId: string;
  university: string;
  program: string;
  status: 'Pending' | 'Conditional' | 'Unconditional' | 'Rejected' | 'Withdrawn';
  notes?: string;
  updatedAt: number;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  university?: string;
  schoolId?: string;
  course?: string;
  program?: string;
  intake?: string;
  status: StudentStatus;
  notes?: string;
  createdAt: number;
  updatedAt: number;
  country?: string;
  branch?: string;
  counselorId?: string;
  counselorName?: string;
  tags?: string[];
  pofRequired?: number;
  pofCurrent?: number;
  pofStatus?: 'Pending' | 'Verified' | 'Rejected';
  sortOrder?: number;
  // Visa Milestones
  casStatus?: 'Pending' | 'Issued' | 'N/A';
  ihsStatus?: 'Pending' | 'Paid' | 'N/A';
  visaDecision?: 'Pending' | 'Approved' | 'Refused' | 'N/A';
  biometricsDate?: number;
  // Multi-Application Tracking
  applications?: Application[];
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  code: string;
  isActive: boolean;
}

export interface Programme {
  name: string;
  requirement: string;
  status: string;
  tuition: string;
}

export interface School {
  id: string;
  name: string;
  country: string;
  intakeStatus: string;
  programmes: Programme[];
  lastUpdated: number;
  updatedAt?: number;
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

export interface Notice {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'critical';
  target: 'all' | 'staff' | 'student';
  author: string;
  createdAt: number;
  expiresAt?: number;
}

export interface Invoice {
  id: string;
  studentId: string;
  amount: number;
  currency: string;
  type: 'Service Fee' | 'Tuition Deposit' | 'Visa Fee' | 'Other';
  status: 'Unpaid' | 'Paid' | 'Cancelled';
  description?: string;
  dueDate: number;
  createdAt: number;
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
  studentId?: string;
  timestamp: number;
  updatedAt: number;
}

export interface UserProfile {
  id: string;
  uid: string;
  username: string;
  email: string;
  name: string;
  passphrase?: string;
  role: 'superadmin' | 'admin' | 'staff' | 'counselor' | 'finance' | 'student';
  isActive: boolean;
  emergencyAccessRequested?: boolean;
  emergencyAccessGranted?: boolean;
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
