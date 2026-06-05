"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Lead, Activity, Notice } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Lead Management Engine
 * Handles pre-qualification ingestion and the clinical conversion path.
 */
export function useLeads() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: leads = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['leads'],
    queryFn: async () => {
      const data = await dbOps.getAll<Lead>('leads');
      return data.sort((a, b) => b.updatedAt - a.updatedAt);
    },
  });

  const addLeadMutation = useMutation({
    mutationFn: async (leadData: Omit<Lead, 'id' | 'updatedAt' | 'createdAt'>) => {
      const now = Date.now();
      const newLead: Lead = {
        ...leadData,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('leads', newLead);

      // TRIGGER GLOBAL MISSION-CRITICAL ALERT FOR STAFF
      // Using a deterministic title 'New Lead Captured' to trigger the large overlay
      const newNotice: Notice = {
        id: crypto.randomUUID(),
        title: 'New Lead Captured',
        content: `Candidate ${newLead.name} has entered the funnel via ${newLead.source}. Urgent audit required.`,
        type: 'warning',
        target: 'staff',
        author: 'Registry Monitor',
        createdAt: now
      };
      await dbOps.save('notices', newNotice);

      return newLead;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    },
  });

  const updateLeadMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Lead> }) => {
      const existing = await dbOps.getById<Lead>('leads', id);
      if (!existing) throw new Error('Lead node not found.');
      const updated = { ...existing, ...updates, updatedAt: Date.now() };
      await dbOps.save('leads', updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  const deleteLeadMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('leads', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });

  return {
    leads,
    loading,
    addLead: addLeadMutation.mutateAsync,
    updateLead: (id: string, updates: Partial<Lead>) => updateLeadMutation.mutateAsync({ id, updates }),
    deleteLead: deleteLeadMutation.mutateAsync,
    refresh,
  };
}
