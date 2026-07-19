export type Student = {
  id: string;
  userId: string; // Corresponds to auth user
  name: string; // Denormalized from User/Lead
  email: string; // Denormalized from User/Lead
  leadId: string; // Link back to the original lead
  assignedAgentId?: string | null;
  assignedCounselorId?: string | null;
  nationality: string;
  academicLevel: string;
  preferredDestination: string;
  preferredIntake: string;
  // These fields from backend.json are optional for conversion
  passportStatus?: string;
  visaStatus?: string;
  testScores?: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
};