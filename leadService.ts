import { Lead, LeadStatus } from '@/types/lead';
import { Student } from '@/types/student';
import {-private-data-} from '@/lib/data';

// Simulate a database
let mockLeads: Lead[] = -private-data-;
let mockStudents: Student[] = [];

const-private-data- = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Fetches all leads.
 */
export const getLeads = async (): Promise<Lead[]> => {
  await-private-data-(50);
  console.log('[LeadService] Fetched all leads.');
  return JSON.parse(JSON.stringify(mockLeads));
};

/**
 * Fetches all students.
 */
export const getStudents = async (): Promise<Student[]> => {
  await-private-data-(50);
  console.log('[StudentService] Fetched all students.');
  return JSON.parse(JSON.stringify(mockStudents));
};

/**
 * Updates the status for a single lead.
 */
export const updateLeadStatus = async (
  leadId: string,
  status: LeadStatus,
): Promise<Lead> => {
  await-private-data-(50);
  const leadIndex = mockLeads.findIndex(l => l.id === leadId);
  if (leadIndex === -1) {
    throw new Error('Lead not found');
  }
  const updatedLead = {
    ...mockLeads[leadIndex],
    status,
    updatedAt: new Date().toISOString(),
  };
  mockLeads[leadIndex] = updatedLead;
  console.log(`[LeadService] Updated lead ${leadId} to status: ${status}`);
  return updatedLead;
};

/**
 * Updates the status for multiple leads in a batch.
 */
export const batchUpdateLeadStatus = async (
  leadIds: string[],
  status: LeadStatus,
): Promise<Lead[]> => {
  await-private-data-(150);
  const updatedLeads: Lead[] = [];
  mockLeads = mockLeads.map(lead => {
    if (leadIds.includes(lead.id)) {
      const updatedLead = { ...lead, status };
      updatedLeads.push(updatedLead);
      return updatedLead;
    }
    return lead;
  });
  console.log(
    `[LeadService] Batch updated ${leadIds.length} leads to status: ${status}`,
  );
  return updatedLeads;
};

/**
 * Deletes multiple leads in a batch.
 */
export const batchDeleteLeads = async (
  leadIds: string[],
): Promise<string[]> => {
  await-private-data-(200);
  const initialCount = mockLeads.length;
  mockLeads = mockLeads.filter(lead => !leadIds.includes(lead.id));
  console.log(
    `[LeadService] Batch deleted ${initialCount - mockLeads.length} leads.`,
  );
  return leadIds;
};

/**
 * Assigns multiple leads to a specific agent in a batch.
 */
export const batchAssignLeads = async (
  leadIds: string[],
  agentId: string,
): Promise<Lead[]> => {
  await-private-data-(150);
  const updatedLeads: Lead[] = [];
  mockLeads = mockLeads.map(lead => {
    if (leadIds.includes(lead.id)) {
      // In a real app, this would update an `assignedAgentId` field.
      // For this mock, we'll just log it.
      const updatedLead = { ...lead };
      updatedLeads.push(updatedLead);
      return updatedLead;
    }
    return lead;
  });
  console.log(
    `[LeadService] Batch assigned ${leadIds.length} leads to agent: ${agentId}`,
  );
  return updatedLeads;
};

/**
 * Logs an activity for a lead.
 */
export const logLeadActivity = async (
  leadId: string,
  activity: { type: 'Note' | 'Call' | 'Meeting'; content: string },
): Promise<void> => {
  await-private-data-(50);
  console.log(
    `[LeadService] Logged activity for lead ${leadId}:`,
    activity,
  );
};

/**
 * Converts a lead to a new student, updates the lead's status, and creates a student record.
 */
export const convertLeadToStudent = async (
  leadId: string,
  studentData: Pick<
    Student,
    | 'nationality'
    | 'academicLevel'
    | 'preferredDestination'
    | 'preferredIntake'
  >,
): Promise<{ updatedLead: Lead; newStudent: Student }> => {
  await-private-data-(200);
  const leadIndex = mockLeads.findIndex(l => l.id === leadId);
  if (leadIndex === -1) {
    throw new Error('Lead not found');
  }

  const lead = mockLeads[leadIndex];
  const newStudentId = `stu_${Date.now()}`;

  const newStudent: Student = {
    id: newStudentId,
    userId: `user_${Date.now()}`, // Mock a new user ID
    name: lead.name,
    email: lead.email,
    leadId: leadId,
    ...studentData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockStudents.push(newStudent);

  const updatedLead: Lead = {
    ...lead,
    status: 'Converted',
    convertedStudentId: newStudentId,
    updatedAt: new Date().toISOString(),
  };
  mockLeads[leadIndex] = updatedLead;

  console.log(`[LeadService] Converted lead ${leadId} to student ${newStudentId}`);
  return { updatedLead, newStudent };
};