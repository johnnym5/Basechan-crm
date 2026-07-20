import { Lead, LeadStatus } from '@/types/lead';
import { Student } from '@/types/student';
import { Activity } from '@/types/activity';
import {-private-data-} from '@/lib/data';

// Simulate a database
let mockLeads: Lead[] = -private-data-;
let mockStudents: Student[] = [];
let mockActivities: Activity[] = [];

// Pre-populate some initial activities for demonstration
if (mockActivities.length === 0) {
  mockLeads.slice(0, 2).forEach(lead => {
    mockActivities.push({
      id: `act_init_${lead.id}`,
      type: 'creation',
      timestamp: lead.createdAt,
      leadId: lead.id,
      leadName: lead.name,
      userName: 'System',
      details: {},
    });
  });
  mockActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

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
 * Fetches recent activities.
 */
export const getRecentActivities = async (limit = 7): Promise<Activity[]> => {
  await-private-data-(50);
  console.log('[ActivityService] Fetched recent activities.');
  return mockActivities.slice(0, limit);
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
  const oldStatus = mockLeads[leadIndex].status;
  const updatedLead = {
    ...mockLeads[leadIndex],
    status,
    updatedAt: new Date().toISOString(),
  };
  mockLeads[leadIndex] = updatedLead;

  // Log activity
  mockActivities.unshift({
    id: `act_${Date.now()}`,
    type: 'status_change',
    timestamp: new Date().toISOString(),
    leadId: updatedLead.id,
    leadName: updatedLead.name,
    userName: 'Current User', // Mocked
    details: { from: oldStatus, to: status },
  });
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
      const oldStatus = lead.status;
      const updatedLead = { ...lead, status, updatedAt: new Date().toISOString() };
      updatedLeads.push(updatedLead);

      // Log activity for each lead
      mockActivities.unshift({
        id: `act_${Date.now()}_${lead.id}`,
        type: 'status_change',
        timestamp: new Date().toISOString(),
        leadId: updatedLead.id,
        leadName: updatedLead.name,
        userName: 'Current User', // Mocked
        details: { from: oldStatus, to: status },
      });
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
): Promise<Lead[]> => {
  await-private-data-(200);
  const leadsToKeep: Lead[] = [];
  const deletedLeads: Lead[] = [];
  for (const lead of mockLeads) {
    if (leadIds.includes(lead.id)) {
      deletedLeads.push(lead);
    } else {
      leadsToKeep.push(lead);
    }
  }
  mockLeads = leadsToKeep;
  console.log(
    `[LeadService] Batch deleted ${deletedLeads.length} leads.`,
  );
  return deletedLeads;
};

/**
 * Restores deleted leads.
 */
export const restoreLeads = async (leadsToRestore: Lead[]): Promise<Lead[]> => {
  await-private-data-(100);
  mockLeads.push(...leadsToRestore);
  console.log(`[LeadService] Restored ${leadsToRestore.length} leads.`);
  return leadsToRestore;
};

/**
 * Creates a new lead.
 */
export const createLead = async (
  leadData: Pick<Lead, 'name' | 'email' | 'phone' | 'country' | 'studyGoal'>,
): Promise<Lead> => {
  await-private-data-(100);
  const newLead: Lead = {
    id: `lead_${Date.now()}`,
    status: 'New',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...leadData,
  };
  mockLeads.unshift(newLead);

  // Log creation activity
  mockActivities.unshift({
    id: `act_${Date.now()}`,
    type: 'creation',
    timestamp: newLead.createdAt,
    leadId: newLead.id,
    leadName: newLead.name,
    userName: 'Current User', // Mocked
    details: {},
  });

  console.log(`[LeadService] Created new lead: ${newLead.id}`);
  return newLead;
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
  const lead = mockLeads.find(l => l.id === leadId);
  if (lead) {
    mockActivities.unshift({
      id: `act_${Date.now()}`,
      type: activity.type.toLowerCase() as 'note' | 'call' | 'meeting',
      timestamp: new Date().toISOString(),
      leadId: lead.id,
      leadName: lead.name,
      userName: 'Current User', // Mocked
      details: { content: activity.content },
    });
    console.log(
      `[LeadService] Logged activity for lead ${leadId}:`,
      activity,
    );
  }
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

/**
 * Calculates and returns summary statistics for the dashboard.
 */
export const getDashboardStats = async (): Promise<{
  totalStudents: number;
  newLeadsThisWeek: number;
  totalLeads: number;
  convertedThisWeek: number;
}> => {
  await-private-data-(100);

  const now = new Date();
  // Get the date for the start of the current week (Sunday)
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  startOfWeek.setHours(0, 0, 0, 0);

  const newLeadsThisWeek = mockLeads.filter(
    lead => new Date(lead.createdAt) >= startOfWeek,
  ).length;

  const convertedThisWeek = mockLeads.filter(
    lead =>
      lead.status === 'Converted' &&
      new Date(lead.updatedAt) >= startOfWeek,
  ).length;

  const totalStudents = mockStudents.length;
  // "Total Leads" here means active leads, not yet converted or lost.
  const totalLeads = mockLeads.filter(
    l => l.status !== 'Converted' && l.status !== 'Lost',
  ).length;

  console.log('[DashboardService] Fetched stats.');
  return { totalStudents, newLeadsThisWeek, totalLeads, convertedThisWeek };
};

/**
 * Generates data for a chart of new leads over the last 30 days.
 */
export const getLeadsLast30DaysChartData = async (): Promise<
  { date: string; newLeads: number; conversions: number }[]
> => {
  await-private-data-(150);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  // Filter leads created in the last 30 days
  const recentLeads = mockLeads.filter(
    lead => new Date(lead.createdAt) >= thirtyDaysAgo,
  );

  // Group leads and conversions by date
  const leadsByDate = recentLeads.reduce((acc, lead) => {
    const date = new Date(lead.createdAt).toISOString().split('T')[0]; // YYYY-MM-DD
    acc[date] = { newLeads: (acc[date]?.newLeads || 0) + 1, conversions: acc[date]?.conversions || 0 };
    return acc;
  }, {} as Record<string, { newLeads: number; conversions: number }>);

  const recentConversions = mockLeads.filter(
    lead => lead.status === 'Converted' && new Date(lead.updatedAt) >= thirtyDaysAgo,
  );
  recentConversions.forEach(lead => {
    const date = new Date(lead.updatedAt).toISOString().split('T')[0];
    leadsByDate[date] = leadsByDate[date] || { newLeads: 0, conversions: 0 };
    leadsByDate[date].conversions++;
  });

  // Create a complete 30-day data array, filling in days with 0 leads
  const chartData = [];
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateString = date.toISOString().split('T')[0];
    const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayData = leadsByDate[dateString] || { newLeads: 0, conversions: 0 };
    chartData.push({ date: formattedDate, ...dayData });
  }

  console.log('[DashboardService] Fetched chart data for last 30 days.');
  return chartData.reverse(); // Reverse to have the oldest date first
};