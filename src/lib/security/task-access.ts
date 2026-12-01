import type { Task, UserRole } from '@/lib/types';
import type { TrustedIdentity } from './auth-claims';
import { canReadStudent } from './student-access';

const agencyWideTaskRoles: UserRole[] = ['admin', 'superadmin', 'counselor', 'operations'];
const taskCreatorRoles: UserRole[] = [...agencyWideTaskRoles, 'agent', 'sub-agent'];
const taskDeleteRoles: UserRole[] = ['admin', 'superadmin', 'operations'];

export function canReadTask(task: Task, identity: TrustedIdentity, studentAgencyId?: string, studentAssignedAgentId?: string, studentUserId?: string, parentId?: string): boolean {
  if (task.agencyId !== identity.agencyId) return false;
  if (agencyWideTaskRoles.includes(identity.role)) return true;
  if (identity.role === 'agent' || identity.role === 'sub-agent') {
    if (task.assignedToId === identity.uid) {
      return studentAgencyId === undefined || studentAgencyId === identity.agencyId;
    }
    return studentAgencyId === identity.agencyId && studentAssignedAgentId === identity.uid;
  }
  if (identity.role === 'student') return studentAgencyId === identity.agencyId && studentUserId === identity.uid;
  if (identity.role === 'parent') return studentAgencyId === identity.agencyId && parentId === identity.uid;
  return false;
}

export function canCreateTask(identity: TrustedIdentity): boolean {
  return taskCreatorRoles.includes(identity.role);
}

export function canDeleteTask(task: Task, identity: TrustedIdentity): boolean {
  return task.agencyId === identity.agencyId && taskDeleteRoles.includes(identity.role);
}

export function canUpdateTask(task: Task, identity: TrustedIdentity, studentAgencyId?: string, studentAssignedAgentId?: string, studentUserId?: string, parentId?: string): boolean {
  if (!canReadTask(task, identity, studentAgencyId, studentAssignedAgentId, studentUserId, parentId)) return false;
  return taskCreatorRoles.includes(identity.role) || identity.role === 'student' || identity.role === 'parent';
}

export function canAssignTaskToStudent(student: Parameters<typeof canReadStudent>[0], identity: TrustedIdentity): boolean {
  return canReadStudent(student, identity);
}
