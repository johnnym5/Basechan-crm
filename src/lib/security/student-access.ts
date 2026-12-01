import type { Student, UserRole } from '@/lib/types';
import type { TrustedIdentity } from './auth-claims';

const agencyWideReadRoles: UserRole[] = ['admin', 'superadmin', 'counselor', 'operations'];
const staffRoles: UserRole[] = [
  'admin', 'superadmin', 'accountant', 'finance', 'counselor', 'agent', 'sub-agent', 'operations',
];

export function canReadStudent(student: Student, identity: TrustedIdentity): boolean {
  if (student.agencyId !== identity.agencyId) return false;
  if (agencyWideReadRoles.includes(identity.role)) return true;
  if (identity.role === 'agent' || identity.role === 'sub-agent') return student.assignedAgentId === identity.uid;
  if (identity.role === 'student') return student.userId === identity.uid;
  if (identity.role === 'parent') return student.parentId === identity.uid;
  return false;
}

export function canCreateStudent(identity: TrustedIdentity): boolean {
  return agencyWideReadRoles.includes(identity.role) || identity.role === 'agent' || identity.role === 'sub-agent';
}

export function canUpdateStudent(student: Student, identity: TrustedIdentity): boolean {
  return student.agencyId === identity.agencyId
    && staffRoles.includes(identity.role)
    && (agencyWideReadRoles.includes(identity.role) || student.assignedAgentId === identity.uid);
}

const studentEditableProfileFields = new Set([
  'phone', 'alternateEmail', 'alternateMobile', 'dob', 'gender', 'address', 'city', 'state',
  'country', 'highestEducation', 'areaOfInterest', 'destinationCountry',
  'shortlistedProgramIds',
]);

export function canUpdateStudentProfile(student: Student, identity: TrustedIdentity, updates: Partial<Student>): boolean {
  const fields = Object.keys(updates);
  return identity.role === 'student'
    && student.agencyId === identity.agencyId
    && student.userId === identity.uid
    && fields.length > 0
    && fields.every((field) => studentEditableProfileFields.has(field));
}

export function canDeleteStudent(student: Student, identity: TrustedIdentity): boolean {
  return student.agencyId === identity.agencyId && (identity.role === 'admin' || identity.role === 'superadmin');
}
