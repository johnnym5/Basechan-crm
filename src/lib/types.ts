export type UserRole = 
  | 'superadmin' 
  | 'admin' 
  | 'teacher' 
  | 'accountant' 
  | 'counselor' 
  | 'finance'
  | 'agent' 
  | 'sub-agent'
  | 'student' 
  | 'parent'
  | 'operations';

export type UserStatus = 'Active' | 'Inactive' | 'Suspended' | 'Pending';

export type FeatureStatus = 'enabled' | 'disabled' | 'hidden';

export interface UserProfile {
  id: string;
  uid: string;
  agencyId: string; // Mandatory for Multi-Tenant isolation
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
  organisationName?: string;
  features?: Record<string, FeatureStatus>;
}

export type StudentStatus = 'Lead' | 'Contacted' | 'Qualified' | 'Nurturing' | 'Converted' | 'Applied' | 'Reviewing' | 'Accepted' | 'Enrolled' | 'Withdrawn';
export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Unqualified' | 'Converted';
export type BusinessModel = 'B2B' | 'B2C';

export interface Application {
  id: string;
  referenceId?: string;
  schoolId?: string;
  university: string;
  program: string;
  status: string;
  assignedStaff?: { id: string; name: string; avatar?: string } | null;
  createdAt?: number;
  updatedAt: number;
  [key: string]: unknown;
}

export interface Student {
  id: string;
  agencyId: string; // Mandatory for Multi-Tenant isolation
  userId: string;
  schoolId: string;
  name: string;
  email: string;
  phone: string;
  dob?: number;
  gender?: string;
  address?: string;
  linkedIn?: string;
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
  country?: string;
  state?: string;
  city?: string;
  highestEducation?: string;
  areaOfInterest?: string;
  preferredIntakeYear?: string;
  testScore?: string;
  alternateEmail?: string;
  alternateMobile?: string;
  utmSource?: string;
  studyLevel?: string;
  destinationCountry?: string;
  workExperience?: string;
  fundingSource?: string;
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
  applications?: Application[];
  shortlistedProgramIds?: string[];
  notes?: string;
  createdAt: number;
  updatedAt: number;
  sortOrder?: number;
  businessModel: BusinessModel;
}

export interface AttendanceRecord {
  id: string;
  agencyId: string;
  schoolId: string;
  studentId: string;
  date: number;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  markedById: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface InvoicePaymentRecord {
  id: string;
  amount: number;
  recordedAt: number;
  recordedBy: string;
  reference?: string;
}

export interface Invoice {
  id: string;
  agencyId: string;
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
  paymentHistory?: InvoicePaymentRecord[];
}

export interface Notice {
  id: string;
  agencyId: string;
  schoolId?: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'critical';
  target: 'all' | 'staff' | 'student' | 'parent';
  author: string;
  createdAt: number;
  readAt?: number;
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'status_change' | 'task_created' | 'task_completed' | 'task_reopened' | 'document_uploaded' | 'reenquiry' | 'note';

export interface Activity {
  id: string;
  agencyId: string;
  studentId: string;
  taskId?: string;
  type: ActivityType;
  title: string;
  description: string;
  createdBy: string;
  createdAt: number;
}

export interface Task {
  id: string;
  agencyId: string;
  studentId: string;
  title: string;
  description: string;
  assignedTo: string;
  assignedToId?: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'pending' | 'completed';
  dueDate: number;
  completedAt?: number | null;
  completedBy?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface AgencySettings {
  id: string;
  agencyId: string;
  pipelineStages: string[];
  customFields: any[];
  updatedAt?: number;
  
  // Tier 1 Settings
  smtpHost?: string;
  smtpPort?: string;
  emailSignature?: string;

  // Tier 2 Settings
  intakeCycles: { id: string; name: string; deadline: number; cap: number }[];
  documentRules: { condition: string; requirements: string[] }[];
  testScoreMapping: Record<string, string>;
  defaultCommissionRate: number;

  // Tier 3 Settings
  routingMode?: 'round-robin' | 'territory' | 'manual';
  intakeCapEnabled?: boolean;
  communicationFallbackPriority: string[]; // ['WhatsApp', 'SMS', 'Email']
  conflictResolutionMode?: 'crm-wins' | 'registry-wins' | 'hold';
  immutableLoggingEnabled?: boolean;
  anonymizationDays?: number;
  ipWhitelist?: string[];
}

export interface DocumentRequest {
  id: string;
  agencyId: string;
  studentId: string;
  documentType: string;
  dueDate: number;
  status: 'Pending' | 'Submitted' | 'Received' | 'Overdue';
  requestedBy: string;
  createdAt: number;
  updatedAt?: number;
}

export interface DocumentAsset {
  id: string;
  agencyId: string;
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
  agencyId: string;
  studentId: string;
  type: 'Accommodation' | 'Travel' | 'Visa';
  status: 'New' | 'In Progress' | 'Fulfilled' | 'Cancelled';
  createdAt: number;
  updatedAt: number;
  [key: string]: any;
}

export interface TrackingToken {
  id: string; // Cryptographically secure token string
  studentId: string;
  agencyId: string;
  createdAt: number;
  expiresAt: number;
  active: boolean;
}

export interface CommissionRule {
  id: string;
  agencyId: string;
  agentTier: string;
  commissionType: string;
  amount: number;
  conditions: string;
  createdAt: number;
}

export interface CommissionRecord {
  id: string;
  agencyId: string;
  agentId: string;
  studentId: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Paid';
  payoutReference?: string;
  approvedBy?: string;
  paidAt?: number;
  createdAt: number;
  updatedAt?: number;
}

export interface Message {
  id: string;
  agencyId: string;
  studentId?: string;
  text: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  type: 'student-staff' | 'staff-internal';
  channel: 'In-App' | 'WhatsApp' | 'Email';
  status: 'Queued' | 'Sent' | 'Delivered' | 'Read' | 'Failed';
  timestamp: number;
  updatedAt: number;
}

export interface Branch {
  id: string;
  agencyId: string;
  name: string;
  location: string;
}

export interface FeeStructure {
  id: string;
  agencyId: string;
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
  agencyId: string;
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
  programmes: any[];
}

export interface SchoolSearchLog {
  id: string;
  agencyId: string;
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

export interface ImportBatch {
  id: string;
  agencyId: string;
  fileName: string;
  sheetsImported: string[];
  totalRows: number;
  importedCount: number;
  skippedCount: number;
  errorCount: number;
  importedBy: string;
  createdAt: number;
}

export interface ImportRowPreview {
  rowIndex: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  fundingStatus: string;
  counselorName: string;
  channel: string;
  notes: string;
  stage: LeadStatus;
  country?: string;
  businessModel?: BusinessModel;
  validationErrors?: string[];
  /** Populated during deduplication pass */
  duplicate?: boolean;
}
