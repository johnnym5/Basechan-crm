import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { dbOps } from '@/lib/db';
import { db } from '@/lib/firebase';
import type { Activity, ActivityType, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import { canReadStudent, canUpdateStudent } from '@/lib/security/student-access';

const agencyWideRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'counselor', 'operations']);
const createRoles = new Set<TrustedIdentity['role']>([...agencyWideRoles, 'agent', 'sub-agent']);

export interface ActivityInput {
  studentId: string;
  type: ActivityType;
  title: string;
  description: string;
}

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function normalizeActivity(id: string, data: Record<string, unknown>): Activity {
  const types: ActivityType[] = ['call', 'email', 'meeting', 'status_change', 'task_created', 'task_completed', 'task_reopened', 'document_uploaded', 'reenquiry', 'note'];
  return {
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    studentId: typeof data.studentId === 'string' ? data.studentId : '',
    type: types.includes(data.type as ActivityType) ? data.type as ActivityType : 'note',
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : '',
    createdAt: toMillis(data.createdAt),
  };
}

export async function listActivities(identity: TrustedIdentity | null, studentId?: string): Promise<Activity[]> {
  if (!identity) return [];
  const students = (await dbOps.getAll<Student>('students'))
    .filter((student) => canReadStudent(student, identity) && (!studentId || student.id === studentId));
  if (studentId && !students.some((student) => student.id === studentId)) return [];

  const studentIds = new Set(students.map((student) => student.id));
  const local = studentId
    ? await dbOps.getAllFromIndex<Activity>('activities', 'studentId', studentId)
    : await dbOps.getAll<Activity>('activities');
  const activities = new Map(local
    .filter((activity) => activity.agencyId === identity.agencyId && studentIds.has(activity.studentId))
    .map((activity) => [activity.id, activity]));

  if (typeof navigator === 'undefined' || !navigator.onLine) {
    return [...activities.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  try {
    const snapshots = agencyWideRoles.has(identity.role) && !studentId
      ? [await getDocs(query(collection(db, 'activities'), where('agencyId', '==', identity.agencyId)))]
      : await Promise.all([...studentIds].map((id) => getDocs(query(
        collection(db, 'activities'),
        where('studentId', '==', id),
        where('agencyId', '==', identity.agencyId),
      ))));

    for (const snapshot of snapshots) {
      for (const document of snapshot.docs) {
        const remote = normalizeActivity(document.id, document.data());
        if (remote.agencyId !== identity.agencyId || !studentIds.has(remote.studentId)) continue;
        const cached = activities.get(remote.id);
        if (!cached || remote.createdAt >= cached.createdAt) {
          await dbOps.save('activities', remote, true);
          activities.set(remote.id, remote);
        }
      }
    }
  } catch (error) {
    console.info('Using locally available student activity:', error);
  }

  return [...activities.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createActivity(identity: TrustedIdentity | null, input: ActivityInput): Promise<Activity> {
  if (!identity || !createRoles.has(identity.role)) throw new Error('Activity logging is unavailable to this account.');
  const student = await dbOps.getById<Student>('students', input.studentId);
  if (!student || !canUpdateStudent(student, identity)) throw new Error('Student is unavailable to this account.');
  const title = input.title.trim();
  const description = input.description.trim();
  if (!title || title.length > 200 || description.length > 5000) throw new Error('Provide a valid activity title and description.');
  const validTypes: ActivityType[] = ['call', 'email', 'meeting', 'status_change', 'task_created', 'task_completed', 'task_reopened', 'document_uploaded', 'reenquiry', 'note'];
  if (!validTypes.includes(input.type)) throw new Error('Select a valid activity type.');

  const activity: Activity = {
    id: crypto.randomUUID(), agencyId: identity.agencyId, studentId: student.id,
    type: input.type, title, description, createdBy: identity.uid, createdAt: Date.now(),
  };
  await dbOps.save('activities', activity);
  return activity;
}
