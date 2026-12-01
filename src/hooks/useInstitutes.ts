"use client";

import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, query, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { dbOps } from '@/lib/db';
import { useAuth } from '@/context/AuthContext';
import type { School } from '@/lib/types';
import { canDeleteSchool, canManageSchools, canReadSchool } from '@/lib/security/school-access';

/**
 * Hook to manage the Schools registry.
 * Strictly synchronized with the authorized Firestore 'schools' collection.
 * AI functionality is decommissioned.
 */
export function useInstitutes() {
  const [institutes, setInstitutes] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const { trustedIdentity } = useAuth();

  const fetchInstitutes = useCallback(async () => {
    setLoading(true);
    setInstitutes([]);
    if (!trustedIdentity) {
      setLoading(false);
      return;
    }

    try {
      const cached = (await dbOps.getAll<School>('schools')).filter((school) => canReadSchool(school, trustedIdentity));
      setInstitutes(cached.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)));

      if (typeof navigator === 'undefined' || !navigator.onLine) return;

      const snapshot = await getDocs(query(collection(db, 'schools'), where('agencyId', '==', trustedIdentity.agencyId)));
      const remote = snapshot.docs.map((schoolDoc) => {
        const data = schoolDoc.data() as Record<string, unknown> & { agencyId: string; createdAt?: number | Timestamp; updatedAt?: number | Timestamp };
        return {
          ...data,
          id: schoolDoc.id,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : typeof data.createdAt === 'number' ? data.createdAt : 0,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : typeof data.updatedAt === 'number' ? data.updatedAt : 0,
        } as School;
      }).filter((school) => canReadSchool(school, trustedIdentity));

      for (const school of remote) await dbOps.save('schools', school, true);
      setInstitutes(remote.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)));
    } catch (error) {
      console.warn('[Registry] Using agency-scoped cached institutions after remote read failure:', error);
    } finally {
      setLoading(false);
    }
  }, [trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role]);

  useEffect(() => {
    fetchInstitutes();
  }, [fetchInstitutes]);

  const addInstitute = async (instData: Pick<School, 'name' | 'country' | 'intakeStatus' | 'programmes'> & Partial<Omit<School, 'id' | 'agencyId' | 'name' | 'country' | 'intakeStatus' | 'programmes'>>) => {
    if (!canManageSchools(trustedIdentity)) throw new Error('You do not have permission to add institutions.');
    const identity = trustedIdentity!;
    const now = Date.now();
    const newInst: School = {
      ...instData,
      agencyId: identity.agencyId,
      id: crypto.randomUUID(),
      type: instData.type || 'university',
      level: instData.level || [],
      address: instData.address || '',
      city: instData.city || '',
      state: instData.state || '',
      phone: instData.phone || '',
      email: instData.email || '',
      website: instData.website || '',
      socialLinks: instData.socialLinks || [],
      intakeEvidence: instData.intakeEvidence || [],
      description: instData.description || '',
      logoUrl: instData.logoUrl || '',
      tags: instData.tags || [],
      isVerified: instData.isVerified || false,
      createdBy: identity.uid,
      createdAt: now,
      updatedAt: now,
    };

    await dbOps.save('schools', newInst, false);
    setInstitutes(prev => [newInst, ...prev]);
    return newInst;
  };

  const updateInstitute = async (id: string, updates: Partial<School>) => {
    if (!canManageSchools(trustedIdentity)) throw new Error('You do not have permission to edit institutions.');
    const identity = trustedIdentity!;
    const existing = await dbOps.getById<School>('schools', id);
    if (!existing || !canReadSchool(existing, identity)) throw new Error('Institution not found in your agency registry.');

    const { id: _id, agencyId: _agencyId, createdAt: _createdAt, createdBy: _createdBy, ...safeUpdates } = updates;
    const updated = { ...existing, ...safeUpdates, updatedAt: Date.now() };
    await dbOps.save('schools', updated, false);
    setInstitutes(prev => prev.map(i => i.id === id ? updated : i));
  };

  const deleteInstitute = async (id: string) => {
    if (!trustedIdentity || !['admin', 'superadmin'].includes(trustedIdentity.role)) {
      throw new Error('You do not have permission to delete institutions.');
    }
    const identity = trustedIdentity;
    const existing = await dbOps.getById<School>('schools', id);
    if (!existing || !canDeleteSchool(existing, identity)) throw new Error('Institution not found in your agency registry.');
    await dbOps.delete('schools', id, false);
    setInstitutes(prev => prev.filter(i => i.id !== id));
  };

  return {
    institutes,
    loading,
    addInstitute,
    updateInstitute,
    deleteInstitute,
    refresh: fetchInstitutes,
  };
}
