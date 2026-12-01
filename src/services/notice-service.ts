import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { dbOps } from '@/lib/db';
import { db } from '@/lib/firebase';
import type { Notice } from '@/lib/types';
import type { TrustedIdentity } from '@/lib/security/auth-claims';

const manageRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin', 'operations']);
const deleteRoles = new Set<TrustedIdentity['role']>(['admin', 'superadmin']);

export type NoticeInput = Pick<Notice, 'title' | 'content' | 'type' | 'target'>;

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function normalizeNotice(id: string, data: Record<string, unknown>): Notice {
  return {
    id,
    agencyId: typeof data.agencyId === 'string' ? data.agencyId : '',
    ...(typeof data.schoolId === 'string' ? { schoolId: data.schoolId } : {}),
    title: typeof data.title === 'string' ? data.title : '',
    content: typeof data.content === 'string' ? data.content : '',
    type: data.type === 'warning' || data.type === 'critical' ? data.type : 'info',
    target: data.target === 'staff' || data.target === 'student' || data.target === 'parent' ? data.target : 'all',
    author: typeof data.author === 'string' ? data.author : '',
    createdAt: toMillis(data.createdAt),
    ...(data.readAt !== undefined ? { readAt: toMillis(data.readAt) } : {}),
  };
}

function matchesAudience(notice: Notice, role: TrustedIdentity['role']): boolean {
  if (role === 'student') return notice.target === 'all' || notice.target === 'student';
  if (role === 'parent') return notice.target === 'all' || notice.target === 'parent';
  return notice.target === 'all' || notice.target === 'staff';
}

export async function listNotices(identity: TrustedIdentity | null): Promise<Notice[]> {
  if (!identity) return [];

  const cached = (await dbOps.getAll<Notice>('notices'))
    .filter((notice) => notice.agencyId === identity.agencyId && matchesAudience(notice, identity.role));
  const notices = new Map(cached.map((notice) => [notice.id, notice]));

  if (typeof navigator === 'undefined' || !navigator.onLine) {
    return [...notices.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  try {
    const snapshot = await getDocs(query(collection(db, 'notices'), where('agencyId', '==', identity.agencyId)));
    for (const document of snapshot.docs) {
      const remote = normalizeNotice(document.id, document.data());
      if (remote.agencyId !== identity.agencyId || !matchesAudience(remote, identity.role)) continue;
      await dbOps.save('notices', remote, true);
      notices.set(remote.id, remote);
    }
  } catch (error) {
    console.info('Using locally available agency notices:', error);
  }

  return [...notices.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export async function createNotice(identity: TrustedIdentity | null, input: NoticeInput): Promise<Notice> {
  if (!identity || !manageRoles.has(identity.role)) throw new Error('Notice publishing is unavailable to this account.');
  const title = input.title.trim();
  const content = input.content.trim();
  if (!title || title.length > 160 || !content || content.length > 5000) {
    throw new Error('Notice title and content are required and must be within the allowed length.');
  }
  if (!['info', 'warning', 'critical'].includes(input.type) || !['all', 'staff', 'student', 'parent'].includes(input.target)) {
    throw new Error('Select a valid notice type and audience.');
  }

  const notice: Notice = {
    id: crypto.randomUUID(), agencyId: identity.agencyId, title, content,
    type: input.type, target: input.target, author: identity.uid, createdAt: Date.now(),
  };
  await dbOps.save('notices', notice);
  return notice;
}

export async function deleteNotice(identity: TrustedIdentity | null, id: string): Promise<void> {
  if (!identity || !deleteRoles.has(identity.role)) throw new Error('Only an agency administrator can delete shared notices.');
  const notice = await dbOps.getById<Notice>('notices', id);
  if (!notice || notice.agencyId !== identity.agencyId) throw new Error('Notice is unavailable to this account.');
  await dbOps.delete('notices', id);
}
