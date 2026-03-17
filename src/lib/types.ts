export type StudentStatus = 'Lead' | 'Contacted' | 'Applied' | 'Reviewing' | 'Accepted' | 'Enrolled';

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  program: string;
  intake: string;
  country: string;
  status: StudentStatus;
  tags: string[];
  updatedAt: number;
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

export interface Activity {
  id: string;
  studentId: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  timestamp: number;
  updatedAt: number;
}

export interface Document {
  id: string;
  studentId: string;
  name: string;
  category: 'ID' | 'Certificate' | 'Application' | 'Other';
  fileUrl: string;
  uploadedAt: number;
}

export interface User {
  id: string;
  name: string;
  role: 'Admin' | 'Staff';
  email: string;
}
