import { dbOps } from '@/lib/db';
import type { Activity, Invoice, InvoicePaymentRecord, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import { canCreateInvoice, canDeleteInvoice, canReadInvoice, canUpdateInvoice } from '@/lib/security/invoice-access';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const financeRoles = new Set(['admin', 'superadmin', 'finance', 'accountant']);

function toMillis(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value && typeof value === 'object' && 'toMillis' in value && typeof value.toMillis === 'function') return value.toMillis();
  return 0;
}

export type InvoiceCreationInput = Omit<Invoice, 'id' | 'agencyId' | 'schoolId' | 'status' | 'createdAt' | 'updatedAt' | 'paidAmount'> & {
  schoolId?: string;
};
export type InvoiceUpdateInput = Partial<Pick<Invoice, 'amount' | 'currency' | 'type' | 'dueDate' | 'description'>>;

export function applyPaymentToInvoice(invoice: Invoice, amount: number, recordedBy: string, reference?: string): Invoice {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Payment amount must be greater than zero.');
  if (!Number.isFinite(invoice.amount) || invoice.amount <= 0) throw new Error('Invoice total is invalid.');
  if (!recordedBy.trim()) throw new Error('A staff identity is required to record a payment.');
  const currentPaid = Number.isFinite(invoice.paidAmount) ? Math.max(0, invoice.paidAmount) : 0;
  const outstanding = Math.max(0, invoice.amount - currentPaid);
  if (outstanding <= 0 || amount > outstanding) throw new Error('Payment amount exceeds the outstanding invoice balance.');
  if (reference !== undefined && reference.trim().length > 120) throw new Error('Payment reference must be 120 characters or fewer.');
  const paidAmount = currentPaid + amount;
  const payment: InvoicePaymentRecord = {
    id: crypto.randomUUID(),
    amount,
    recordedAt: Date.now(),
    recordedBy,
    ...(reference?.trim() ? { reference: reference.trim() } : {}),
  };
  return {
    ...invoice,
    paidAmount,
    status: paidAmount >= invoice.amount ? 'Paid' : 'Partial',
    ...(reference?.trim() ? { paymentReference: reference.trim() } : {}),
    paymentHistory: [...(invoice.paymentHistory || []), payment],
    updatedAt: Date.now(),
  };
}

export async function listInvoices(identity: TrustedIdentity | null, studentId?: string): Promise<Invoice[]> {
  if (!identity) return [];
  const [invoices, students] = await Promise.all([
    dbOps.getAll<Invoice>('invoices'),
    dbOps.getAll<Student>('students'),
  ]);
  const studentById = new Map(students.map((student) => [student.id, student]));
  if (studentId) {
    const student = studentById.get(studentId);
    if (!student || student.agencyId !== identity.agencyId) return [];
    if (identity.role === 'student' && student.userId !== identity.uid) return [];
    if (identity.role === 'parent' && student.parentId !== identity.uid) return [];
  }
  let scoped = invoices.filter((invoice) => {
    if (studentId && invoice.studentId !== studentId) return false;
    return canReadInvoice(invoice, studentById.get(invoice.studentId), identity);
  });

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    const linkedStudentIds = students.filter((student) => student.agencyId === identity.agencyId && (
      identity.role === 'student' ? student.userId === identity.uid
        : identity.role === 'parent' && student.parentId === identity.uid
    )).map((student) => student.id);
    const targetIds = studentId
      ? linkedStudentIds.includes(studentId) || financeRoles.has(identity.role) ? [studentId] : []
      : financeRoles.has(identity.role) ? [] : linkedStudentIds;
    try {
      const constraints = [where('agencyId', '==', identity.agencyId)];
      const remoteRows = financeRoles.has(identity.role) && !studentId
        ? (await getDocs(query(collection(db, 'invoices'), ...constraints))).docs
        : targetIds.length ? (await Promise.all(targetIds.map((id) => getDocs(query(
            collection(db, 'invoices'),
            ...constraints,
            where('studentId', '==', id),
          ))))).flatMap((snapshot) => snapshot.docs) : [];
      const remote = remoteRows.map((document) => {
        const data = document.data();
        return {
          ...data,
          id: document.id,
          amount: typeof data.amount === 'number' && Number.isFinite(data.amount) ? data.amount : 0,
          paidAmount: typeof data.paidAmount === 'number' && Number.isFinite(data.paidAmount) ? data.paidAmount : 0,
          status: data.status === 'Paid' || data.status === 'Partial' ? data.status : 'Unpaid',
          createdAt: toMillis(data.createdAt),
          updatedAt: toMillis(data.updatedAt),
          dueDate: toMillis(data.dueDate),
        } as Invoice;
      }).filter((invoice) => canReadInvoice(invoice, studentById.get(invoice.studentId), identity)
        && (!studentId || invoice.studentId === studentId));

      const merged = new Map(scoped.map((invoice) => [invoice.id, invoice]));
      for (const invoice of remote) {
        const current = merged.get(invoice.id);
        if (!current || invoice.updatedAt >= current.updatedAt) {
          await dbOps.save('invoices', invoice, true);
          merged.set(invoice.id, invoice);
        }
      }
      scoped = Array.from(merged.values());
    } catch (error) {
      console.info('Using locally available invoices:', error);
    }
  }
  return scoped.sort((a, b) => b.createdAt - a.createdAt);
}

export async function createInvoice(identity: TrustedIdentity | null, input: InvoiceCreationInput): Promise<Invoice> {
  if (!identity || !canCreateInvoice(identity)) throw new Error('Invoice creation is unavailable for the active account.');
  if (!Number.isFinite(input.amount) || input.amount <= 0) throw new Error('Invoice amount must be greater than zero.');
  const student = await dbOps.getById<Student>('students', input.studentId);
  if (!student || student.agencyId !== identity.agencyId) throw new Error('The linked student is unavailable to the active account.');
  const now = Date.now();
  const invoice: Invoice = {
    ...input,
    id: crypto.randomUUID(),
    agencyId: identity.agencyId,
    schoolId: input.schoolId || student.schoolId || '',
    status: 'Unpaid',
    paidAmount: 0,
    createdAt: now,
    updatedAt: now,
  };
  await dbOps.save('invoices', invoice);

  if (identity.role === 'admin' || identity.role === 'superadmin') {
    const activity: Activity = {
      id: crypto.randomUUID(),
      agencyId: identity.agencyId,
      studentId: invoice.studentId,
      type: 'status_change',
      title: 'Financial Voucher Generated',
      description: `New invoice for ${invoice.type} initialized. Amount: ${invoice.currency} ${invoice.amount.toLocaleString()}.`,
      createdBy: identity.uid,
      createdAt: now,
    };
    try {
      await dbOps.save('activities', activity);
    } catch (error) {
      console.warn('Invoice saved, but its activity entry could not be written:', error);
    }
  }
  return invoice;
}

export async function updateInvoice(identity: TrustedIdentity | null, id: string, updates: InvoiceUpdateInput): Promise<Invoice> {
  if (!identity) throw new Error('Invoice updates require an active agency account.');
  const invoice = await dbOps.getById<Invoice>('invoices', id);
  if (!invoice || !canUpdateInvoice(invoice, identity)) throw new Error('Invoice is unavailable to the active account.');
  const suppliedKeys = Object.keys(updates as object);
  if (suppliedKeys.some((key) => ['agencyId', 'studentId', 'id', 'schoolId', 'createdAt'].includes(key))) {
    throw new Error('Invoice identity and agency links cannot be changed.');
  }
  if (suppliedKeys.some((key) => ['paidAmount', 'status', 'paymentReference'].includes(key))) {
    throw new Error('Use payment recording to change invoice payment totals or status.');
  }
  const editableKeys = new Set(['amount', 'currency', 'type', 'dueDate', 'description']);
  if (suppliedKeys.some((key) => !editableKeys.has(key))) throw new Error('Unsupported invoice fields cannot be changed.');
  if (updates.amount !== undefined && (!Number.isFinite(updates.amount) || updates.amount <= 0 || updates.amount < invoice.paidAmount)) {
    throw new Error('Invoice amount must be greater than zero and not below the amount already paid.');
  }
  if (updates.currency !== undefined && (!updates.currency.trim() || updates.currency.trim().length > 8)) {
    throw new Error('Enter a valid invoice currency.');
  }
  if (updates.dueDate !== undefined && (!Number.isFinite(updates.dueDate) || updates.dueDate <= 0)) {
    throw new Error('Enter a valid invoice due date.');
  }
  if (updates.description !== undefined && updates.description.length > 1000) {
    throw new Error('Invoice description must be 1,000 characters or fewer.');
  }
  const invoiceTypes: Invoice['type'][] = ['Tuition', 'Service Fee', 'Exam', 'Other', 'Application Service Charge', 'Proof of Funds (POF)', 'Statement of Purpose (SOP)', 'Visa Application Charge', 'Accommodation', 'Airport Pickup', 'Pre-generated Files for Import', 'Lead Generation'];
  if (updates.type !== undefined && !invoiceTypes.includes(updates.type)) throw new Error('Select a valid invoice type.');
  const updated: Invoice = { ...invoice, ...updates, id: invoice.id, agencyId: invoice.agencyId, studentId: invoice.studentId, updatedAt: Date.now() };
  await dbOps.save('invoices', updated);
  return updated;
}

export async function recordInvoicePayment(
  identity: TrustedIdentity | null,
  id: string,
  amount: number,
  reference?: string,
): Promise<Invoice> {
  if (!identity) throw new Error('Recording a payment requires an active finance account.');
  const invoice = await dbOps.getById<Invoice>('invoices', id);
  if (!invoice || !canUpdateInvoice(invoice, identity)) throw new Error('Invoice is unavailable to the active account.');
  const updated = applyPaymentToInvoice(invoice, amount, identity.uid, reference);
  await dbOps.save('invoices', updated);
  return updated;
}

export async function deleteInvoice(identity: TrustedIdentity | null, id: string): Promise<void> {
  if (!identity) throw new Error('Invoice deletion requires an active agency account.');
  const invoice = await dbOps.getById<Invoice>('invoices', id);
  if (!invoice || !canDeleteInvoice(invoice, identity)) throw new Error('Invoice deletion is unavailable for the active account.');
  await dbOps.delete('invoices', id);
}
