import { describe, expect, it } from 'vitest';
import type { Invoice, Student } from '@/lib/types';
import type { TrustedIdentity } from './auth-claims';
import { canCreateInvoice, canDeleteInvoice, canReadInvoice, canUpdateInvoice } from './invoice-access';

const student = { id: 'student-a', agencyId: 'agency-a', userId: 'student-user', parentId: 'parent-user' } as Student;
const invoice: Invoice = {
  id: 'invoice-a', agencyId: 'agency-a', schoolId: 'school-a', studentId: student.id, amount: 100, currency: 'GBP',
  type: 'Tuition', status: 'Unpaid', dueDate: 1, paidAmount: 0, createdAt: 1, updatedAt: 1,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe('invoice access policy', () => {
  it('restricts reads to same-agency finance staff and linked student or parent', () => {
    expect(canReadInvoice(invoice, student, identity('finance', 'finance'))).toBe(true);
    expect(canReadInvoice(invoice, student, identity('student', 'student-user'))).toBe(true);
    expect(canReadInvoice(invoice, student, identity('student', 'other-student'))).toBe(false);
    expect(canReadInvoice(invoice, student, identity('parent', 'parent-user'))).toBe(true);
    expect(canReadInvoice(invoice, student, identity('counselor', 'counselor'))).toBe(false);
    expect(canReadInvoice(invoice, student, identity('admin', 'admin', 'agency-b'))).toBe(false);
  });

  it('limits mutations to finance and admin roles', () => {
    expect(canCreateInvoice(identity('accountant', 'accountant'))).toBe(true);
    expect(canCreateInvoice(identity('counselor', 'counselor'))).toBe(false);
    expect(canUpdateInvoice(invoice, identity('finance', 'finance'))).toBe(true);
    expect(canDeleteInvoice(invoice, identity('admin', 'admin'))).toBe(true);
    expect(canDeleteInvoice(invoice, identity('finance', 'finance'))).toBe(false);
  });
});
