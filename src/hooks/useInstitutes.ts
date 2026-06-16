"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { School } from '@/lib/types';

/**
 * Hook to manage the Schools registry.
 * Strictly synchronized with the authorized Firestore 'schools' collection.
 * AI functionality is decommissioned.
 */
export function useInstitutes() {
  const [institutes, setInstitutes] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInstitutes = useCallback(async () => {
    setLoading(true);
    try {
      // Direct pull from IndexedDB (synced with Firestore schools collection)
      const data = await dbOps.getAll<School>('schools');
      setInstitutes(data.sort((a, b) => (b.lastUpdated || 0) - (a.lastUpdated || 0)));
    } catch (error) {
      console.error('[Registry Error] Failed to access schools Profile:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstitutes();
  }, [fetchInstitutes]);

  const addInstitute = async (instData: Omit<School, 'id' | 'lastUpdated'>) => {
    const newInst: School = {
      ...instData,
      id: crypto.randomUUID(),
      lastUpdated: Date.now(),
      updatedAt: Date.now(),
    };

    setInstitutes(prev => [newInst, ...prev]);
    await dbOps.save('schools', newInst, false);
    return newInst;
  };

  const updateInstitute = async (id: string, updates: Partial<School>) => {
    const existing = await dbOps.getById<School>('schools', id);
    if (!existing) return;

    const updated = { ...existing, ...updates, lastUpdated: Date.now(), updatedAt: Date.now() };
    setInstitutes(prev => prev.map(i => i.id === id ? updated : i));
    await dbOps.save('schools', updated, false);
  };

  const deleteInstitute = async (id: string) => {
    setInstitutes(prev => prev.filter(i => i.id !== id));
    await dbOps.delete('schools', id, false);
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
