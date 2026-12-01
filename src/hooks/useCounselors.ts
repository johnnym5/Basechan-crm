"use client";

import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { dbOps } from '@/lib/db';
import { useAuth } from '@/context/AuthContext';

export interface CounselorRecord {
  id: string;
  agencyId?: string;
  uid?: string;
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  status?: string;
}

const counselorRoles = new Set(['counselor', 'agent', 'sub-agent', 'admin', 'superadmin', 'operations']);

export function getStaffDisplayName(user: CounselorRecord): string {
  return user.name ?? user.fullName ?? (`${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email || 'Unknown');
}

export function getStaffInitials(user: CounselorRecord): string {
  return getStaffDisplayName(user).split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

function isActive(user: CounselorRecord): boolean {
  return user.isActive === true || user.status === 'Active' || user.status === 'active';
}

function normalizeStaff(record: CounselorRecord, agencyId: string): CounselorRecord {
  const id = record.uid || record.id;
  return { ...record, id, uid: record.uid || id, agencyId };
}

export function useCounselors() {
  const { isAdmin, trustedIdentity, profile } = useAuth();
  const [counselors, setCounselors] = useState<CounselorRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const identity = trustedIdentity;
    if (!identity) {
      setCounselors([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    void (async () => {
      try {
        let records: CounselorRecord[];
        if (isAdmin) {
          records = (await dbOps.getAll<CounselorRecord>('users'))
            .filter((user) => user.agencyId === identity.agencyId)
            .map((user) => normalizeStaff(user, identity.agencyId));
          if (typeof navigator !== 'undefined' && navigator.onLine) {
            const snapshot = await getDocs(query(
              collection(db, 'users'),
              where('agencyId', '==', identity.agencyId),
            ));
            records = snapshot.docs.map((item) => normalizeStaff({ ...item.data(), id: item.id } as CounselorRecord, identity.agencyId));
            await Promise.all(records.map((user) => dbOps.save('users', user, true)));
          }
          if (profile?.agencyId === identity.agencyId && !records.some((user) => user.id === identity.uid)) {
            records.push(normalizeStaff({ ...profile, id: profile.uid, isActive: profile.status === 'Active' }, identity.agencyId));
          }
        } else {
          records = profile && profile.agencyId === identity.agencyId
            ? [normalizeStaff({ ...profile, id: profile.uid, isActive: profile.status === 'Active' }, identity.agencyId)]
            : [];
        }
        const eligible = records.filter((user) => isActive(user) && counselorRoles.has((user.role || '').toLowerCase()));
        if (!cancelled) setCounselors(eligible);
      } catch (error) {
        console.warn('Unable to load the agency counselor list:', error);
        if (!cancelled && !isAdmin && profile && profile.agencyId === identity.agencyId) {
          const currentUser = normalizeStaff({ ...profile, id: profile.uid, isActive: profile.status === 'Active' }, identity.agencyId);
          setCounselors(isActive(currentUser) && counselorRoles.has((currentUser.role || '').toLowerCase()) ? [currentUser] : []);
        } else if (!cancelled) setCounselors([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isAdmin, profile, trustedIdentity]);

  return { counselors, isLoading };
}
