import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { dbOps } from '@/lib/db';
import { db } from '@/lib/firebase';
import type { Activity, DocumentRequest, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import { canReadStudent, canUpdateStudent } from '@/lib/security/student-access';

const requestCreationRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'counselor', 'operations']);
const requestDeleteRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin']);
const staffRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'counselor', 'operations', 'finance', 'accountant', 'agent', 'sub-agent']);
const statuses = new Set<DocumentRequest['status']>(['Pending', 'Submitted', 'Received', 'Overdue']);

export type DocumentRequestCreationInput = Pick<DocumentRequest, 'studentId' | 'documentType' | 'dueDate'>;

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function normalizeRequest(id: string, data: Record<string, unknown>): DocumentRequest {
  return {
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    studentId: typeof data.studentId === 'string' ? data.studentId : '',
    documentType: typeof data.documentType === 'string' ? data.documentType : '',
    dueDate: toMillis(data.dueDate),
    status: statuses.has(data.status as DocumentRequest['status']) ? data.status as DocumentRequest['status'] : 'Pending',
    requestedBy: typeof data.requestedBy === 'string' ? data.requestedBy : '',
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  };
}

function canReadRequest(request: DocumentRequest, student: Student | undefined, identity: TrustedIdentity): boolean {
  return request.agencyId === identity.agencyId
    && !!student
    && student.id === request.studentId
    && canReadStudent(student, identity);
}

export async function listDocumentRequests(identity: TrustedIdentity | null, studentId?: string): Promise<DocumentRequest[]> {
  if (!identity) return [];
  const students = await dbOps.getAll<Student>('students');
  const accessibleStudents = students.filter((student) => canReadStudent(student, identity)
    && (!studentId || student.id === studentId));
  if (studentId && accessibleStudents.length === 0) return [];

  const studentById = new Map(accessibleStudents.map((student) => [student.id, student]));
  const local = await dbOps.getAll<DocumentRequest>('documentRequests');
  const merged = new Map(local
    .filter((request) => canReadRequest(request, studentById.get(request.studentId), identity))
    .map((request) => [request.id, request]));

  if (typeof navigator === 'undefined' || !navigator.onLine) {
    return [...merged.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  try {
    for (const student of accessibleStudents) {
      const snapshot = await getDocs(query(
        collection(db, 'documentRequests'),
        where('agencyId', '==', identity.agencyId),
        where('studentId', '==', student.id),
      ));
      for (const item of snapshot.docs) {
        const request = normalizeRequest(item.id, item.data());
        if (!canReadRequest(request, student, identity)) continue;
        const cached = merged.get(request.id);
        const remoteUpdatedAt = request.updatedAt || request.createdAt;
        if (!cached || remoteUpdatedAt >= (cached.updatedAt || cached.createdAt)) {
          await dbOps.save('documentRequests', request, true);
          merged.set(request.id, request);
        }
      }
    }
  } catch (error) {
    console.info('Using locally available document requests:', error);
  }
  return [...merged.values()].sort((a, b) => b.createdAt - a.createdAt);
}

async function getOwnedRequest(identity: TrustedIdentity, id: string): Promise<{ request: DocumentRequest; student: Student }> {
  const request = await dbOps.getById<DocumentRequest>('documentRequests', id);
  if (!request || request.agencyId !== identity.agencyId) throw new Error('Document request is unavailable to this account.');
  const student = await dbOps.getById<Student>('students', request.studentId);
  if (!student || !canReadRequest(request, student, identity)) throw new Error('Document request is unavailable to this account.');
  return { request, student };
}

export async function createDocumentRequest(
  identity: TrustedIdentity | null,
  input: DocumentRequestCreationInput,
): Promise<DocumentRequest> {
  if (!identity || !requestCreationRoles.has(identity.role)) throw new Error('Document request creation is unavailable to this account.');
  const documentType = input.documentType.trim();
  if (!documentType) throw new Error('Document type is required.');
  if (!Number.isFinite(input.dueDate) || input.dueDate <= 0) throw new Error('A valid due date is required.');
  const student = await dbOps.getById<Student>('students', input.studentId);
  if (!student || !canReadStudent(student, identity)) throw new Error('The linked student is unavailable to this account.');

  const now = Date.now();
  const request: DocumentRequest = {
    id: crypto.randomUUID(),
    agencyId: identity.agencyId,
    studentId: student.id,
    documentType,
    dueDate: input.dueDate,
    status: 'Pending',
    requestedBy: identity.uid,
    createdAt: now,
    updatedAt: now,
  };
  await dbOps.save('documentRequests', request);

  const activity: Activity = {
    id: crypto.randomUUID(),
    agencyId: identity.agencyId,
    studentId: student.id,
    type: 'note',
    title: 'Document Requested',
    description: `Requested ${documentType}. Due ${new Date(input.dueDate).toLocaleDateString()}.`,
    createdBy: identity.uid,
    createdAt: now,
  };
  try {
    await dbOps.save('activities', activity);
  } catch (error) {
    console.warn('Document request saved, but its activity entry could not be recorded:', error);
  }
  return request;
}

export async function updateDocumentRequest(
  identity: TrustedIdentity | null,
  id: string,
  updates: Partial<Pick<DocumentRequest, 'status'>>,
): Promise<DocumentRequest> {
  if (!identity) throw new Error('Document request updates require an active agency account.');
  if (!updates.status || Object.keys(updates).some((key) => key !== 'status')) throw new Error('Only a valid request status can be updated.');
  if (!statuses.has(updates.status)) throw new Error('Invalid document request status.');
  const { request, student } = await getOwnedRequest(identity, id);

  if (identity.role === 'student' || identity.role === 'parent') {
    if (updates.status !== 'Submitted' || (identity.role === 'student' && student.userId !== identity.uid)
      || (identity.role === 'parent' && student.parentId !== identity.uid)
      || !['Pending', 'Overdue'].includes(request.status)) {
      throw new Error('Students and parents can only mark their linked request as submitted.');
    }
  } else if (!staffRoles.has(identity.role) || !canUpdateStudent(student, identity)) {
    throw new Error('Document request updates are unavailable to this account.');
  }

  const updated = { ...request, status: updates.status, updatedAt: Date.now() };
  await dbOps.save('documentRequests', updated);
  return updated;
}

export async function deleteDocumentRequest(identity: TrustedIdentity | null, id: string): Promise<void> {
  if (!identity || !requestDeleteRoles.has(identity.role)) throw new Error('Only an agency administrator can delete document requests.');
  await getOwnedRequest(identity, id);
  await dbOps.delete('documentRequests', id);
}
