
import { Timestamp } from "firebase/firestore";

export type UserRole = 'superadmin' | 'admin' | 'counselor' | 'finance' | 'student' | 'user';

export interface NotificationPrefs {
  email: boolean;
  inApp: boolean;
}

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
  password?: string; // Custom login password stored in DB
  phoneNumber?: string;
  name: string;
  role: UserRole;
  isAdmin?: boolean;
  isCounselor?: boolean;
  isStudent?: boolean;
  isFinance?: boolean;
  isSuperAdmin?: boolean;
  notifications?: NotificationPrefs;
  isActive?: boolean;
  lastActive?: Timestamp;
  createdAt: Timestamp;
  studentId?: string; 
  permissions?: UserPermissions;
  counselorId?: string;
}

export type StaffProfile = UserProfile;

export type StudentStatus = 
  | 'Created' 
  | 'Welcome Message' 
  | 'Welcome Call' 
  | 'Counselling Booked' 
  | 'Counselling Done' 
  | 'Converted' 
  | 'Disqualified' 
  | 'Other';

export type StudentSource = 'Organic' | 'In Organic' | 'Facebook' | 'Referral' | 'Whatsapp' | 'Email';

export type AcademicProgram = 'Msc' | 'Bsc' | 'Undergraduate' | 'PG';
export type SponsorshipType = 'Self-funded' | 'Sponsorship' | 'Parents/Relative';

export interface StudentDocument {
  name: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  updatedAt: Timestamp;
}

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
  source: StudentSource;
  lastContacted: Timestamp;
  country: string;
  preferredLocation?: string;
  city?: string;
  branch?: string;
  counselorId: string;
  counselorName?: string;
  university?: string;
  course?: string;
  cgpa?: string;
  program?: AcademicProgram;
  startMonth?: string;
  startYear?: string;
  sponsorship?: SponsorshipType;
  visaRefusal?: string;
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
  phoneNumber?: string;
  username?: string;
}

export type POFStatus = 'Pending' | 'Verified';

export interface POFSponsor {
  id: string;
  name: string;
  relationship: string;
  amount: number;
  isVerified: boolean;
}

export interface BankTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
}

export interface POFRecord {
  id: string;
  studentId: string;
  studentName?: string;
  tuitionFees: number;
  livingExpenses: number;
  requiredAmount: number;
  currentBalance: number;
  currency: 'GBP' | 'USD' | 'EUR' | 'CAD' | 'NGN';
  status: POFStatus;
  updatedAt: Timestamp;
  maturityDate?: Timestamp;
  sponsors?: POFSponsor[];
  notes?: string;
  history?: {
    amount: number;
    updatedAt: Timestamp;
    updatedBy: string;
  }[];
  extractedTransactions?: BankTransaction[];
  linkedUserId?: string;
}

export interface SchoolProgramme {
  name: string;
  status: 'Available' | 'Unavailable' | 'Inactive';
  requirement?: string;
  tuition?: string;
}

export interface PartnerSchool {
  id: string;
  name: string;
  country: string;
  intakeStatus: 'Open' | 'Closed' | 'Limited'; 
  programmes: SchoolProgramme[];
  lastUpdated: Timestamp;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: Timestamp;
}

export interface AppConfig {
  exchangeRates: {
    USD: number;
    GBP: number;
    CAD: number;
    EUR: number;
  };
  countries: {
    [countryName: string]: string[]; 
  };
  integrations: {
    whatsappKey: string;
    smtpKey: string;
  };
  commissionRates?: {
    serviceFee: number;
    visaSuccessFee: number;
  };
  enforce2FA?: boolean;
  operationalLogging?: boolean;
  autoLeadAssignment?: boolean;
}
