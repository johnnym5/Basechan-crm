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
  branch?: string;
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

export interface UniversityApplication {
  id: string;
  universityId: string;
  universityName: string;
  programmeName: string;
  refNumber?: string;
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Conditional Offer' | 'Unconditional Offer' | 'Rejected' | 'Deferred' | 'Withdrawn';
  notes?: string;
  updatedAt: Timestamp;
}

export interface VisaApplication {
  id: string;
  studentId: string;
  casStatus: 'Pending' | 'Requested' | 'Issued';
  ihsStatus: 'Unpaid' | 'Paid';
  visaStatus: 'Not Started' | 'In Progress' | 'Submitted' | 'Biometrics Set' | 'Decision Received';
  biometricsDate?: Timestamp;
  notes?: string;
  updatedAt: Timestamp;
}

export interface InvoiceItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: string;
  studentId: string;
  studentName: string;
  items: InvoiceItem[];
  total: number;
  currency: string;
  status: 'Draft' | 'Sent' | 'Paid' | 'Cancelled';
  dueDate: Timestamp;
  createdAt: Timestamp;
  reference: string;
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
  source?: 'Social Media' | 'Referral' | 'Walk-in' | 'Education Fair' | 'Website';
  counselorId: string;
  counselorName?: string;
  university?: string;
  course?: string;
  program?: 'Msc' | 'Bsc' | 'Undergraduate' | 'PG';
  sponsorship?: 'Self-funded' | 'Sponsorship' | 'Parents/Relative';
  startYear?: string;
  
  // Academic Profile
  lastQualification?: string;
  gpa?: string;
  englishTestType?: 'IELTS' | 'TOEFL' | 'Duolingo' | 'PTE' | 'None';
  englishScore?: string;
  budget?: number;
  
  documentsStatus?: { [key: string]: boolean };
  documentUrls?: { [key: string]: string };
  applications?: UniversityApplication[];
  invoices?: Invoice[];
  isArchived?: boolean;
  linkedUserId?: string;
  
  // AI fields removed for manual operational phase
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
  history?: { amount: number; updatedAt: Timestamp; updatedBy: string }[];
}

export interface PartnerSchool {
  id: string;
  name: string;
  country: string;
  intakeStatus: 'Open' | 'Closed' | 'Limited'; 
  programmes: { id: string; name: string; status: 'Available' | 'Unavailable'; tuition?: number }[];
  commissionRate?: number; // percentage
  fixedCommission?: number; // flat fee
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  managerId?: string;
  managerName?: string;
  createdAt: Timestamp;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: Timestamp;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  assignedTo: string;
  assignedName: string;
  category: 'follow-up' | 'document' | 'payment' | 'other';
}

export interface SystemLog {
  id: string;
  action: string;
  performedBy: string;
  performedByName: string;
  details: string;
  createdAt: Timestamp;
  type: 'info' | 'warning' | 'critical' | 'error';
  terminalId?: string;
}

export interface Broadcast {
  id: string;
  title: string;
  content: string;
  target: 'all' | 'staff' | 'students';
  senderName: string;
  createdAt: Timestamp;
}

export interface Notification {
  id: string;
  userId: string;
  userName: string;
  type: 'new_user' | 'task_assigned' | 'document_uploaded' | 'system_alert';
  content: string;
  status: 'unread' | 'read';
  createdAt: Timestamp;
  link?: string;
}

export interface AppConfig {
  exchangeRates: { USD: number; GBP: number; CAD: number; EUR: number };
  enforce2FA?: boolean;
  operationalLogging?: boolean;
  autoLeadAssignment?: boolean;
  branches: string[];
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
