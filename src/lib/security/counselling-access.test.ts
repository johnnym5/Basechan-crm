import { describe, expect, it } from 'vitest';
import type { Student } from '@/lib/types';
import type { CounsellingSession } from '@/lib/counselling/types';
import type { TrustedIdentity } from './auth-claims';
import { canCreateCounsellingSession, canDeleteCounsellingSession, canReadCounsellingSession, canReadCounsellingStudent, canUpdateCounsellingSession } from './counselling-access';

const student = { id: 'student-a', agencyId: 'agency-a', assignedAgentId: 'agent-a', userId: 'student-user', parentId: 'parent-user' } as Student;
const session: CounsellingSession = {
  id: 'session-a', agencyId: 'agency-a', studentId: student.id, studentName: 'Ada', counselorId: 'counselor-a',
  date: '2026-11-20', time: '10:00 AM', status: 'scheduled', topic: 'Applications', createdAt: 1,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ role, uid, agencyId, active: true });

describe('counselling access policy', () => {
  it('scopes reads to agency staff, assigned agents, and linked student accounts', () => {
    expect(canReadCounsellingStudent(student, identity('agent', 'agent-a'))).toBe(true);
    expect(canReadCounsellingStudent(student, identity('agent', 'other-agent'))).toBe(false);
    expect(canReadCounsellingSession(session, student, identity('counselor', 'counselor-a'))).toBe(true);
    expect(canReadCounsellingSession(session, student, identity('agent', 'agent-a'))).toBe(true);
    expect(canReadCounsellingSession(session, student, identity('agent', 'other-agent'))).toBe(false);
    expect(canReadCounsellingSession(session, student, identity('student', 'student-user'))).toBe(true);
    expect(canReadCounsellingSession(session, student, identity('parent', 'other-parent'))).toBe(false);
    expect(canReadCounsellingSession(session, student, identity('admin', 'admin', 'agency-b'))).toBe(false);
  });

  it('matches session booking, update, and delete roles', () => {
    expect(canCreateCounsellingSession(student, identity('agent', 'agent-a'))).toBe(true);
    expect(canCreateCounsellingSession(student, identity('agent', 'other-agent'))).toBe(false);
    expect(canCreateCounsellingSession(student, identity('student', 'student-user'))).toBe(false);
    expect(canCreateCounsellingSession(student, identity('parent', 'parent-user'))).toBe(false);
    expect(canUpdateCounsellingSession(session, student, identity('counselor', 'counselor-a'))).toBe(true);
    expect(canUpdateCounsellingSession(session, student, identity('agent', 'agent-a'))).toBe(true);
    expect(canUpdateCounsellingSession(session, student, identity('agent', 'other-agent'))).toBe(false);
    expect(canUpdateCounsellingSession(session, undefined, identity('counselor', 'counselor-a'))).toBe(false);
    expect(canUpdateCounsellingSession(session, student, identity('finance', 'finance'))).toBe(false);
    expect(canDeleteCounsellingSession(session, identity('operations', 'ops'))).toBe(true);
    expect(canDeleteCounsellingSession(session, identity('counselor', 'counselor-a'))).toBe(false);
  });
});
