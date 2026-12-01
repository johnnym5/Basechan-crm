import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Student } from '@/lib/types';
import type { CounsellingSession } from '@/lib/counselling/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getAllFromIndex: vi.fn(), getById: vi.fn(), save: vi.fn(), delete: vi.fn() }));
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

import { createCounsellingSession, deleteCounsellingSession, listCounsellingSessions, listStudentCounsellingSessions, updateCounsellingSession } from './counselling-service';

const student = {
  id: 'student-a', agencyId: 'agency-a', assignedAgentId: 'agent-a', userId: 'student-user', parentId: 'parent-user', name: 'Ada',
} as Student;
const session: CounsellingSession = {
  id: 'session-a', agencyId: 'agency-a', studentId: student.id, studentName: 'Ada', counselorId: 'counselor-a',
  date: '2026-11-20', time: '10:00 AM', status: 'scheduled', topic: 'Applications', createdAt: 1,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });
const futureDate = (daysAhead = 2) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

describe('counselling service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: false });
    db.getAll.mockImplementation(async (store: string) => store === 'counsellingSessions' ? [session] : [student]);
    db.getAllFromIndex.mockResolvedValue([session]);
    db.getById.mockImplementation(async (store: string, id: string) => store === 'students' && id === student.id ? student : store === 'counsellingSessions' && id === session.id ? session : undefined);
    db.save.mockResolvedValue(undefined);
    db.delete.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('returns only authorized records for the active identity', async () => {
    expect(await listCounsellingSessions(null)).toEqual([]);
    expect(await listCounsellingSessions(identity('admin', 'admin'))).toEqual([session]);
    expect(await listCounsellingSessions(identity('admin', 'admin', 'agency-b'))).toEqual([]);
    expect(await listStudentCounsellingSessions(student.id, identity('agent', 'other-agent'))).toEqual([]);
  });

  it('loads current remote sessions for an assigned agent with student and agency constraints', async () => {
    db.getAll.mockImplementation(async (store: string) => store === 'counsellingSessions' ? [] : [student]);
    vi.stubGlobal('navigator', { onLine: true });
    firestore.getDocs.mockResolvedValue({ docs: [{ id: session.id, data: () => session }] });

    await expect(listCounsellingSessions(identity('agent', 'agent-a'))).resolves.toEqual([{ ...session, updatedAt: session.createdAt }]);
    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', student.id);
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(db.save).toHaveBeenCalledWith('counsellingSessions', { ...session, updatedAt: session.createdAt }, true);
  });

  it('creates local sessions with trusted agency data and denies unrelated students', async () => {
    const created = await createCounsellingSession(identity('agent', 'agent-a'), {
      studentId: student.id, studentName: 'Forged Name', counselorId: 'agent-a', date: futureDate(), time: '11:00 AM',
      status: 'completed', topic: 'Options',
    });
    expect(created).toMatchObject({ agencyId: 'agency-a', studentId: student.id, studentName: 'Ada', status: 'scheduled' });
    expect(db.save).toHaveBeenCalledWith('counsellingSessions', expect.objectContaining({ agencyId: 'agency-a', studentId: student.id }));
    await expect(createCounsellingSession(identity('agent', 'other-agent'), {
      studentId: student.id, studentName: 'Ada', counselorId: 'agent-a', date: '2026-11-21', time: '11:00 AM',
      status: 'scheduled', topic: 'Options',
    })).rejects.toThrow('unavailable');
    await expect(createCounsellingSession(identity('agent', 'agent-a'), {
      studentId: student.id, studentName: 'Ada', counselorId: 'agent-a', date: 'not-a-date', time: '11:00 AM',
      status: 'scheduled', topic: 'Options',
    })).rejects.toThrow(/valid future date/i);
    await expect(createCounsellingSession(identity('agent', 'agent-a'), {
      studentId: student.id, studentName: 'Ada', counselorId: 'agent-a', date: futureDate(), time: '11:00 AM',
      status: 'scheduled', topic: ' '.repeat(201),
    })).rejects.toThrow(/topic/i);
  });

  it('does not allow student or parent portal identities to create bookings', async () => {
    const input = {
      studentId: student.id, studentName: 'Ada', counselorId: 'counselor-a', date: futureDate(), time: '11:00 AM',
      status: 'scheduled' as const, topic: 'Course options',
    };

    await expect(createCounsellingSession(identity('student', 'student-user'), input)).rejects.toThrow('unavailable');
    await expect(createCounsellingSession(identity('parent', 'parent-user'), input)).rejects.toThrow('unavailable');
    expect(db.save).not.toHaveBeenCalled();
  });

  it('guards status updates and deletes by trusted agency and role', async () => {
    await expect(updateCounsellingSession(identity('counselor', 'c'), 'session-a', 'completed', 'Done')).resolves.toEqual(expect.objectContaining({ status: 'completed', outcomeNotes: 'Done' }));
    await expect(updateCounsellingSession(identity('admin', 'a', 'agency-b'), 'session-a', 'completed')).rejects.toThrow('unavailable');
    await expect(updateCounsellingSession(identity('agent', 'other-agent'), 'session-a', 'completed')).rejects.toThrow('unavailable');
    await expect(updateCounsellingSession(identity('finance', 'finance'), 'session-a', 'completed')).rejects.toThrow('unavailable');
    await expect(updateCounsellingSession(identity('counselor', 'c'), 'session-a', 'completed', 'x'.repeat(5001))).rejects.toThrow(/5,000/);
    await expect(deleteCounsellingSession(identity('counselor', 'c'), 'session-a')).rejects.toThrow('unavailable');
    await deleteCounsellingSession(identity('operations', 'ops'), 'session-a');
    expect(db.delete).toHaveBeenCalledWith('counsellingSessions', 'session-a');
  });
});
