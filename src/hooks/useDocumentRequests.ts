
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { DocumentRequest, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Document Request Engine
 * Manages targeted credential requests from counselors to students.
 */
export function useDocumentRequests(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: requests = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['documentRequests', studentId],
    queryFn: async () => {
      const all = await dbOps.getAll<DocumentRequest>('documentRequests');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(r => r.studentId === studentId);
      }
      return filtered.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  const addRequestMutation = useMutation({
    mutationFn: async (requestData: Omit<DocumentRequest, 'id' | 'createdAt' | 'status'>) => {
      const now = Date.now();
      const newRequest: DocumentRequest = {
        ...requestData,
        id: crypto.randomUUID(),
        status: 'Pending',
        createdAt: now,
      };
      await dbOps.save('documentRequests', newRequest);

      // Log Activity: Request Initialized
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newRequest.studentId,
        type: 'note',
        title: 'Document Requested',
        description: `New request initialized: ${newRequest.documentType}. Due: ${new Date(newRequest.dueDate).toLocaleDateString()}`,
        createdBy: profile?.name || 'System',
        createdAt: now
      };
      await dbOps.save('activities', activity);

      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentRequests'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<DocumentRequest> }) => {
      const existing = await dbOps.getById<DocumentRequest>('documentRequests', id);
      if (!existing) throw new Error('Request node not found.');
      const updated = { ...existing, ...updates };
      await dbOps.save('documentRequests', updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentRequests'] });
    },
  });

  const deleteRequestMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('documentRequests', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentRequests'] });
    },
  });

  return {
    requests,
    loading,
    addRequest: addRequestMutation.mutateAsync,
    updateRequest: (id: string, updates: Partial<DocumentRequest>) => updateRequestMutation.mutateAsync({ id, updates }),
    deleteRequest: deleteRequestMutation.mutateAsync,
    refresh,
  };
}
