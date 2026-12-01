import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Activity, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getAllFromIndex: vi.fn(), getById: vi.fn(), save: vi.fn() }));
const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, path: string) => path),
  where: vi.fn((field: string, operator: string, value: string) => ({ field, operator, value })),
  query: vi.fn((...constraints: unknown[]) => constraints),
  getDocs: vi.fn(),
  Timestamp: class MockTimestamp { constructor(private readonly ms: number) {} toMillis() { return this.ms; } },
}));

vi.mock('@/lib/db', () => ({ dbOps: db }));
vi.mock('@/lib/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => firestore);

import { createActivity, listActivities } from './activity-service';

const student: Student = {
  id: 'student-a', agencyId: 'agency-a', userId: '', parentId: '', assignedAgentId: 'agent-a',
  name: 'Student A', email: '', phone: '', schoolId: '', status: 'Lead', stage: 'Lead', tags: [],
  businessModel: 'B2C', createdAt: 1, updatedAt: 1,
};
const activity: Activity = {
  id: 'activity-a', agencyId: 'agency-a', studentId: student.id, type: 'note', title: 'Note',
  description: 'Visible to assigned agent', createdBy: 'counselor-a', createdAt: 10,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe('activity service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('crypto', { randomUUID: () => 'new-activity' });
    db.getAll.mockImplementation(async (store: string) => store === 'students' ? [student] : [activity]);
    db.getAllFromIndex.mockResolvedValue([activity]);
    db.getById.mockResolvedValue(student);
    db.save.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('does not read timeline records without trusted identity', async () => {
    await expect(listActivities(null, student.id)).resolves.toEqual([]);
    expect(db.getAll).not.toHaveBeenCalled();
  });

  it('limits cached timeline records to students the identity may read', async () => {
    const foreignActivity = { ...activity, id: 'foreign-activity', agencyId: 'agency-b' };
    const otherStudentActivity = { ...activity, id: 'other-student-activity', studentId: 'student-b' };
    db.getAll.mockImplementation(async (store: string) => store === 'students' ? [student] : [activity, foreignActivity, otherStudentActivity]);
    vi.stubGlobal('navigator', { onLine: false });

    await expect(listActivities(identity('agent', 'agent-a'), student.id)).resolves.toEqual([activity]);
    await expect(listActivities(identity('agent', 'agent-b'), student.id)).resolves.toEqual([]);
  });

  it('fetches assigned-agent activity by authorized student and tenant, then caches it', async () => {
    db.getAll.mockImplementation(async (store: string) => store === 'students' ? [student] : []);
    db.getAllFromIndex.mockResolvedValue([]);
    firestore.getDocs.mockResolvedValue({ docs: [{ id: activity.id, data: () => activity }] });

    await expect(listActivities(identity('agent', 'agent-a'), student.id)).resolves.toEqual([activity]);
    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', student.id);
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(db.save).toHaveBeenCalledWith('activities', activity, true);
  });

  it('allows assigned agents to log activity but blocks cross-agency or unrelated records', async () => {
    const created = await createActivity(identity('agent', 'agent-a'), {
      studentId: student.id, type: 'note', title: '  Follow-up ', description: '  Called student. ',
    });
    expect(created).toMatchObject({ agencyId: 'agency-a', studentId: student.id, createdBy: 'agent-a', title: 'Follow-up', description: 'Called student.' });
    expect(db.save).toHaveBeenCalledWith('activities', created);
    const call = await createActivity(identity('agent', 'agent-a'), {
      studentId: student.id, type: 'call', title: 'Call · Connected', description: 'Duration: 6 min\nDiscussed intake options.',
    });
    expect(call).toMatchObject({ type: 'call', agencyId: 'agency-a', studentId: student.id, createdBy: 'agent-a' });
    expect(db.save).toHaveBeenCalledWith('activities', call);
    const reEnquiry = await createActivity(identity('agent', 'agent-a'), {
      studentId: student.id, type: 'reenquiry', title: 'Re-enquiry · September 2027', description: 'Changed destination after deferral.',
    });
    expect(reEnquiry).toMatchObject({ type: 'reenquiry', agencyId: 'agency-a', studentId: student.id, createdBy: 'agent-a' });
    expect(db.save).toHaveBeenCalledWith('activities', reEnquiry);
    await expect(createActivity(identity('agent', 'other-agent'), {
      studentId: student.id, type: 'note', title: 'No access', description: '',
    })).rejects.toThrow(/unavailable/i);
    await expect(createActivity(identity('finance', 'finance-a'), {
      studentId: student.id, type: 'note', title: 'No access', description: '',
    })).rejects.toThrow(/unavailable/i);
  });
});
