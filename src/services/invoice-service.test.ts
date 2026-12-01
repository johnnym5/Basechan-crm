import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Invoice, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getById: vi.fn(), save: vi.fn(), delete: vi.fn() }));
const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, path: string) => path),
  where: vi.fn((field: string, _operator: string, value: string) => ({ field, value })),
  query: vi.fn((...constraints: unknown[]) => constraints),
  getDocs: vi.fn(),
}));
vi.mock('@/lib/db', () => ({ dbOps: db }));
vi.mock('@/lib/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => firestore);

import { applyPaymentToInvoice, createInvoice, deleteInvoice, listInvoices, recordInvoicePayment, updateInvoice } from './invoice-service';

const student = { id: 'student-a', agencyId: 'agency-a', schoolId: 'school-a', userId: 'student-user', parentId: 'parent-user' } as Student;
const invoice: Invoice = {
  id: 'invoice-a', agencyId: 'agency-a', schoolId: 'school-a', studentId: student.id, amount: 100, currency: 'GBP',
  type: 'Tuition', status: 'Unpaid', dueDate: 10, paidAmount: 0, createdAt: 1, updatedAt: 1,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe('invoice service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.getAll.mockImplementation(async (store: string) => store === 'invoices' ? [invoice, { ...invoice, id: 'foreign', agencyId: 'agency-b' }] : [student]);
    db.getById.mockImplementation(async (store: string, id: string) => store === 'students' && id === student.id ? student : store === 'invoices' && id === invoice.id ? invoice : undefined);
    db.save.mockResolvedValue(undefined);
    db.delete.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
    vi.stubGlobal('navigator', { onLine: true });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('keeps finance lists in agency and student lists linked to their own student record', async () => {
    expect(await listInvoices(identity('finance', 'finance'))).toEqual([invoice]);
    expect(await listInvoices(identity('student', 'other-user'), student.id)).toEqual([]);
    expect(await listInvoices(identity('student', 'student-user'), student.id)).toEqual([invoice]);
    expect(await listInvoices(null)).toEqual([]);
  });

  it('queries and caches only the linked student invoices in the active agency', async () => {
    const remoteInvoice = { ...invoice, id: 'remote-invoice', createdAt: 5, updatedAt: 8 };
    firestore.getDocs.mockResolvedValue({ docs: [
      { id: remoteInvoice.id, data: () => remoteInvoice },
      { id: 'wrong-student', data: () => ({ ...remoteInvoice, studentId: 'student-b' }) },
      { id: 'wrong-agency', data: () => ({ ...remoteInvoice, agencyId: 'agency-b' }) },
    ] });

    const result = await listInvoices(identity('student', 'student-user'), student.id);

    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', student.id);
    expect(result.map(({ id }) => id)).toEqual(['remote-invoice', 'invoice-a']);
    expect(db.save).toHaveBeenCalledTimes(1);
    expect(db.save).toHaveBeenCalledWith('invoices', remoteInvoice, true);
  });

  it('returns a parent only invoices for the selected student linked to that parent', async () => {
    const siblingStudent = { ...student, id: 'student-b', userId: 'sibling-user' };
    const siblingInvoice = { ...invoice, id: 'invoice-b', studentId: siblingStudent.id };
    db.getAll.mockImplementation(async (store: string) => store === 'invoices' ? [invoice, siblingInvoice] : [student, siblingStudent]);

    await expect(listInvoices(identity('parent', 'parent-user'), student.id)).resolves.toEqual([invoice]);
    await expect(listInvoices(identity('parent', 'other-parent'), student.id)).resolves.toEqual([]);
  });

  it('stamps invoice create data from trusted identity and linked student', async () => {
    const created = await createInvoice(identity('finance', 'finance'), {
      studentId: student.id, amount: 250, currency: 'GBP', type: 'Service Fee', dueDate: 20,
    });
    expect(created).toMatchObject({ agencyId: 'agency-a', schoolId: 'school-a', status: 'Unpaid', paidAmount: 0 });
    expect(db.save).toHaveBeenCalledWith('invoices', expect.objectContaining({ agencyId: 'agency-a', studentId: student.id }));
    await expect(createInvoice(identity('finance', 'finance', 'agency-b'), {
      studentId: student.id, amount: 50, currency: 'GBP', type: 'Other', dueDate: 20,
    })).rejects.toThrow('unavailable');
  });

  it('protects immutable fields and restricts delete to admins', async () => {
    await expect(updateInvoice(identity('finance', 'finance'), invoice.id, { agencyId: 'agency-b' } as never)).rejects.toThrow('cannot be changed');
    await expect(updateInvoice(identity('finance', 'finance'), invoice.id, { paidAmount: 50 } as never)).rejects.toThrow(/payment recording/i);
    await expect(updateInvoice(identity('finance', 'finance'), invoice.id, { status: 'Paid' } as never)).rejects.toThrow(/payment recording/i);
    await expect(updateInvoice(identity('finance', 'finance'), invoice.id, { amount: -50 })).rejects.toThrow(/greater than zero/i);
    await expect(recordInvoicePayment(identity('finance', 'finance'), invoice.id, 50, 'REF-1')).resolves.toMatchObject({
      paidAmount: 50,
      status: 'Partial',
      paymentHistory: [{ amount: 50, recordedBy: 'finance', reference: 'REF-1', recordedAt: expect.any(Number) }],
    });
    await expect(deleteInvoice(identity('finance', 'finance'), invoice.id)).rejects.toThrow('unavailable');
    await deleteInvoice(identity('admin', 'admin'), invoice.id);
    expect(db.delete).toHaveBeenCalledWith('invoices', invoice.id);
  });

  it('records valid partial/full amounts without allowing overpayment', () => {
    expect(applyPaymentToInvoice(invoice, 30, 'finance-a')).toMatchObject({
      paidAmount: 30, status: 'Partial', paymentHistory: [{ amount: 30, recordedBy: 'finance-a' }],
    });
    expect(applyPaymentToInvoice({ ...invoice, paidAmount: 75 }, 25, 'finance-a')).toMatchObject({
      paidAmount: 100, status: 'Paid', paymentHistory: [{ amount: 25, recordedBy: 'finance-a' }],
    });
    expect(() => applyPaymentToInvoice(invoice, 0, 'finance-a')).toThrow('greater than zero');
    expect(() => applyPaymentToInvoice(invoice, 101, 'finance-a')).toThrow('exceeds the outstanding');
    expect(() => applyPaymentToInvoice(invoice, 10, '')).toThrow('staff identity');
  });
});
