import { describe, expect, it } from 'vitest';
import type { Student } from '@/lib/types';
import { canCreateStudent, canDeleteStudent, canReadStudent, canUpdateStudent, canUpdateStudentProfile } from './student-access';
import type { TrustedIdentity } from './auth-claims';

const student = {
  id: 'student-a', agencyId: 'agency-a', userId: 'student-user', parentId: 'parent-user',
  assignedAgentId: 'agent-user', name: 'Ada', email: '', phone: '', schoolId: '', status: 'Lead',
  stage: 'Lead', tags: [], createdAt: 0, updatedAt: 0, businessModel: 'B2C',
} as Student;

function identity(role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity {
  return { role, uid, agencyId, active: true };
}

describe('student record access policy', () => {
  it('applies the same agency, assignment, and ownership read boundaries as Firestore', () => {
    expect(canReadStudent(student, identity('admin', 'admin'))).toBe(true);
    expect(canReadStudent(student, identity('agent', 'agent-user'))).toBe(true);
    expect(canReadStudent(student, identity('agent', 'other-agent'))).toBe(false);
    expect(canReadStudent(student, identity('student', 'student-user'))).toBe(true);
    expect(canReadStudent(student, identity('student', 'other-student'))).toBe(false);
    expect(canReadStudent(student, identity('parent', 'parent-user'))).toBe(true);
    expect(canReadStudent(student, identity('parent', 'other-parent'))).toBe(false);
    expect(canReadStudent(student, identity('admin', 'other-admin', 'agency-b'))).toBe(false);
  });

  it('limits create, update, and delete to their role-specific rules', () => {
    expect(canCreateStudent(identity('counselor', 'counselor'))).toBe(true);
    expect(canCreateStudent(identity('agent', 'agent-user'))).toBe(true);
    expect(canCreateStudent(identity('finance', 'finance'))).toBe(false);
    expect(canUpdateStudent(student, identity('agent', 'agent-user'))).toBe(true);
    expect(canUpdateStudent(student, identity('agent', 'other-agent'))).toBe(false);
    expect(canDeleteStudent(student, identity('admin', 'admin'))).toBe(true);
    expect(canDeleteStudent(student, identity('counselor', 'counselor'))).toBe(false);
  });

  it('allows students to update only their own approved profile fields', () => {
    expect(canUpdateStudentProfile(student, identity('student', 'student-user'), { phone: '+2348000000000', city: 'Lagos' })).toBe(true);
    expect(canUpdateStudentProfile(student, identity('student', 'student-user'), { shortlistedProgramIds: ['program-a'] })).toBe(true);
    expect(canUpdateStudentProfile(student, identity('student', 'other-student'), { phone: '+2348000000000' })).toBe(false);
    expect(canUpdateStudentProfile(student, identity('parent', 'parent-user'), { phone: '+2348000000000' })).toBe(false);
    expect(canUpdateStudentProfile(student, identity('student', 'student-user'), { status: 'Enrolled' })).toBe(false);
    expect(canUpdateStudentProfile(student, identity('student', 'student-user'), { agencyId: 'agency-b' })).toBe(false);
  });
});
