
import { Timestamp } from "firebase/firestore";

export type UserRole = 'admin' | 'counselor';

export interface StaffProfile {
  id: string;
  uid: string;
  username: string;
  email: string;
  name: string;
  role: UserRole;
  isActive?: boolean;
  createdAt: Timestamp;
}

export type StudentStatus = 'Prospect' | 'Applied' | 'Visa' | 'Travelled';

export interface StudentDocument {
  name: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  updatedAt: Timestamp;
}

export interface InteractionLog {
  id: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  staffName: string;
  createdAt: Timestamp;
}

export interface PaymentMilestone {
  id: string;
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
  counselorId: string;
  counselorName?: string;
  source?: 'Instagram' | 'Referral' | 'Website' | 'Walk-in' | 'Facebook';
  course?: string;
  cgpa?: string;
  documents?: StudentDocument[];
  timeline?: InteractionLog[];
  payments?: PaymentMilestone[];
}

export type POFStatus = 'Pending' | 'Verified';

export interface POFRecord {
  id: string;
  studentId: string;
  requiredAmount: number;
  currentBalance: number;
  status: POFStatus;
  updatedAt: Timestamp;
  currency?: 'GBP' | 'USD' | 'EUR' | 'CAD' | 'NGN';
  conversionRate?: number;
}
