import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Student, Task } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({
  getAll: vi.fn(),
  getById: vi.fn(),
  save: vi.fn(),
  delete: vi.fn(),
}));
const firestore = vi.hoisted(() => {
  class MockTimestamp {
    constructor(private readonly milliseconds: number) {}
    toMillis() { return this.milliseconds; }
  }
  return {
    collection: vi.fn((_db: unknown, path: string) => path),
    where: vi.fn((field: string, operator: string, value: string) => ({ field, operator, value })),
    query: vi.fn((...constraints: unknown[]) => constraints),
    getDocs: vi.fn(),
    Timestamp: MockTimestamp,
  };
});

vi.mock('@/lib/db', () => ({ dbOps: db }));
vi.mock('@/lib/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => firestore);

import { createTask, deleteTask, listTasks, updateTask } from './task-service';

const student = {
  id: 'student-a', agencyId: 'agency-a', assignedAgentId: 'agent-a', userId: 'student-user', parentId: 'parent-user',
  name: 'Ada', email: 'ada@example.test', phone: '', schoolId: '', status: 'Lead', stage: 'Lead', tags: [], businessModel: 'B2C', createdAt: 1, updatedAt: 1,
} as Student;
const task: Task = {
  id: 'task-a', agencyId: 'agency-a', studentId: student.id, title: 'Follow up', description: '', assignedTo: 'Agent A',
  priority: 'Medium', status: 'pending', dueDate: 100, createdAt: 1, updatedAt: 1,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe('task service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: true });
    db.getAll.mockImplementation(async (collection: string) => collection === 'tasks' ? [task] : [student]);
    db.getById.mockImplementation(async (collection: string, id: string) => collection === 'students' && id === student.id ? student : collection === 'tasks' && id === task.id ? task : undefined);
    db.save.mockResolvedValue(undefined);
    db.delete.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('returns no tasks without a trusted identity and filters staff results by agency', async () => {
    expect(await listTasks(null)).toEqual([]);
    expect(db.getAll).not.toHaveBeenCalled();
    db.getAll.mockImplementation(async (collection: string) => collection === 'tasks' ? [task, { ...task, id: 'other', agencyId: 'agency-b' }] : [student]);
    expect(await listTasks(identity('admin', 'admin'))).toEqual([task]);
  });

  it('loads UID-assigned tasks from Firestore using agency and assignee constraints', async () => {
    const assignedTask = { ...task, id: 'assigned-task', assignedToId: 'agent-b' };
    firestore.getDocs.mockResolvedValue({ docs: [{ id: assignedTask.id, data: () => assignedTask }] });
    const result = await listTasks(identity('agent', 'agent-b'));

    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(firestore.where).toHaveBeenCalledWith('assignedToId', '==', 'agent-b');
    expect(result.map(({ id }) => id)).toContain('assigned-task');
    expect(db.save).toHaveBeenCalledWith('tasks', expect.objectContaining({ id: 'assigned-task', assignedToId: 'agent-b' }), true);
  });

  it('lets a directly assigned agent complete a task without a cached student profile', async () => {
    const assignedTask: Task = { ...task, assignedToId: 'agent-b' };
    db.getById.mockImplementation(async (collection: string, id: string) => collection === 'tasks' && id === assignedTask.id ? assignedTask : undefined);
    const updated = await updateTask(identity('agent', 'agent-b'), assignedTask.id, { status: 'completed' });
    expect(updated).toMatchObject({ status: 'completed', completedBy: 'agent-b' });
    expect(db.save).toHaveBeenCalledWith('activities', expect.objectContaining({
      taskId: assignedTask.id,
      studentId: assignedTask.studentId,
      createdBy: 'agent-b',
    }));
  });

  it('loads a linked student’s remote reminders with both student and agency constraints, then caches them', async () => {
    const remoteTask = { ...task, id: 'remote-task', status: 'completed', completedAt: new firestore.Timestamp(30), completedBy: 'student-user', dueDate: 300, createdAt: 20, updatedAt: 25 };
    firestore.getDocs.mockResolvedValue({ docs: [{ id: remoteTask.id, data: () => remoteTask }] });
    const results = await listTasks(identity('student', 'student-user'), student.id);

    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', student.id);
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(results.map(({ id }) => id)).toEqual(['task-a', 'remote-task']);
    expect(results[1].completedAt).toBe(30);
    expect(db.save).toHaveBeenCalledWith('tasks', expect.objectContaining({
      id: remoteTask.id,
      completedAt: 30,
      completedBy: 'student-user',
    }), true);
  });

  it('keeps cached reminders available offline without attempting a remote read', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    expect(await listTasks(identity('student', 'student-user'), student.id)).toEqual([task]);
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });

  it('ignores remote reminder records outside the linked agency/student scope', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [
      { id: 'foreign-agency', data: () => ({ ...task, id: 'foreign-agency', agencyId: 'agency-b' }) },
      { id: 'foreign-student', data: () => ({ ...task, id: 'foreign-student', studentId: 'student-b' }) },
    ] });
    expect(await listTasks(identity('student', 'student-user'), student.id)).toEqual([task]);
  });

  it('stamps task and activity with trusted agency identity and actor', async () => {
    const created = await createTask(identity('counselor', 'counselor-a'), {
      studentId: student.id, title: 'Call', assignedTo: 'Agent A', priority: 'High', dueDate: 200,
    });
    expect(created.agencyId).toBe('agency-a');
    expect(db.save).toHaveBeenNthCalledWith(1, 'tasks', expect.objectContaining({ agencyId: 'agency-a', description: '' }));
    expect(db.save).toHaveBeenNthCalledWith(2, 'activities', expect.objectContaining({ agencyId: 'agency-a', createdBy: 'counselor-a' }));
  });

  it('validates task fields and rejects assignments to staff outside the agency', async () => {
    await expect(createTask(identity('counselor', 'counselor-a'), {
      studentId: student.id, title: '  ', assignedTo: 'Agent A', priority: 'High', dueDate: 200,
    })).rejects.toThrow(/title/i);
    await expect(createTask(identity('counselor', 'counselor-a'), {
      studentId: student.id, title: 'Call', assignedTo: 'Agent A', assignedToId: 'foreign-staff', priority: 'High', dueDate: 200,
    })).rejects.toThrow(/active staff member/i);
    expect(db.save).not.toHaveBeenCalled();
  });

  it('rejects inaccessible student creation and cross-agency mutations', async () => {
    await expect(createTask(identity('agent', 'other-agent'), {
      studentId: student.id, title: 'Call', assignedTo: 'Agent A', priority: 'High', dueDate: 200,
    })).rejects.toThrow('unavailable');
    await expect(updateTask(identity('admin', 'other', 'agency-b'), task.id, { title: 'Changed' })).rejects.toThrow('unavailable');
    await expect(deleteTask(identity('admin', 'other', 'agency-b'), task.id)).rejects.toThrow('unavailable');
    expect(db.save).not.toHaveBeenCalled();
    expect(db.delete).not.toHaveBeenCalled();
  });

  it('limits student updates to task status', async () => {
    await expect(updateTask(identity('student', 'student-user'), task.id, { title: 'Changed' })).rejects.toThrow('only update task completion');
    const updated = await updateTask(identity('student', 'student-user'), task.id, { status: 'completed' });
    expect(updated.status).toBe('completed');
    expect(updated.completedAt).toEqual(expect.any(Number));
    expect(updated.completedBy).toBe('student-user');
    expect(db.save).toHaveBeenCalledWith('activities', expect.objectContaining({
      type: 'task_completed',
      studentId: student.id,
      createdBy: 'student-user',
    }));
  });

  it('records task reopening and prevents updates to system-managed fields', async () => {
    const completedTask = { ...task, status: 'completed' as const, completedAt: 150, completedBy: 'student-user' };
    db.getById.mockImplementation(async (collection: string, id: string) => collection === 'students' && id === student.id ? student : collection === 'tasks' && id === task.id ? completedTask : undefined);
    const reopened = await updateTask(identity('counselor', 'counselor-a'), task.id, { status: 'pending' });
    expect(reopened).toMatchObject({ status: 'pending', completedAt: null, completedBy: null });
    expect(db.save).toHaveBeenCalledWith('activities', expect.objectContaining({ type: 'task_reopened', createdBy: 'counselor-a' }));
    await expect(updateTask(identity('counselor', 'counselor-a'), task.id, { updatedAt: 1 })).rejects.toThrow(/unsupported/i);
    await expect(updateTask(identity('student', 'student-user'), task.id, { completedBy: 'forged-user' })).rejects.toThrow(/only update task completion/i);
  });

  it('restricts task deletion to operations roles', async () => {
    await expect(deleteTask(identity('counselor', 'counselor-a'), task.id)).rejects.toThrow('unavailable');
    await deleteTask(identity('operations', 'ops-a'), task.id);
    expect(db.delete).toHaveBeenCalledWith('tasks', task.id);
  });
});
