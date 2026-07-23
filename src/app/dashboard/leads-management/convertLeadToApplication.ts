import { leadService, LeadWithAgent } from './leadService';
import { applicationService, ApplicationWithMeta } from '../admissions-management/applicationService';
import { dbOps } from '@/lib/db';

export interface ConvertLeadResult {
  updatedLead: LeadWithAgent;
  createdApplication: ApplicationWithMeta;
}

/**
 * convertLeadToApplication(leadId: string)
 * Automation function to convert a Lead to a Student Application.
 * Updates Lead status to 'Converted' and auto-seeds a new Application record.
 */
export async function convertLeadToApplication(leadId: string): Promise<ConvertLeadResult> {
  console.log(`[LeadConversion] Beginning automated conversion for leadId: ${leadId}`);

  // 1. Fetch Target Lead Record
  const lead = await dbOps.getById<LeadWithAgent>('leads', leadId);
  if (!lead) {
    throw new Error(`Lead with ID "${leadId}" was not found.`);
  }

  // Derive Student Name
  const derivedFirstName = lead.firstName || (lead.name ? lead.name.split(' ')[0] : 'Student');
  const derivedLastName = lead.lastName || (lead.name ? lead.name.split(' ').slice(1).join(' ') : '');
  const studentName = lead.name || `${derivedFirstName} ${derivedLastName}`.trim();

  const currentYear = new Date().getFullYear();
  const currentMonthName = new Date().toLocaleString('default', { month: 'long' });

  // 2. Auto-Seed Mapping
  const newApplicationPayload: Partial<ApplicationWithMeta> = {
    studentId: lead.id,
    studentName: studentName,
    studentEmail: lead.email || '',
    studentPhone: lead.phone || (lead as any).mobile || '',
    destinationCountry: lead.destinationCountry || lead.country || 'Unspecified',
    university: (lead as any).targetInstitution || lead.areaOfInterest || 'Pending Selection',
    program: lead.areaOfInterest || 'General Application',
    campus: 'Main Campus',
    studyLevel: lead.highestEducation || "Bachelor's Degree",
    intake: `${currentMonthName} ${currentYear}`,
    assignedAgentId: lead.assignedAgentId,
    status: 'Submitted',
  };

  // 3. Persist New Application Record
  const createdApplication = await applicationService.createApplication(newApplicationPayload);

  // 4. Update Lead Record Status & Metadata
  const updatedLead = await leadService.updateLead(leadId, {
    status: 'Converted',
    isConverted: true,
    convertedApplicationId: createdApplication.id,
  } as any);

  // 5. Audit Log Entry
  const auditLog = {
    id: crypto.randomUUID(),
    action: 'LEAD_CONVERTED',
    leadId: lead.id,
    applicationId: createdApplication.id,
    message: `Lead ${studentName} converted and Application #${createdApplication.id.slice(0, 8)} automatically created.`,
    timestamp: Date.now(),
  };
  await dbOps.save('system_logs', auditLog);

  console.log(`[LeadConversion] Successfully converted lead ${leadId} to Application #${createdApplication.id}`);

  return {
    updatedLead,
    createdApplication,
  };
}
