import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Notice } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const db = vi.hoisted(() => ({ getAll: vi.fn(), getById: vi.fn(), save: vi.fn(), delete: vi.fn() }));
const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db: unknown, path: string) => path),
  where: vi.fn((field: string, operator: string, value: string) => ({ field, operator, value })),
  query: vi.fn((...constraints: unknown[]) => constraints),
  getDocs: vi.fn(),
  Timestamp: class MockTimestamp { constructor(private readonly ms: number) {} toMillis() { return this.ms; } },
}));

vi.mock('@/lib/db', () => ({ dbOps: db }));
vi.mock('@/lib/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => firestore);

import { createNotice, deleteNotice, listNotices } from './notice-service';

const identity = (role: TrustedIdentity['role'], uid = 'user-a', agencyId = 'agency-a'): TrustedIdentity => ({ uid, role, agencyId, active: true });
const notice: Notice = {
  id: 'notice-a', agencyId: 'agency-a', title: 'Update', content: 'Hello', type: 'info',
  target: 'staff', author: 'admin-a', createdAt: 20,
};

describe('notice service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('crypto', { randomUUID: () => 'new-notice' });
    db.getAll.mockResolvedValue([notice, { ...notice, id: 'foreign', agencyId: 'agency-b' }]);
    db.getById.mockImplementation(async (_store: string, id: string) => id === notice.id ? notice : undefined);
    db.save.mockResolvedValue(undefined);
    db.delete.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue({ docs: [] });
  });

  it('does not read notices without trusted identity and scopes local and remote reads by agency', async () => {
    await expect(listNotices(null)).resolves.toEqual([]);
    expect(db.getAll).not.toHaveBeenCalled();

    await expect(listNotices(identity('counselor'))).resolves.toEqual([notice]);
    expect(firestore.where).toHaveBeenCalledWith('agencyId', '==', 'agency-a');
    expect(firestore.collection).toHaveBeenCalledWith({}, 'notices');
  });

  it('filters target audience for students and parents', async () => {
    db.getAll.mockResolvedValue([
      notice,
      { ...notice, id: 'all', target: 'all' },
      { ...notice, id: 'parent', target: 'parent' },
    ]);
    vi.stubGlobal('navigator', { onLine: false });

    await expect(listNotices(identity('student'))).resolves.toEqual([{ ...notice, id: 'all', target: 'all' }]);
    await expect(listNotices(identity('parent'))).resolves.toEqual([
      { ...notice, id: 'all', target: 'all' }, { ...notice, id: 'parent', target: 'parent' },
    ]);
  });

  it('stamps trusted author and agency and limits creation to operations/admin roles', async () => {
    const created = await createNotice(identity('operations', 'ops-a'), {
      title: '  Update ', content: ' Hello ', type: 'info', target: 'all',
    });
    expect(created).toMatchObject({ id: 'new-notice', agencyId: 'agency-a', author: 'ops-a', title: 'Update', content: 'Hello' });
    expect(db.save).toHaveBeenCalledWith('notices', created);
    await expect(createNotice(identity('finance'), { title: 'x', content: 'y', type: 'info', target: 'all' })).rejects.toThrow(/unavailable/i);
  });

  it('allows only same-agency admins to delete shared notices', async () => {
    await expect(deleteNotice(identity('counselor'), notice.id)).rejects.toThrow(/administrator/i);
    await expect(deleteNotice(identity('admin', 'admin-b', 'agency-b'), notice.id)).rejects.toThrow(/unavailable/i);
    await deleteNotice(identity('admin'), notice.id);
    expect(db.delete).toHaveBeenCalledWith('notices', notice.id);
  });
});
