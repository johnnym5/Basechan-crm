import type { Task } from '@/lib/types';

export interface TaskEditValues {
  title: string;
  description: string;
  dueDate: number;
  priority: Task['priority'];
}

export interface TaskAssigneeValue {
  id: string;
  displayName: string;
}

export function buildTaskUpdatePayload(values: TaskEditValues, assignee?: TaskAssigneeValue): Partial<Task> {
  return {
    title: values.title,
    description: values.description,
    dueDate: values.dueDate,
    priority: values.priority,
    ...(assignee ? { assignedTo: assignee.displayName, assignedToId: assignee.id } : {}),
  };
}
