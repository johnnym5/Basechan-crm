import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { dbOps } from '@/lib/db';
import { db } from '@/lib/firebase';
import type { CommissionRecord, CommissionRule, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const commissionReadRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'finance', 'accountant']);
const commissionManageRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'finance']);
const commissionAdminRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin']);
const agentRoles = new Set<TrustedIdentity['role']>(['agent', 'sub-agent']);
const statusOrder: Record<CommissionRecord['status'], number> = { Pending: 0, Approved: 1, Paid: 2 };

export type CommissionRuleInput = Pick<CommissionRule, 'agentTier' | 'commissionType' | 'amount' | 'conditions'>;
export type CommissionRecordInput = Pick<CommissionRecord, 'agentId' | 'studentId' | 'amount'>;
export type CommissionRecordUpdate = Pick<CommissionRecord, 'status'> & Partial<Pick<CommissionRecord, 'payoutReference'>>;

interface CommissionData {
  rules: CommissionRule[];
  records: CommissionRecord[];
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function normalizeRule(id: string, data: Record<string, unknown>): CommissionRule {
  return {
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    agentTier: typeof data.agentTier === 'string' ? data.agentTier : '',
    commissionType: typeof data.commissionType === 'string' ? data.commissionType : '',
    amount: typeof data.amount === 'number' && Number.isFinite(data.amount) ? data.amount : 0,
    conditions: typeof data.conditions === 'string' ? data.conditions : '',
    createdAt: toMillis(data.createdAt),
  };
}

function normalizeRecord(id: string, data: Record<string, unknown>): CommissionRecord {
  return {
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    agentId: typeof data.agentId === 'string' ? data.agentId : '',
    studentId: typeof data.studentId === 'string' ? data.studentId : '',
    amount: typeof data.amount === 'number' && Number.isFinite(data.amount) ? data.amount : 0,
    status: data.status === 'Approved' || data.status === 'Paid' ? data.status : 'Pending',
    ...(typeof data.payoutReference === 'string' ? { payoutReference: data.payoutReference } : {}),
    ...(typeof data.approvedBy === 'string' ? { approvedBy: data.approvedBy } : {}),
    ...(data.paidAt !== undefined ? { paidAt: toMillis(data.paidAt) } : {}),
    createdAt: toMillis(data.createdAt),
    ...(data.updatedAt !== undefined ? { updatedAt: toMillis(data.updatedAt) } : {}),
  };
}

export async function listCommissions(identity: TrustedIdentity | null, requestedAgentId?: string): Promise<CommissionData> {
  if (!identity || (!commissionReadRoles.has(identity.role) && !agentRoles.has(identity.role))) {
    return { rules: [], records: [] };
  }

  const canReadRules = commissionReadRoles.has(identity.role);
  const isAgent = agentRoles.has(identity.role);
  const targetAgentId = isAgent ? identity.uid : requestedAgentId;
  const [localRules, localRecords] = await Promise.all([
    canReadRules ? dbOps.getAll<CommissionRule>('commissionRules') : Promise.resolve([]),
    dbOps.getAll<CommissionRecord>('commissionRecords'),
  ]);
  const scopedRules = localRules.filter((rule) => rule.agencyId === identity.agencyId);
  const canReadRecord = (record: CommissionRecord) => record.agencyId === identity.agencyId
    && (!targetAgentId || record.agentId === targetAgentId);
  const mergedRecords = new Map(localRecords.filter(canReadRecord).map((record) => [record.id, record]));
  const mergedRules = new Map(scopedRules.map((rule) => [rule.id, rule]));

  if (typeof navigator === 'undefined' || !navigator.onLine) {
    return { rules: [...mergedRules.values()], records: [...mergedRecords.values()].sort((a, b) => b.createdAt - a.createdAt) };
  }

  try {
    const recordConstraints = [where('agencyId', '==', identity.agencyId)];
    if (targetAgentId) recordConstraints.push(where('agentId', '==', targetAgentId));
    const [recordsSnapshot, rulesSnapshot] = await Promise.all([
      getDocs(query(collection(db, 'commissionRecords'), ...recordConstraints)),
      canReadRules
        ? getDocs(query(collection(db, 'commissionRules'), where('agencyId', '==', identity.agencyId)))
        : Promise.resolve(null),
    ]);

    for (const document of recordsSnapshot.docs) {
      const remote = normalizeRecord(document.id, document.data());
      if (!canReadRecord(remote)) continue;
      const local = mergedRecords.get(remote.id);
      const remoteUpdatedAt = remote.updatedAt || remote.createdAt;
      const localUpdatedAt = local?.updatedAt || local?.createdAt || 0;
      if (!local || remoteUpdatedAt >= localUpdatedAt) {
        await dbOps.save('commissionRecords', remote, true);
        mergedRecords.set(remote.id, remote);
      }
    }
    if (rulesSnapshot) {
      for (const document of rulesSnapshot.docs) {
        const remote = normalizeRule(document.id, document.data());
        if (remote.agencyId !== identity.agencyId) continue;
        await dbOps.save('commissionRules', remote, true);
        mergedRules.set(remote.id, remote);
      }
    }
  } catch (error) {
    console.info('Using locally available commission data:', error);
  }

  return { rules: [...mergedRules.values()], records: [...mergedRecords.values()].sort((a, b) => b.createdAt - a.createdAt) };
}

export async function createCommissionRule(identity: TrustedIdentity | null, input: CommissionRuleInput): Promise<CommissionRule> {
  if (!identity || !commissionManageRoles.has(identity.role)) throw new Error('Commission rule changes are unavailable to this account.');
  const agentTier = input.agentTier.trim();
  const commissionType = input.commissionType.trim();
  const conditions = input.conditions.trim();
  if (!agentTier || !commissionType || !conditions) throw new Error('Tier, commission type, and conditions are required.');
  if (!Number.isFinite(input.amount) || input.amount <= 0) throw new Error('Commission amount must be greater than zero.');
  const rule: CommissionRule = {
    id: crypto.randomUUID(), agencyId: identity.agencyId, agentTier, commissionType,
    amount: input.amount, conditions, createdAt: Date.now(),
  };
  await dbOps.save('commissionRules', rule);
  return rule;
}

export async function createCommissionRecord(identity: TrustedIdentity | null, input: CommissionRecordInput): Promise<CommissionRecord> {
  if (!identity || !commissionManageRoles.has(identity.role)) throw new Error('Commission record creation is unavailable to this account.');
  if (!input.agentId.trim() || !input.studentId.trim()) throw new Error('A partner and linked student are required.');
  if (!Number.isFinite(input.amount) || input.amount <= 0) throw new Error('Commission amount must be greater than zero.');
  const student = await dbOps.getById<Student>('students', input.studentId);
  if (!student || student.agencyId !== identity.agencyId) throw new Error('The linked student is unavailable to this agency.');
  if (student.assignedAgentId && student.assignedAgentId !== input.agentId) throw new Error('Commission partner does not match the student\'s assigned agent.');
  const now = Date.now();
  const record: CommissionRecord = {
    id: crypto.randomUUID(), agencyId: identity.agencyId, agentId: input.agentId.trim(),
    studentId: student.id, amount: input.amount, status: 'Pending', createdAt: now, updatedAt: now,
  };
  await dbOps.save('commissionRecords', record);
  return record;
}

async function getOwnedCommission(identity: TrustedIdentity, id: string): Promise<CommissionRecord> {
  const record = await dbOps.getById<CommissionRecord>('commissionRecords', id);
  if (!record || record.agencyId !== identity.agencyId) throw new Error('Commission record is unavailable to this account.');
  return record;
}

export async function updateCommissionRecord(
  identity: TrustedIdentity | null,
  id: string,
  updates: CommissionRecordUpdate,
): Promise<CommissionRecord> {
  if (!identity || !commissionManageRoles.has(identity.role)) throw new Error('Commission payout updates are unavailable to this account.');
  if (!updates || Object.keys(updates).some((key) => !['status', 'payoutReference'].includes(key))) {
    throw new Error('Only status and payout reference can be updated.');
  }
  if (!updates.status || !(updates.status in statusOrder)) throw new Error('A valid status is required.');
  const record = await getOwnedCommission(identity, id);
  if (statusOrder[updates.status] !== statusOrder[record.status] + 1) {
    throw new Error(record.status === 'Pending' ? 'Approve the commission before marking it Paid.' : 'Commission status cannot move backwards or repeat.');
  }
  if (updates.payoutReference !== undefined && (typeof updates.payoutReference !== 'string' || updates.payoutReference.length > 120)) {
    throw new Error('Payout reference must be 120 characters or fewer.');
  }
  const now = Date.now();
  const updated: CommissionRecord = {
    ...record,
    status: updates.status,
    ...(updates.status === 'Approved' ? { approvedBy: identity.uid } : {}),
    ...(updates.status === 'Paid' ? { paidAt: now } : {}),
    ...(updates.payoutReference !== undefined ? { payoutReference: updates.payoutReference.trim() } : {}),
    updatedAt: now,
  };
  await dbOps.save('commissionRecords', updated);
  return updated;
}

export async function deleteCommissionRecord(identity: TrustedIdentity | null, id: string): Promise<void> {
  if (!identity || !commissionAdminRoles.has(identity.role)) throw new Error('Only an agency administrator can delete commission records.');
  await getOwnedCommission(identity, id);
  await dbOps.delete('commissionRecords', id);
}
