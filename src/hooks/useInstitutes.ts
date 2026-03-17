
"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Institute } from '@/lib/types';

export function useInstitutes() {
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInstitutes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await dbOps.getAll<Institute>('institutes');
      setInstitutes(data.sort((a, b) => b.updatedAt - a.updatedAt));
    } catch (error) {
      console.error('Failed to fetch institutes:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInstitutes();
  }, [fetchInstitutes]);

  const addInstitute = async (instData: Omit<Institute, 'id' | 'updatedAt'>) => {
    const newInst: Institute = {
      ...instData,
      id: crypto.randomUUID(),
      updatedAt: Date.now(),
    };

    setInstitutes(prev => [newInst, ...prev]);
    await dbOps.save('institutes', newInst);
    return newInst;
  };

  const updateInstitute = async (id: string, updates: Partial<Institute>) => {
    const existing = await dbOps.getById<Institute>('institutes', id);
    if (!existing) return;

    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    setInstitutes(prev => prev.map(i => i.id === id ? updated : i));
    await dbOps.save('institutes', updated);
  };

  const deleteInstitute = async (id: string) => {
    setInstitutes(prev => prev.filter(i => i.id !== id));
    await dbOps.delete('institutes', id);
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
