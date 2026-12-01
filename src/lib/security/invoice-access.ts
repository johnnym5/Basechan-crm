import type { Invoice, Student, UserRole } from '@/lib/types';
import type { TrustedIdentity } from './auth-claims';

const financeRoles: UserRole[] = ['admin', 'superadmin', 'finance', 'accountant'];
const adminRoles: UserRole[] = ['admin', 'superadmin'];

export function canReadInvoice(invoice: Invoice, student: Student | undefined, identity: TrustedIdentity): boolean {
  if (invoice.agencyId !== identity.agencyId) return false;
  if (financeRoles.includes(identity.role)) return true;
  if (!student || student.agencyId !== identity.agencyId || student.id !== invoice.studentId) return false;
  if (identity.role === 'student') return student.userId === identity.uid;
  if (identity.role === 'parent') return student.parentId === identity.uid;
  return false;
}

export function canCreateInvoice(identity: TrustedIdentity): boolean {
  return financeRoles.includes(identity.role);
}

export function canUpdateInvoice(invoice: Invoice, identity: TrustedIdentity): boolean {
  return invoice.agencyId === identity.agencyId && financeRoles.includes(identity.role);
}

export function canDeleteInvoice(invoice: Invoice, identity: TrustedIdentity): boolean {
  return invoice.agencyId === identity.agencyId && adminRoles.includes(identity.role);
}
