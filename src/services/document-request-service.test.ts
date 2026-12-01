import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DocumentRequest, Student } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getById: vi.fn(), save: vi.fn(), delete: vi.fn() }));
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

import { createDocumentRequest, deleteDocumentRequest, listDocumentRequests, updateDocumentRequest } from './document-request-service';

const student: Student = {
  id: 'student-a', agencyId: 'agency-a', assignedAgentId: 'agent-a', userId: 'student-user', parentId: 'parent-user',
  name: 'Ada', email: 'ada@example.test', phone: '', schoolId: '', status: 'Lead', stage: 'Lead', tags: [],
  businessModel: 'B2C', createdAt: 1, updatedAt: 1,
};
const request: DocumentRequest = {
  id: 'request-a', agencyId: 'agency-a', studentId: student.id, documentType: 'Transcript', dueDate: 300,
  status: 'Pending', requestedBy: 'operations-a', createdAt: 10, updatedAt: 10,
};
const identity = (role: TrustedIdentity['role'], uid: string, agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });

describe('document request service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('crypto', { randomUUID: () => 'request-new' });
    db.getAll.mockImplementation(async (store: string) => store === 'students' ? [student] : store === 'documentRequests' ? [request] : []);
    db.getById.mockImplementation(async (store: string, id: string) => store === 'students' && id === student.id ? student : store === 'documentRequests' && id === request.id ? request : undefined);
    db.save.mockResolvedValue(undefined);
    db.delete.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('does not read local or remote requests without trusted identity', async () => {
    await expect(listDocumentRequests(null)).resolves.toEqual([]);
    expect(db.getAll).not.toHaveBeenCalled();
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });

  it('scopes local and remote reads by agency and accessible student', async () => {
    const foreignAgency = { ...request, id: 'foreign-agency', agencyId: 'agency-b' };
    const foreignStudent = { ...request, id: 'foreign-student', studentId: 'student-b' };
    const remote = { ...request, id: 'remote-request', createdAt: 40, updatedAt: 50, dueDate: 900 };
    firestore.getDocs.mockResolvedValue({ docs: [{ id: remote.id, data: () => ({ ...remote, createdAt: new firestore.Timestamp(40), updatedAt: new firestore.Timestamp(50), dueDate: new firestore.Timestamp(900) }) }] });
    db.getAll.mockImplementation(async (store: string) => store === 'students' ? [student] : store === 'documentRequests' ? [request, foreignAgency, foreignStudent] : []);

    const results = await listDocumentRequests(identity('student', 'student-user'), student.id);

    expect(results.map((item) => item.id)).toEqual(['remote-request', 'request-a']);
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', student.id);
    expect(db.save).toHaveBeenCalledWith('documentRequests', expect.objectContaining({ id: remote.id, dueDate: 900 }), true);
  });

  it('uses scoped cached requests offline', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    await expect(listDocumentRequests(identity('admin', 'admin-a'), student.id)).resolves.toEqual([request]);
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });

  it('returns no records when the requested student is not accessible', async () => {
    await expect(listDocumentRequests(identity('agent', 'other-agent'), student.id)).resolves.toEqual([]);
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });

  it('stamps a request and activity from trusted identity, never caller-supplied agency data', async () => {
    const created = await createDocumentRequest(identity('operations', 'ops-a'), {
      studentId: student.id, documentType: 'Passport', dueDate: 500,
    });

    expect(created).toMatchObject({ id: 'request-new', agencyId: 'agency-a', studentId: student.id, requestedBy: 'ops-a', status: 'Pending' });
    expect(db.save).toHaveBeenNthCalledWith(1, 'documentRequests', created);
    expect(db.save).toHaveBeenNthCalledWith(2, 'activities', expect.objectContaining({ agencyId: 'agency-a', studentId: student.id, createdBy: 'ops-a' }));
  });

  it('allows an authorized counselor to request a document for an accessible student', async () => {
    const created = await createDocumentRequest(identity('counselor', 'counselor-a'), {
      studentId: student.id, documentType: 'Transcript', dueDate: 600,
    });

    expect(created).toMatchObject({ agencyId: 'agency-a', studentId: student.id, requestedBy: 'counselor-a' });
    expect(db.save).toHaveBeenCalledWith('documentRequests', created);
  });

  it('restricts creation and validates the linked student and request fields', async () => {
    await expect(createDocumentRequest(identity('finance', 'finance-a'), { studentId: student.id, documentType: 'Passport', dueDate: 500 })).rejects.toThrow(/unavailable/i);
    await expect(createDocumentRequest(identity('operations', 'ops-a'), { studentId: 'student-b', documentType: 'Passport', dueDate: 500 })).rejects.toThrow(/unavailable/i);
    await expect(createDocumentRequest(identity('operations', 'ops-a'), { studentId: student.id, documentType: ' ', dueDate: 500 })).rejects.toThrow(/type/i);
    await expect(createDocumentRequest(identity('operations', 'ops-a'), { studentId: student.id, documentType: 'Passport', dueDate: Number.NaN })).rejects.toThrow(/date/i);
    expect(db.save).not.toHaveBeenCalled();
  });

  it('rejects cross-agency updates and immutable-field changes', async () => {
    await expect(updateDocumentRequest(identity('admin', 'admin-b', 'agency-b'), request.id, { status: 'Received' })).rejects.toThrow(/unavailable/i);
    await expect(updateDocumentRequest(identity('admin', 'admin-a'), request.id, { status: 'Received', studentId: 'student-b' } as never)).rejects.toThrow(/only a valid/i);
    expect(db.save).not.toHaveBeenCalled();
  });

  it('allows linked students to mark their own request submitted but not verified', async () => {
    const submitted = await updateDocumentRequest(identity('student', 'student-user'), request.id, { status: 'Submitted' });
    expect(submitted.status).toBe('Submitted');
    await expect(updateDocumentRequest(identity('student', 'student-user'), request.id, { status: 'Received' })).rejects.toThrow(/only mark.*submitted/i);
    db.getById.mockImplementation(async (store: string, id: string) => store === 'documentRequests' && id === request.id
      ? { ...request, status: 'Received' }
      : store === 'students' && id === student.id ? student : undefined);
    await expect(updateDocumentRequest(identity('student', 'student-user'), request.id, { status: 'Submitted' })).rejects.toThrow(/only mark.*submitted/i);
  });

  it('restricts deletion to same-agency admins', async () => {
    await expect(deleteDocumentRequest(identity('operations', 'ops-a'), request.id)).rejects.toThrow(/administrator/i);
    await expect(deleteDocumentRequest(identity('admin', 'admin-b', 'agency-b'), request.id)).rejects.toThrow(/unavailable/i);
    await deleteDocumentRequest(identity('admin', 'admin-a'), request.id);
    expect(db.delete).toHaveBeenCalledWith('documentRequests', request.id);
  });
});
