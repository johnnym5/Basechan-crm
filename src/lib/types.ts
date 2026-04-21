
export type UserRole = 
  | 'superadmin' 
  | 'admin' 
  | 'teacher' 
  | 'accountant' 
  | 'counselor' 
  | 'agent' 
  | 'sub-agent'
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
  emergencyAccessRequested?: boolean;
  emergencyAccessGranted?: boolean;
}

export type StudentStatus = 'Lead' | 'Contacted' | 'Applied' | 'Reviewing' | 'Accepted' | 'Enrolled' | 'Withdrawn';
export type BusinessModel = 'B2B' | 'B2C';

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
  status: StudentStatus;
  stage: string;
  tags: string[];
  branch?: string;
  assignedStaffId?: string;
  counselorId?: string;
  counselorName?: string;
  assignedAgentId?: string;
  university?: string;
  program?: string;
  course?: string;
  intake?: string;
  pofRequired?: number;
  pofCurrent?: number;
  pofStatus?: 'Pending' | 'Verified' | 'Rejected';
  casStatus?: string;
  ihsStatus?: string;
  biometricsDate?: number;
  visaDecision?: string;
  applications?: any[];
  createdAt: number;
  updatedAt: number;
  sortOrder?: number;
  businessModel: BusinessModel;
}

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  studentId: string;
  date: number; // Start of day timestamp
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  markedById: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Invoice {
  id: string;
  schoolId: string;
  studentId: string;
  amount: number;
  currency: string;
  type: 'Tuition' | 'Service Fee' | 'Exam' | 'Other' | 'Application Service Charge' | 'Proof of Funds (POF)' | 'Statement of Purpose (SOP)' | 'Visa Application Charge' | 'Accommodation' | 'Airport Pickup' | 'Pre-generated Files for Import' | 'Lead Generation';
  status: 'Paid' | 'Partial' | 'Unpaid';
  dueDate: number;
  paidAmount: number;
  description?: string;
  createdAt: number;
  updatedAt: number;
  paymentReference?: string;
}

export interface FeeStructure {
  id: string;
  label: string;
  amount: number;
  currency: string;
  category: string;
  updatedAt: number;
}

export type SchoolType = "nursery" | "primary" | "secondary" | "college" | "university" | "training_center" | "other";
export type IntakeStatus = "accepting" | "not_accepting" | "unknown" | "needs_review";

export interface IntakeEvidence {
  sourceUrl: string;
  sourceTitle: string;
  excerpt: string;
  checkedAt: number;
}

export interface School {
  id: string;
  name: string;
  type: SchoolType;
  level: string[];
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  socialLinks: string[];
  intakeStatus: IntakeStatus;
  intakeEvidence: IntakeEvidence[];
  description: string;
  logoUrl: string;
  tags: string[];
  isVerified: boolean;
  duplicateOfSchoolId?: string;
  createdBy: string;
  createdAt: number;
  updatedAt: number;
  programmes: any[]; // Legacy support for UI
}

export interface SchoolSearchLog {
  id: string;
  query: string;
  searchedBy: string;
  resultsCount: number;
  searchedAt: number;
  filters: {
    city?: string;
    state?: string;
    type?: string;
  };
  sourceUrls: string[];
  status: "success" | "partial" | "failed";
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
  schoolId?: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'critical';
  target: 'all' | 'staff' | 'student' | 'parent';
  author: string;
  createdAt: number;
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'status_change' | 'task_created' | 'document_uploaded' | 'note';

export interface Activity {
  id: string;
  studentId: string;
  type: ActivityType;
  title: string;
  description: string;
  createdBy: string;
  createdAt: number;
}

export interface Task {
  id: string;
  studentId: string;
  title: string;
  description: string;
  assignedTo: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'pending' | 'completed';
  dueDate: number;
  createdAt: number;
  updatedAt: number;
}

export interface AgencySettings {
  id: string;
  pipelineStages: string[];
  customFields: any[];
  updatedAt?: number;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  studyGoal: string;
  source: string;
  stage: 'New' | 'Contacted' | 'Qualified' | 'Nurturing' | 'Converted';
  notes?: string;
  createdAt: number;
  updatedAt: number;
  businessModel: BusinessModel;
}

export interface DocumentRequest {
  id: string;
  studentId: string;
  documentType: string;
  dueDate: number;
  status: 'Pending' | 'Submitted' | 'Received' | 'Overdue';
  requestedBy: string;
  createdAt: number;
}

export interface DocumentAsset {
  id: string;
  studentId: string;
  fileName: string;
  fileUrl: string;
  fileSize: string;
  documentType: 'Passport' | 'Transcript' | 'SOP' | 'CV' | 'LOR' | 'POF' | 'TB' | 'English' | 'Other';
  status: 'Uploaded' | 'Verified' | 'Rejected';
  version: string;
  uploadedBy: string;
  createdAt: number;
  updatedAt: number;
}

export interface ServiceRequest {
  id: string;
  studentId: string;
  type: 'Accommodation' | 'Travel' | 'Visa';
  status: 'New' | 'In Progress' | 'Fulfilled' | 'Cancelled';
  createdAt: number;
  updatedAt: number;
  [key: string]: any;
}

export interface CommissionRule {
  id: string;
  agentTier: string;
  commissionType: string;
  amount: number;
  conditions: string;
  createdAt: number;
}

export interface CommissionRecord {
  id: string;
  agentId: string;
  studentId: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Paid';
  payoutReference?: string;
  approvedBy?: string;
  paidAt?: number;
  createdAt: number;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
}

export interface Message {
  id: string;
  studentId?: string;
  text: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  type: 'student-staff' | 'staff-internal';
  channel: 'In-App' | 'WhatsApp' | 'Email';
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed';
  timestamp: number;
  updatedAt: number;
}
