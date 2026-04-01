
export type UserRole = 
  | 'superadmin' 
  | 'admin' 
  | 'counselor' 
  | 'agent' 
  | 'sub-agent' 
  | 'student' 
  | 'finance' 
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
  profilePhotoUrl?: string;
  lastLoginAt?: number;
  createdAt: number;
  updatedAt: number;
  passphrase?: string; // For manual bypass logic if used
  username?: string;
}

export interface Role {
  id: string;
  name: string;
  permissions: string[];
  description: string;
}

export interface Student {
  id: string;
  userId: string;
  leadId?: string;
  assignedAgentId?: string;
  assignedCounselorId?: string;
  name: string;
  email: string;
  phone: string;
  nationality?: string;
  academicLevel?: string;
  preferredDestination?: string;
  preferredIntake?: string;
  passportStatus?: 'Valid' | 'Expired' | 'Applying';
  visaStatus?: string;
  testScores?: string[];
  notes?: string;
  program?: string;
  university?: string;
  intake?: string;
  country?: string;
  status: string;
  stage: string;
  tags: string[];
  branch?: string;
  counselorName?: string;
  pofRequired?: number;
  pofCurrent?: number;
  pofStatus?: 'Pending' | 'Verified' | 'Rejected';
  casStatus?: string;
  ihsStatus?: string;
  visaDecision?: string;
  biometricsDate?: number;
  createdAt: number;
  updatedAt: number;
  sortOrder?: number;
  applications: Application[];
}

export interface Lead {
  id: string;
  source: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  studyGoal: string;
  stage: 'New' | 'Contacted' | 'Qualified' | 'Nurturing' | 'Converted' | 'Lost';
  assignedAgentId?: string;
  assignedStaffId?: string;
  convertedStudentId?: string;
  notes?: string;
  followUpDate?: number;
  createdAt: number;
  updatedAt: number;
}

export interface School {
  id: string;
  name: string;
  country: string;
  city: string;
  summary: string;
  website: string;
  contactInfo: string;
  intakeStatus: string;
  programmes: Program[];
  lastUpdated: number;
  updatedAt?: number;
}

export interface Program {
  id: string;
  institutionId: string;
  institutionName?: string;
  title: string;
  level: string;
  subjectArea: string;
  intakeMonths: string[];
  tuitionFee: number;
  currency: string;
  applicationFee: number;
  entryRequirements: string;
  scholarshipAvailable: boolean;
  workPermitInfo: string;
  createdAt: number;
  updatedAt: number;
}

export interface Application {
  id: string;
  studentId?: string;
  studentName?: string;
  programId?: string;
  programName?: string;
  schoolId?: string;
  university?: string;
  program?: string;
  assignedStaffId?: string;
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Conditional Offer' | 'Unconditional Offer' | 'CAS Issued' | 'Visa Processing' | 'Approved' | 'Rejected' | 'Deferred' | 'Enrolled' | 'Pending' | 'Withdrawn';
  submittedAt?: number;
  offerType?: string;
  documentStatus?: string;
  visaStatus?: string;
  deadline?: number;
  notes?: string;
  updatedAt: number;
  createdAt?: number;
}

export interface DocumentAsset {
  id: string;
  studentId: string;
  applicationId?: string;
  documentType: 'Passport' | 'Transcript' | 'Certificate' | 'English Result' | 'SOP' | 'CV' | 'LOR' | 'Offer Letter' | 'Visa Doc' | 'Financial' | 'Other';
  fileName: string;
  fileUrl: string;
  fileSize: string;
  version: string;
  expiryDate?: number;
  status: 'Uploaded' | 'Verified' | 'Rejected' | 'Missing';
  uploadedBy: string;
  createdAt: number;
  updatedAt: number;
}

export interface DocumentRequest {
  id: string;
  studentId: string;
  applicationId?: string;
  requestedBy: string;
  documentType: string;
  status: 'Pending' | 'Submitted' | 'Received' | 'Overdue';
  dueDate: number;
  notes?: string;
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // Personnel Name/ID
  studentId: string;
  relatedLeadId?: string;
  relatedApplicationId?: string;
  priority: 'Low' | 'Medium' | 'High';
  dueDate: number;
  status: 'pending' | 'completed';
  createdAt: number;
  updatedAt: number;
}

export interface Activity {
  id: string;
  studentId: string;
  type: 'call' | 'email' | 'meeting' | 'note' | 'status_change' | 'task_created' | 'document_uploaded';
  title: string;
  description: string;
  createdBy: string;
  createdAt: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientId?: string;
  studentId?: string;
  leadId?: string;
  type: 'student-staff' | 'staff-internal';
  channel: 'In-App' | 'WhatsApp' | 'Email';
  subject?: string;
  text: string;
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed';
  timestamp: number;
  updatedAt: number;
}

export interface ServiceRequest {
  id: string;
  studentId: string;
  type: 'Accommodation' | 'Travel' | 'Visa Guidance' | 'Other';
  status: 'New' | 'In Progress' | 'Fulfilled' | 'Cancelled';
  assignedTo?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AccommodationRequest extends ServiceRequest {
  accommodationType: 'Single' | 'Shared' | 'Family' | 'Homestay';
  locationPreference: string;
  universityId?: string;
  budget?: number;
  arrivalDate: number;
}

export interface TravelRequest extends ServiceRequest {
  airport: string;
  arrivalDate: number;
  pickupRequired: boolean;
  insuranceRequired: boolean;
}

export interface VisaRequest extends ServiceRequest {
  destinationCountry: string;
  checklistStatus: string;
  documentChecklist: string[];
}

export interface CommissionRule {
  id: string;
  institutionId?: string;
  programId?: string;
  agentTier: string;
  commissionType: 'Percentage' | 'Fixed';
  amount: number;
  conditions: string;
}

export interface CommissionRecord {
  id: string;
  agentId: string;
  studentId: string;
  applicationId: string;
  commissionRuleId: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Paid' | 'Rejected';
  approvedBy?: string;
  paidAt?: number;
  payoutReference?: string;
  createdAt: number;
}

export interface Payment {
  id: string;
  commissionRecordId: string;
  amount: number;
  paymentMethod: string;
  paymentDate: number;
  reference: string;
  status: 'Completed' | 'Processing' | 'Failed';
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

export interface AgencySettings {
  id: string;
  pipelineStages: string[];
  customFields: Array<{ name: string; type: string }>;
  updatedAt?: number;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  createdAt: any;
}

export type StudentStatus = 
  | "Lead"
  | "Contacted"
  | "Applied"
  | "Reviewing"
  | "Accepted"
  | "Enrolled";
