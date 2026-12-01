export interface CounsellingSession {
  id: string;
  agencyId: string;
  studentId: string;
  leadId?: string;
  studentName: string;
  counselorId: string;
  date: string;
  time: string;
  status: "scheduled" | "completed" | "no-show" | "cancelled";
  topic: string;
  counselorName?: string;
  outcomeNotes?: string;
  createdAt: number;
  updatedAt?: number;
}
