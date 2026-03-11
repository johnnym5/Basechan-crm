
import { Timestamp } from "firebase/firestore";

export type UserRole = 'superadmin' | 'admin' | 'counselor' | 'finance' | 'student' | 'user';

export interface UserPermissions {
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canViewAllData: boolean;
  showCRM: boolean;
  showPOF: boolean;
  showAnalytics: boolean;
}

export interface UserProfile {
  id: string;
  uid: string;
  username: string;
  email: string;
  password?: string;
  phoneNumber?: string;
  name: string;
  role: UserRole;
  isAdmin?: boolean;
  isCounselor?: boolean;
  isStudent?: boolean;
  isFinance?: boolean;
  isSuperAdmin?: boolean;
  isActive?: boolean;
  lastActive?: Timestamp;
  createdAt: Timestamp;
  permissions?: UserPermissions;
}

export type StudentStatus = 
  | 'Created' 
  | 'Welcome Message' 
  | 'Welcome Call' 
  | 'Counselling Booked' 
  | 'Counselling Done' 
  | 'Converted' 
  | 'Disqualified';

export type AcademicProgram = 'Msc' | 'Bsc' | 'Undergraduate' | 'PG';
export type SponsorshipType = 'Self-funded' | 'Sponsorship' | 'Parents/Relative';

export interface InteractionLog {
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  staffName: string;
  createdAt: Timestamp;
}

export interface PaymentMilestone {
  title: string;
  amount: number;
  status: 'Paid' | 'Pending';
  date: Timestamp;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  status: StudentStatus;
  lastContacted: Timestamp;
  country: string;
  phoneNumber?: string;
  city?: string;
  branch?: string;
  source?: string;
  counselorId: string;
  counselorName?: string;
  university?: string;
  course?: string;
  program?: AcademicProgram;
  sponsorship?: SponsorshipType;
  startMonth?: string;
  startYear?: string;
  documentsStatus?: {
    degreeCertificate: boolean;
    academicTranscripts: boolean;
    cv: boolean;
    englishTest: boolean;
    passportDataPage: boolean;
    academicReferenceLetter: boolean;
    professionalReferenceLetter: boolean;
    marriageCertificate: boolean;
  };
  timeline?: InteractionLog[];
  payments?: PaymentMilestone[];
  isArchived?: boolean;
  linkedUserId?: string;
}

export interface POFRecord {
  id: string;
  studentId: string;
  studentName?: string;
  requiredAmount: number;
  currentBalance: number;
  currency: 'GBP' | 'USD' | 'EUR' | 'CAD' | 'NGN';
  status: 'Pending' | 'Verified';
  updatedAt: Timestamp;
  maturityDate?: Timestamp;
  history?: {
    amount: number;
    updatedAt: Timestamp;
    updatedBy: string;
  }[];
  extractedTransactions?: any[];
  linkedUserId?: string;
}

export interface PartnerSchool {
  id: string;
  name: string;
  country: string;
  intakeStatus: 'Open' | 'Closed' | 'Limited'; 
  programmes: {
    id: string;
    name: string;
    status: 'Available' | 'Unavailable';
    requirement?: string;
    tuition?: string;
  }[];
  lastUpdated: Timestamp;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: Timestamp;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  assignedTo: string; // User UID
  assignedName: string;
  studentId?: string;
  studentName?: string;
  category: 'follow-up' | 'document' | 'payment' | 'other';
  createdAt: Timestamp;
}

export interface SystemLog {
  id: string;
  action: string;
  performedBy: string;
  performedByName: string;
  details: string;
  createdAt: Timestamp;
  type: 'info' | 'warning' | 'critical';
}

export interface AppConfig {
  exchangeRates: {
    USD: number;
    GBP: number;
    CAD: number;
    EUR: number;
  };
  enforce2FA?: boolean;
  operationalLogging?: boolean;
  autoLeadAssignment?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Timestamp;
}

export interface BankTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
}
