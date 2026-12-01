import type { Student, UserRole } from '@/lib/types';
import type { CounsellingSession } from '@/lib/counselling/types';
import type { TrustedIdentity } from './auth-claims';

const broadReadRoles: UserRole[] = ['admin', 'superadmin', 'counselor', 'operations'];
const staffCreateRoles: UserRole[] = ['admin', 'superadmin', 'accountant', 'finance', 'counselor', 'agent', 'sub-agent', 'operations'];
const staffUpdateRoles: UserRole[] = ['admin', 'superadmin', 'counselor', 'operations', 'agent', 'sub-agent'];
const deleteRoles: UserRole[] = ['admin', 'superadmin', 'operations'];

export function canReadCounsellingStudent(student: Student, identity: TrustedIdentity): boolean {
  if (student.agencyId !== identity.agencyId) return false;
  if (broadReadRoles.includes(identity.role)) return true;
  if (identity.role === 'agent' || identity.role === 'sub-agent') return student.assignedAgentId === identity.uid;
  if (identity.role === 'student') return student.userId === identity.uid;
  if (identity.role === 'parent') return student.parentId === identity.uid;
  return false;
}

export function canReadCounsellingSession(session: CounsellingSession, student: Student | undefined, identity: TrustedIdentity): boolean {
  return session.agencyId === identity.agencyId && !!student && canReadCounsellingStudent(student, identity);
}

export function canCreateCounsellingSession(student: Student, identity: TrustedIdentity): boolean {
  if (student.agencyId !== identity.agencyId) return false;
  return staffCreateRoles.includes(identity.role)
    && (identity.role !== 'agent' && identity.role !== 'sub-agent' || student.assignedAgentId === identity.uid);
}

export function canUpdateCounsellingSession(session: CounsellingSession, student: Student | undefined, identity: TrustedIdentity): boolean {
  return !!student
    && staffUpdateRoles.includes(identity.role)
    && canReadCounsellingSession(session, student, identity);
}

export function canDeleteCounsellingSession(session: CounsellingSession, identity: TrustedIdentity): boolean {
  return session.agencyId === identity.agencyId && deleteRoles.includes(identity.role);
}
