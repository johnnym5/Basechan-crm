import { leadService, type LeadWithAgent } from './leadService';
import { dbOps } from '@/lib/db';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';
import type { Student } from '@/lib/types';

export interface ConvertLeadResult {
  updatedLead: LeadWithAgent;
  student: Student;
}

/**
 * Converts an agency-owned lead into its student record without inventing an
 * institution application. The matching ID keeps the original lead history linked.
 */
export async function convertLeadToStudent(leadId: string): Promise<ConvertLeadResult> {
  if (!leadId) throw new Error('leadId is required.');
  const lead = await leadService.getLeadById(leadId);
  const identity = await getCurrentTrustedIdentity();
  if (!identity || !lead.agencyId || lead.agencyId !== identity.agencyId) {
    throw new Error('Lead conversion requires a lead owned by the active agency.');
  }

  const existingStudent = await dbOps.getById<Student>('students', lead.id);
  if (existingStudent && existingStudent.agencyId !== identity.agencyId) {
    throw new Error('A student record with this ID belongs to another agency.');
  }
  const now = Date.now();
  const studentName = lead.name || [lead.firstName, lead.lastName].filter(Boolean).join(' ').trim() || 'Student';
  let student: Student;
  if (existingStudent) {
    student = existingStudent;
  } else {
    student = {
      id: lead.id,
      agencyId: identity.agencyId,
      userId: typeof lead.userId === 'string' ? lead.userId : '',
      schoolId: typeof lead.schoolId === 'string' ? lead.schoolId : '',
      name: studentName,
      email: lead.email || '',
      phone: lead.phone || lead.mobile || '',
      status: 'Converted',
      stage: 'Converted',
      tags: Array.isArray(lead.tags) ? lead.tags : [],
      assignedAgentId: lead.assignedAgentId,
      assignedStaffId: lead.assignedStaff?.id,
      counselorName: lead.counselorName,
      branch: lead.branch,
      country: lead.country,
      state: lead.state,
      city: lead.city,
      gender: lead.gender,
      dob: typeof lead.birthday === 'number' ? lead.birthday : undefined,
      address: lead.address,
      alternateEmail: lead.alternateEmail,
      alternateMobile: lead.alternateMobile,
      highestEducation: lead.highestEducation,
      areaOfInterest: lead.areaOfInterest,
      preferredIntakeYear: lead.preferredIntakeYear,
      testScore: lead.testScore || lead.testscore,
      studyLevel: lead.studyLevel,
      workExperience: lead.workExperience,
      fundingSource: lead.fundingSource,
      destinationCountry: lead.destinationCountry,
      utmSource: lead.utmSource,
      businessModel: lead.businessType === 'B2B' || lead.businessModel === 'B2B' ? 'B2B' : 'B2C',
      createdAt: lead.createdAt || now,
      updatedAt: now,
    };
    await dbOps.save('students', student);
  }

  // A retry after a partial local write is safe: the student ID remains stable.
  const updatedLead = await leadService.updateLead(leadId, {
    status: 'Converted',
    isConverted: true,
    convertedStudentId: lead.id,
  });

  const auditLog = {
    id: crypto.randomUUID(),
    agencyId: identity.agencyId,
    performedByUid: identity.uid,
    action: 'LEAD_CONVERTED',
    leadId: lead.id,
    studentId: student.id,
    message: `Lead ${studentName} converted to a student record.`,
    timestamp: Date.now(),
  };
  await dbOps.save('system_logs', auditLog);

  return { updatedLead, student };
}
