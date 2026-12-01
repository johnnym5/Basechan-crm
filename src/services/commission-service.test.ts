import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CommissionRecord, CommissionRule, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getById: vi.fn(), save: vi.fn(), delete: vi.fn() }));
const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, path: string) => path),
  where: vi.fn((field: string, operator: string, value: string) => ({ field, operator, value })),
  query: vi.fn((...constraints: unknown[]) => constraints),
  getDocs: vi.fn(),
  Timestamp: class MockTimestamp {
    constructor(private readonly milliseconds: number) {}
    toMillis() { return this.milliseconds; }
  },
}));

vi.mock('@/lib/db', () => ({ dbOps: db }));
vi.mock('@/lib/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => firestore);

import {
  createCommissionRecord,
  createCommissionRule,
  deleteCommissionRecord,
  listCommissions,
  updateCommissionRecord,
} from './commission-service';

const student: Student = {
  id: 'student-a', agencyId: 'agency-a', assignedAgentId: 'agent-a', userId: '', schoolId: '',
  name: 'Student A', email: 'student@example.test', phone: '', status: 'Lead', stage: 'Lead', tags: [],
  businessModel: 'B2C', createdAt: 1, updatedAt: 1,
};
const rule: CommissionRule = {
  id: 'rule-a', agencyId: 'agency-a', agentTier: 'Standard', commissionType: 'Percentage',
  amount: 10, conditions: 'Enrolled', createdAt: 5,
};
const record: CommissionRecord = {
  id: 'record-a', agencyId: 'agency-a', agentId: 'agent-a', studentId: student.id,
  amount: 250, status: 'Pending', createdAt: 10,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe('commission service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('crypto', { randomUUID: () => 'new-commission' });
    db.getAll.mockImplementation(async (store: string) => store === 'commissionRules' ? [rule] : store === 'commissionRecords' ? [record] : []);
    db.getById.mockImplementation(async (store: string, id: string) => {
      if (store === 'commissionRecords' && id === record.id) return record;
      if (store === 'students' && id === student.id) return student;
      return undefined;
    });
    db.save.mockResolvedValue(undefined);
    db.delete.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('does not read commission data without a trusted identity', async () => {
    await expect(listCommissions(null)).resolves.toEqual({ rules: [], records: [] });
    expect(db.getAll).not.toHaveBeenCalled();
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });

  it('limits partner reads to that partner and never returns agency commission rules', async () => {
    const otherRecord = { ...record, id: 'record-b', agentId: 'agent-b' };
    db.getAll.mockImplementation(async (store: string) => store === 'commissionRules' ? [rule] : [record, otherRecord]);

    const result = await listCommissions(identity('agent', 'agent-a'));

    expect(result).toEqual({ rules: [], records: [record] });
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(firestore.where).toHaveBeenCalledWith('agentId', '==', 'agent-a');
    expect(firestore.collection).toHaveBeenCalledWith({}, 'commissionRecords');
    expect(firestore.collection).not.toHaveBeenCalledWith({}, 'commissionRules');
  });

  it('lists only same-agency rules and records for finance staff', async () => {
    const otherAgency = { ...record, id: 'record-foreign', agencyId: 'agency-b' };
    db.getAll.mockImplementation(async (store: string) => store === 'commissionRules' ? [rule, { ...rule, id: 'foreign-rule', agencyId: 'agency-b' }] : [record, otherAgency]);

    await expect(listCommissions(identity('finance', 'finance-a'))).resolves.toEqual({ rules: [rule], records: [record] });
    expect(firestore.getDocs).toHaveBeenCalledTimes(2);
  });

  it('keeps a newer offline commission status when a stale remote snapshot arrives', async () => {
    const locallyApproved = { ...record, status: 'Approved' as const, approvedBy: 'finance-a', updatedAt: 40 };
    const remotePending = { ...record, status: 'Pending', createdAt: 10, updatedAt: 20 };
    db.getAll.mockImplementation(async (store: string) => store === 'commissionRules' ? [] : [locallyApproved]);
    firestore.getDocs.mockImplementation(async (constraints: unknown[]) => constraints[0] === 'commissionRecords'
      ? { docs: [{ id: record.id, data: () => remotePending }] }
      : { docs: [] });

    const result = await listCommissions(identity('finance', 'finance-a'));

    expect(result.records).toEqual([locallyApproved]);
    expect(db.save).not.toHaveBeenCalledWith('commissionRecords', expect.anything(), true);
  });

  it('creates commission records with trusted tenant data and a linked assigned student', async () => {
    const created = await createCommissionRecord(identity('finance', 'finance-a'), {
      agentId: 'agent-a', studentId: student.id, amount: 300,
    });

    expect(created).toMatchObject({ id: 'new-commission', agencyId: 'agency-a', agentId: 'agent-a', studentId: student.id, amount: 300, status: 'Pending' });
    expect(db.save).toHaveBeenCalledWith('commissionRecords', created);
    await expect(createCommissionRecord(identity('finance', 'finance-a'), {
      agentId: 'agent-b', studentId: student.id, amount: 300,
    })).rejects.toThrow(/assigned agent/i);
  });

  it('restricts rule creation and validates the commission amount', async () => {
    await expect(createCommissionRule(identity('accountant', 'accountant-a'), {
      agentTier: 'Standard', commissionType: 'Percentage', amount: 10, conditions: 'Enrolled',
    })).rejects.toThrow(/unavailable/i);
    await expect(createCommissionRule(identity('finance', 'finance-a'), {
      agentTier: 'Standard', commissionType: 'Percentage', amount: -1, conditions: 'Enrolled',
    })).rejects.toThrow(/greater than zero/i);
    expect(db.save).not.toHaveBeenCalled();
  });

  it('allows finance to progress Pending to Approved to Paid without writing payment documents', async () => {
    const approved = await updateCommissionRecord(identity('finance', 'finance-a'), record.id, { status: 'Approved' });
    expect(approved).toMatchObject({ status: 'Approved', approvedBy: 'finance-a' });
    db.getById.mockResolvedValueOnce({ ...record, status: 'Approved' });
    const paid = await updateCommissionRecord(identity('finance', 'finance-a'), record.id, { status: 'Paid', payoutReference: 'BANK-123' });
    expect(paid).toMatchObject({ status: 'Paid', payoutReference: 'BANK-123', paidAt: expect.any(Number) });
    expect(db.save).toHaveBeenCalledTimes(2);
    expect(db.save).toHaveBeenCalledWith('commissionRecords', expect.objectContaining({ status: 'Paid' }));
    expect(db.save).not.toHaveBeenCalledWith('payments', expect.anything());
  });

  it('prevents agency transfer and unauthorized payout status changes', async () => {
    await expect(updateCommissionRecord(identity('agent', 'agent-a'), record.id, { status: 'Approved' })).rejects.toThrow(/unavailable/i);
    await expect(updateCommissionRecord(identity('finance', 'finance-a'), record.id, { status: 'Paid' })).rejects.toThrow(/approve.*before marking/i);
    await expect(updateCommissionRecord(identity('finance', 'finance-a'), record.id, { status: 'Approved', agencyId: 'agency-b' } as never)).rejects.toThrow(/only status and payout reference/i);
    expect(db.save).not.toHaveBeenCalled();
  });

  it('restricts commission deletion to same-agency administrators', async () => {
    await expect(deleteCommissionRecord(identity('finance', 'finance-a'), record.id)).rejects.toThrow(/administrator/i);
    await expect(deleteCommissionRecord(identity('admin', 'admin-b', 'agency-b'), record.id)).rejects.toThrow(/unavailable/i);
    await deleteCommissionRecord(identity('admin', 'admin-a'), record.id);
    expect(db.delete).toHaveBeenCalledWith('commissionRecords', record.id);
  });
});
