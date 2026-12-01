import { dbOps } from '@/lib/db';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Activity, Student, Task, UserProfile } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import { canAssignTaskToStudent, canCreateTask, canDeleteTask, canReadTask, canUpdateTask } from '@/lib/security/task-access';

const activityRoles = new Set(['admin', 'superadmin', 'counselor', 'operations', 'agent', 'sub-agent']);
const assignableRoles = new Set(['admin', 'superadmin', 'counselor', 'operations', 'agent', 'sub-agent']);

export type TaskCreationInput = Omit<Task, 'id' | 'agencyId' | 'updatedAt' | 'createdAt' | 'status' | 'description' | 'completedAt' | 'completedBy'> & {
  description?: string;
};

function timestampToNumber(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function normalizeRemoteTask(id: string, data: Record<string, unknown>): Task {
  return {
    ...data,
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    studentId: typeof data.studentId === 'string' ? data.studentId : '',
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    assignedTo: typeof data.assignedTo === 'string' ? data.assignedTo : '',
    assignedToId: typeof data.assignedToId === 'string' ? data.assignedToId : undefined,
    priority: data.priority === 'High' || data.priority === 'Low' ? data.priority : 'Medium',
    status: data.status === 'completed' ? 'completed' : 'pending',
    dueDate: timestampToNumber(data.dueDate),
    createdAt: timestampToNumber(data.createdAt),
    updatedAt: timestampToNumber(data.updatedAt),
    completedAt: data.completedAt === null ? null : timestampToNumber(data.completedAt) || undefined,
    completedBy: data.completedBy === null ? null : typeof data.completedBy === 'string' ? data.completedBy : undefined,
  } as Task;
}

async function validateAssignee(identity: TrustedIdentity, assignedToId?: string): Promise<void> {
  if (!assignedToId || assignedToId === identity.uid) return;
  const assignee = await dbOps.getById<UserProfile>('users', assignedToId);
  if (!assignee || assignee.agencyId !== identity.agencyId || assignee.status !== 'Active'
    || !assignableRoles.has(assignee.role)) {
    throw new Error('Choose an active staff member from your agency.');
  }
}

async function recordTaskActivity(identity: TrustedIdentity, task: Task, type: Activity['type'], title: string, description: string): Promise<void> {
  const activity: Activity = {
    id: crypto.randomUUID(),
    agencyId: identity.agencyId,
    studentId: task.studentId,
    taskId: task.id,
    type,
    title,
    description,
    createdBy: identity.uid,
    createdAt: Date.now(),
  };
  try {
    await dbOps.save('activities', activity);
  } catch (error) {
    console.info('Task saved without its activity entry:', error);
  }
}

async function getTaskAndStudent(id: string) {
  const task = await dbOps.getById<Task>('tasks', id);
  if (!task) throw new Error('Task not found.');
  const student = await dbOps.getById<Student>('students', task.studentId);
  return { task, student };
}

export async function listTasks(identity: TrustedIdentity | null, studentId?: string): Promise<Task[]> {
  if (!identity) return [];
  const [tasks, students] = await Promise.all([
    dbOps.getAll<Task>('tasks'),
    dbOps.getAll<Student>('students'),
  ]);
  const studentById = new Map(students.map((student) => [student.id, student]));
  if (studentId) {
    const student = studentById.get(studentId);
    if (!student || !canAssignTaskToStudent(student, identity)) return [];

    const scopedLocal = tasks.filter((task) => task.studentId === studentId
      && canReadTask(task, identity, student.agencyId, student.assignedAgentId, student.userId, student.parentId));
    const merged = new Map(scopedLocal.map((task) => [task.id, task]));
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      try {
        const snapshot = await getDocs(query(
          collection(db, 'tasks'),
          where('studentId', '==', studentId),
          where('agencyId', '==', identity.agencyId),
        ));
        for (const document of snapshot.docs) {
          const remoteTask = normalizeRemoteTask(document.id, document.data());
          if (remoteTask.studentId !== studentId
            || !canReadTask(remoteTask, identity, student.agencyId, student.assignedAgentId, student.userId, student.parentId)) continue;
          const cachedTask = merged.get(remoteTask.id);
          if (!cachedTask || remoteTask.updatedAt >= cachedTask.updatedAt) {
            await dbOps.save('tasks', remoteTask, true);
            merged.set(remoteTask.id, remoteTask);
          }
        }
      } catch (error) {
        console.info('Using locally cached student reminders:', error);
      }
    }
    return [...merged.values()].sort((a, b) => a.dueDate - b.dueDate);
  }
  const merged = new Map(tasks.filter((task) => {
    const student = studentById.get(task.studentId);
    return canReadTask(task, identity, student?.agencyId, student?.assignedAgentId, student?.userId, student?.parentId);
  }).map((task) => [task.id, task]));

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const taskQueries = [];
      if (['admin', 'superadmin', 'counselor', 'operations'].includes(identity.role)) {
        taskQueries.push(query(collection(db, 'tasks'), where('agencyId', '==', identity.agencyId)));
      } else if (['agent', 'sub-agent'].includes(identity.role)) {
        taskQueries.push(query(
          collection(db, 'tasks'),
          where('agencyId', '==', identity.agencyId),
          where('assignedToId', '==', identity.uid),
        ));

        const assignedStudents = await getDocs(query(
          collection(db, 'students'),
          where('agencyId', '==', identity.agencyId),
          where('assignedAgentId', '==', identity.uid),
        ));
        for (const document of assignedStudents.docs) {
          const student = { ...document.data(), id: document.id } as Student;
          if (student.agencyId !== identity.agencyId || student.assignedAgentId !== identity.uid) continue;
          studentById.set(student.id, student);
          taskQueries.push(query(
            collection(db, 'tasks'),
            where('studentId', '==', student.id),
            where('agencyId', '==', identity.agencyId),
          ));
        }
      } else if (['finance', 'accountant'].includes(identity.role)) {
        taskQueries.push(query(
          collection(db, 'tasks'),
          where('agencyId', '==', identity.agencyId),
          where('assignedToId', '==', identity.uid),
        ));
      }

      const snapshots = await Promise.all(taskQueries.map((taskQuery) => getDocs(taskQuery)));
      for (const snapshot of snapshots) {
        for (const document of snapshot.docs) {
          const remoteTask = normalizeRemoteTask(document.id, document.data());
          const student = studentById.get(remoteTask.studentId);
          if (!canReadTask(remoteTask, identity, student?.agencyId, student?.assignedAgentId, student?.userId, student?.parentId)) continue;
          const cachedTask = merged.get(remoteTask.id);
          if (!cachedTask || remoteTask.updatedAt >= cachedTask.updatedAt) {
            await dbOps.save('tasks', remoteTask, true);
            merged.set(remoteTask.id, remoteTask);
          }
        }
      }
    } catch (error) {
      console.info('Using locally cached tasks:', error);
    }
  }

  return [...merged.values()].sort((a, b) => a.dueDate - b.dueDate);
}

export async function createTask(identity: TrustedIdentity | null, taskData: TaskCreationInput): Promise<Task> {
  if (!identity || !canCreateTask(identity)) throw new Error('Task creation is unavailable for the active account.');
  const student = await dbOps.getById<Student>('students', taskData.studentId);
  if (!student || !canAssignTaskToStudent(student, identity)) throw new Error('The linked student is unavailable to the active account.');
  if (typeof taskData.title !== 'string' || typeof taskData.assignedTo !== 'string') throw new Error('Provide a task title and staff assignee.');
  if (taskData.description !== undefined && typeof taskData.description !== 'string') throw new Error('Task description is invalid.');
  const title = taskData.title.trim();
  const assignedTo = taskData.assignedTo.trim();
  if (title.length < 3 || title.length > 200) throw new Error('Task title must be between 3 and 200 characters.');
  if (taskData.description && taskData.description.length > 5000) throw new Error('Task description is too long.');
  if (!assignedTo || assignedTo.length > 160) throw new Error('Provide a valid task assignee.');
  if (!Number.isFinite(taskData.dueDate) || taskData.dueDate <= 0) throw new Error('Choose a valid task deadline.');
  if (!['Low', 'Medium', 'High'].includes(taskData.priority)) throw new Error('Choose a valid task priority.');
  await validateAssignee(identity, taskData.assignedToId);
  const now = Date.now();
  const task: Task = {
    id: crypto.randomUUID(),
    agencyId: identity.agencyId,
    studentId: student.id,
    title,
    description: taskData.description || '',
    assignedTo,
    assignedToId: taskData.assignedToId,
    priority: taskData.priority,
    status: 'pending',
    dueDate: taskData.dueDate,
    createdAt: now,
    updatedAt: now,
  };
  await dbOps.save('tasks', task);

  if (activityRoles.has(identity.role)) {
    await recordTaskActivity(identity, task, 'task_created', 'Task created', `Assigned "${task.title}" to ${task.assignedTo}.`);
  }
  return task;
}

export async function updateTask(identity: TrustedIdentity | null, id: string, updates: Partial<Task>): Promise<Task> {
  if (!identity) throw new Error('Task update requires an active agency account.');
  const { task, student } = await getTaskAndStudent(id);
  if (!canUpdateTask(task, identity, student?.agencyId, student?.assignedAgentId, student?.userId, student?.parentId)) {
    throw new Error('Task is unavailable to the active account.');
  }
  if (('agencyId' in updates && updates.agencyId !== task.agencyId)
    || ('studentId' in updates && updates.studentId !== task.studentId)
    || ('id' in updates && updates.id !== task.id)) {
    throw new Error('Task identity and agency links cannot be changed.');
  }
  if ((identity.role === 'student' || identity.role === 'parent')
    && Object.keys(updates).some((key) => key !== 'status')) {
    throw new Error('Students and parents can only update task completion status.');
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'status') && !['pending', 'completed'].includes(updates.status as string)) throw new Error('Invalid task status.');
  const editableFields = new Set(['title', 'description', 'assignedTo', 'assignedToId', 'priority', 'status', 'dueDate']);
  const unsupported = Object.keys(updates).filter((key) => !editableFields.has(key));
  if (unsupported.length) throw new Error(`Unsupported task fields: ${unsupported.join(', ')}.`);
  if (updates.title !== undefined && (typeof updates.title !== 'string' || updates.title.trim().length < 3 || updates.title.trim().length > 200)) {
    throw new Error('Task title must be between 3 and 200 characters.');
  }
  if (updates.description !== undefined && (typeof updates.description !== 'string' || updates.description.length > 5000)) {
    throw new Error('Task description is invalid.');
  }
  if (updates.assignedTo !== undefined && (typeof updates.assignedTo !== 'string' || !updates.assignedTo.trim() || updates.assignedTo.length > 160)) {
    throw new Error('Provide a valid task assignee.');
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'assignedToId')
    && (typeof updates.assignedToId !== 'string' || !updates.assignedToId.trim())) {
    throw new Error('Choose a valid agency staff assignee.');
  }
  if (updates.priority !== undefined && !['Low', 'Medium', 'High'].includes(updates.priority)) throw new Error('Invalid task priority.');
  if (updates.dueDate !== undefined && (!Number.isFinite(updates.dueDate) || updates.dueDate <= 0)) throw new Error('Choose a valid task deadline.');
  if (updates.assignedToId !== undefined) await validateAssignee(identity, updates.assignedToId);

  const now = Date.now();
  const statusChanged = !!updates.status && updates.status !== task.status;
  const updated: Task = {
    ...task,
    ...updates,
    ...(statusChanged && updates.status === 'completed' ? { completedAt: now, completedBy: identity.uid } : {}),
    ...(statusChanged && updates.status === 'pending' ? { completedAt: null, completedBy: null } : {}),
    ...(updates.title ? { title: updates.title.trim() } : {}),
    ...(updates.assignedTo ? { assignedTo: updates.assignedTo.trim() } : {}),
    agencyId: task.agencyId,
    studentId: task.studentId,
    id: task.id,
    updatedAt: now,
  };
  await dbOps.save('tasks', updated);
  if (statusChanged) {
    const completed = updated.status === 'completed';
    await recordTaskActivity(
      identity,
      updated,
      completed ? 'task_completed' : 'task_reopened',
      completed ? 'Task completed' : 'Task reopened',
      `"${updated.title}" was marked ${completed ? 'complete' : 'pending'}.`,
    );
  }
  return updated;
}

export async function deleteTask(identity: TrustedIdentity | null, id: string): Promise<void> {
  if (!identity) throw new Error('Task deletion requires an active agency account.');
  const task = await dbOps.getById<Task>('tasks', id);
  if (!task || !canDeleteTask(task, identity)) throw new Error('Task deletion is unavailable for the active account.');
  await dbOps.delete('tasks', id);
}
