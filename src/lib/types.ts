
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

export interface Student {
  id: string;
  name: string;
  email: string;
  status: StudentStatus;
  lastContacted: Timestamp;
  country: string;
  counselorId: string;
  counselorName?: string;
}

export type POFStatus = 'Pending' | 'Verified';

export interface POFRecord {
  id: string;
  studentId: string;
  requiredAmount: number;
  currentBalance: number;
  status: POFStatus;
  updatedAt: Timestamp;
}

export interface DashboardMetrics {
  totalStudents: number;
  pendingVisas: number;
  successfulTravels: number;
  totalPOFManaged: number;
}
