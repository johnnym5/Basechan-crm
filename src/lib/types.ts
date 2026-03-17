export type StudentStatus = 'Lead' | 'Contacted' | 'Applied' | 'Accepted' | 'Enrolled' | 'Graduated';

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  program: string;
  status: StudentStatus;
  updatedAt: number;
}

export interface Task {
  id: string;
  studentId: string;
  title: string;
  dueDate: number;
  assignedTo: string;
  status: 'Pending' | 'Completed';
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

export interface User {
  id: string;
  name: string;
  role: 'Admin' | 'Staff';
  email: string;
}

export interface OrganizationSettings {
  name: string;
  pipelineStages: StudentStatus[];
}
