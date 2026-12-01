import { dbOps } from '@/lib/db';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import type { CounsellingSession } from '@/lib/counselling/types';
import { canCreateCounsellingSession, canDeleteCounsellingSession, canReadCounsellingSession, canReadCounsellingStudent, canUpdateCounsellingSession } from '@/lib/security/counselling-access';

const broadReadRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'counselor', 'operations']);

function normalizeSession(id: string, data: Record<string, unknown>): CounsellingSession {
  const millis = (value: unknown) => value instanceof Timestamp
    ? value.toMillis()
    : typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return {
    ...data,
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    studentId: typeof data.studentId === 'string' ? data.studentId : '',
    studentName: typeof data.studentName === 'string' ? data.studentName : '',
    counselorId: typeof data.counselorId === 'string' ? data.counselorId : '',
    date: typeof data.date === 'string' ? data.date : '',
    time: typeof data.time === 'string' ? data.time : '',
    status: data.status === 'completed' || data.status === 'no-show' || data.status === 'cancelled' ? data.status : 'scheduled',
    topic: typeof data.topic === 'string' ? data.topic : '',
    createdAt: millis(data.createdAt),
    updatedAt: millis(data.updatedAt) || millis(data.createdAt),
  } as CounsellingSession;
}

export type CounsellingSessionInput = Omit<CounsellingSession, 'id' | 'agencyId' | 'createdAt' | 'updatedAt'>;

export async function listCounsellingSessions(identity: TrustedIdentity | null): Promise<CounsellingSession[]> {
  if (!identity) return [];
  const [sessions, students] = await Promise.all([
    dbOps.getAll<CounsellingSession>('counsellingSessions'),
    dbOps.getAll<Student>('students'),
  ]);
  const studentById = new Map(students.map((student) => [student.id, student]));
  const accessibleStudents = students.filter((student) => canReadCounsellingStudent(student, identity));
  const merged = new Map(sessions
    .filter((session) => canReadCounsellingSession(session, studentById.get(session.studentId), identity))
    .map((session) => [session.id, session]));

  if (typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const snapshots = broadReadRoles.has(identity.role)
        ? [await getDocs(query(collection(db, 'counsellingSessions'), where('agencyId', '==', identity.agencyId)))]
        : await Promise.all(accessibleStudents.map((student) => getDocs(query(
          collection(db, 'counsellingSessions'),
          where('studentId', '==', student.id),
          where('agencyId', '==', identity.agencyId),
        ))));
      for (const snapshot of snapshots) {
        for (const document of snapshot.docs) {
          const remote = normalizeSession(document.id, document.data());
          if (!canReadCounsellingSession(remote, studentById.get(remote.studentId), identity)) continue;
          const local = merged.get(remote.id);
          if (!local || (remote.updatedAt || remote.createdAt) >= (local.updatedAt || local.createdAt)) {
            await dbOps.save('counsellingSessions', remote, true);
            merged.set(remote.id, remote);
          }
        }
      }
    } catch (error) {
      console.info('Using locally available counselling sessions:', error);
    }
  }

  return [...merged.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export async function listStudentCounsellingSessions(studentId: string, identity: TrustedIdentity | null): Promise<CounsellingSession[]> {
  if (!identity || !studentId) return [];
  const student = await dbOps.getById<Student>('students', studentId);
  if (!student || !canReadCounsellingStudent(student, identity)) return [];
  const sessions = await dbOps.getAllFromIndex<CounsellingSession>('counsellingSessions', 'studentId', studentId);
  return sessions.filter((session) => canReadCounsellingSession(session, student, identity))
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function createCounsellingSession(identity: TrustedIdentity | null, input: CounsellingSessionInput): Promise<CounsellingSession> {
  if (!identity) throw new Error('Booking requires an active agency account.');
  if (!input.studentId) throw new Error('A linked student record is required to book a session.');
  const student = await dbOps.getById<Student>('students', input.studentId);
  if (!student || !canCreateCounsellingSession(student, identity)) {
    throw new Error('The linked student is unavailable to the active account.');
  }
  const dateParts = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(input.date);
  const dateValue = dateParts
    ? new Date(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3]))
    : new Date(Number.NaN);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!dateParts || Number.isNaN(dateValue.getTime())
    || dateValue.getFullYear() !== Number(dateParts[1])
    || dateValue.getMonth() !== Number(dateParts[2]) - 1
    || dateValue.getDate() !== Number(dateParts[3]) || dateValue < today) {
    throw new Error('Choose a valid future date for the counselling session.');
  }
  const counselorId = input.counselorId.trim();
  const topic = input.topic.trim();
  if (!counselorId || !input.time.trim()) throw new Error('A counselor and session time are required.');
  if (!topic || topic.length > 200) throw new Error('Session topic is required and must be 200 characters or fewer.');
  const now = Date.now();
  const session: CounsellingSession = {
    studentId: student.id,
    leadId: student.id,
    studentName: student.name,
    counselorId,
    counselorName: input.counselorName?.trim() || '',
    date: input.date,
    time: input.time.trim(),
    status: 'scheduled',
    topic,
    outcomeNotes: '',
    agencyId: identity.agencyId,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  await dbOps.save('counsellingSessions', session);
  return session;
}

export async function updateCounsellingSession(
  identity: TrustedIdentity | null,
  id: string,
  status: CounsellingSession['status'],
  notes?: string,
): Promise<CounsellingSession> {
  if (!identity) throw new Error('Session updates require an active agency account.');
  const session = await dbOps.getById<CounsellingSession>('counsellingSessions', id);
  const student = session ? await dbOps.getById<Student>('students', session.studentId) : undefined;
  if (!session || !canUpdateCounsellingSession(session, student, identity)) throw new Error('Session is unavailable to the active account.');
  if (!['scheduled', 'completed', 'no-show', 'cancelled'].includes(status)) throw new Error('Select a valid session status.');
  if (notes !== undefined && notes.length > 5000) throw new Error('Outcome notes must be 5,000 characters or fewer.');
  const updated: CounsellingSession = {
    ...session,
    status,
    ...(notes !== undefined ? { outcomeNotes: notes } : {}),
    updatedAt: Date.now(),
  };
  await dbOps.save('counsellingSessions', updated);
  return updated;
}

export async function deleteCounsellingSession(identity: TrustedIdentity | null, id: string): Promise<void> {
  if (!identity) throw new Error('Session deletion requires an active agency account.');
  const session = await dbOps.getById<CounsellingSession>('counsellingSessions', id);
  if (!session || !canDeleteCounsellingSession(session, identity)) throw new Error('Session deletion is unavailable to the active account.');
  await dbOps.delete('counsellingSessions', id);
}
