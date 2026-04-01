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
  program?: string;
  course?: string; // Alias for program
  intake?: string;
  country?: string;
  status: StudentStatus;
  stage: string; // Pipeline Index
  tags: string[];
  assignedTo: string; // Personnel UID (Primary Link)
  counselorName?: string;
  branch?: string;
  schoolId?: string;
  university?: string;
  pofRequired?: number;
  pofCurrent?: number;
  pofStatus?: 'Pending' | 'Verified' | 'Rejected';
  sortOrder?: number;
  casStatus?: 'Pending' | 'Issued' | 'N/A';
  ihsStatus?: 'Pending' | 'Paid' | 'N/A';
  visaDecision?: 'Pending' | 'Approved' | 'Refused' | 'N/A';
  biometricsDate?: number;
  applications?: Application[];
  createdAt: number;
  updatedAt: number;
}

export interface Task {
  id: string;
  title: string;
  studentId: string;
  assignedTo: string;
  dueDate: number;
  status: 'pending' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
  updatedAt: number;
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'note' | 'status_change' | 'task_created' | 'document_uploaded';

export interface Activity {
  id: string;
  studentId: string;
  type: ActivityType;
  title: string;
  description: string;
  createdBy: string; // Personnel ID or Name
  createdAt: number;
}

export interface DocumentAsset {
  id: string;
  studentId: string;
  name: string;
  url?: string;
  category: 'id' | 'certificate' | 'application' | 'financial';
  uploadedBy: string;
  createdAt: number;
  updatedAt: number;
  size?: string;
}

export interface UserProfile {
  id: string;
  uid: string;
  username: string;
  email: string;
  name: string;
  passphrase?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: any;
  lastActive?: any;
  emergencyAccessRequested?: boolean;
  emergencyAccessGranted?: boolean;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'critical';
  target: 'all' | 'staff' | 'student';
  author: string;
  createdAt: number;
}

export interface Invoice {
  id: string;
  studentId: string;
  amount: number;
  currency: string;
  type: 'Service Fee' | 'Tuition Deposit' | 'Visa Fee' | 'Other';
  status: 'Unpaid' | 'Paid' | 'Cancelled';
  dueDate: number;
  createdAt: number;
  updatedAt: number;
}

export interface School {
  id: string;
  name: string;
  country: string;
  intakeStatus: string;
  programmes: Array<{ name: string; requirement: string; status: string; tuition: string }>;
  lastUpdated: number;
  updatedAt?: number;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  createdAt: any;
}

export interface AgencySettings {
  id: string;
  pipelineStages: string[];
  customFields: Array<{ name: string; type: string }>;
  updatedAt?: number;
}
