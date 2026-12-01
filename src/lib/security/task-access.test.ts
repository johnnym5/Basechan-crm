import { describe, expect, it } from 'vitest';
import type { Task } from '@/lib/types';
import type { TrustedIdentity } from './auth-claims';
import { canCreateTask, canDeleteTask, canReadTask, canUpdateTask } from './task-access';

const task: Task = {
  id: 'task-a', agencyId: 'agency-a', studentId: 'student-a', title: 'Follow up', description: '',
  assignedTo: 'agent-a', priority: 'Medium', status: 'pending', dueDate: 1, createdAt: 1, updatedAt: 1,
};
const student = { agencyId: 'agency-a', assignedAgentId: 'agent-a', userId: 'student-user', parentId: 'parent-user' };
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ role, uid, agencyId, active: true });

describe('task access policy', () => {
  it('matches agency-wide, assigned-agent, and linked-student reads', () => {
    expect(canReadTask(task, identity('counselor', 'counselor'), student.agencyId)).toBe(true);
    expect(canReadTask(task, identity('agent', 'agent-a'), ...Object.values(student))).toBe(true);
    expect(canReadTask(task, identity('agent', 'other-agent'), ...Object.values(student))).toBe(false);
    expect(canReadTask(task, identity('student', 'student-user'), ...Object.values(student))).toBe(true);
    expect(canReadTask(task, identity('parent', 'other-parent'), ...Object.values(student))).toBe(false);
    expect(canReadTask(task, identity('admin', 'admin', 'agency-b'), student.agencyId)).toBe(false);
  });

  it('allows a task assignee UID to read an in-agency task without exposing it to other agents', () => {
    const assignedTask = { ...task, assignedToId: 'agent-b' };
    expect(canReadTask(assignedTask, identity('agent', 'agent-b'), student.agencyId, 'agent-a')).toBe(true);
    expect(canReadTask(assignedTask, identity('agent', 'agent-c'), student.agencyId, 'agent-a')).toBe(false);
    expect(canReadTask({ ...assignedTask, agencyId: 'agency-b' }, identity('agent', 'agent-b'), student.agencyId, 'agent-a')).toBe(false);
  });

  it('applies create, update, and delete role boundaries', () => {
    expect(canCreateTask(identity('agent', 'agent-a'))).toBe(true);
    expect(canCreateTask(identity('finance', 'finance'))).toBe(false);
    expect(canUpdateTask(task, identity('student', 'student-user'), ...Object.values(student))).toBe(true);
    expect(canDeleteTask(task, identity('operations', 'ops'))).toBe(true);
    expect(canDeleteTask(task, identity('counselor', 'counselor'))).toBe(false);
  });
});
