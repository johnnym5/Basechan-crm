import { describe, expect, it } from 'vitest';
import { buildTaskUpdatePayload } from './task-form';

const values = {
  title: 'Review updated documents',
  description: 'Check the transcript',
  dueDate: 1_800_000_000_000,
  priority: 'High' as const,
};

describe('task edit payload', () => {
  it('preserves the existing assignee when the task is edited without reassignment', () => {
    const payload = buildTaskUpdatePayload(values);
    expect(payload).toEqual(values);
    expect(payload).not.toHaveProperty('assignedTo');
    expect(payload).not.toHaveProperty('assignedToId');
    expect(payload).not.toHaveProperty('studentId');
  });

  it('updates both the assignee UID and display name when explicitly reassigned', () => {
    expect(buildTaskUpdatePayload(values, { id: 'agent-b', displayName: 'Agent B' })).toEqual({
      ...values,
      assignedTo: 'Agent B',
      assignedToId: 'agent-b',
    });
  });
});
