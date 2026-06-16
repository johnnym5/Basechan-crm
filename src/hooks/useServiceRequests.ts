"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { 
  ServiceRequest, 
  AccommodationRequest, 
  TravelRequest, 
  VisaRequest,
  Activity 
} from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Student Services Engine
 * Manages logistical requests: Accommodation, Travel, and Visa Guidance.
 */
export function useServiceRequests(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: requests = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['serviceRequests', studentId],
    queryFn: async () => {
      const all = await dbOps.getAll<ServiceRequest>('serviceRequests');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(r => r.studentId === studentId);
      }
      return filtered.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  const addRequestMutation = useMutation({
    mutationFn: async (requestData: any) => {
      const now = Date.now();
      const id = crypto.randomUUID();
      const newRequest = {
        ...requestData,
        id,
        status: 'New',
        createdAt: now,
        updatedAt: now,
      };
      
      await dbOps.save('serviceRequests', newRequest);

      // Log Activity: Service Node Initialized
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newRequest.studentId,
        type: 'status_change',
        title: `${newRequest.type} Request Initiated`,
        description: `Student submitted a request for ${newRequest.type.toLowerCase()} assistance. Request recorded.`,
        createdBy: profile?.name || 'Student',
        createdAt: now
      };
      await dbOps.save('activities', activity);

      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<ServiceRequest> }) => {
      const existing = await dbOps.getById<ServiceRequest>('serviceRequests', id);
      if (!existing) throw new Error('Request node not found.');
      const updated = { ...existing, ...updates, updatedAt: Date.now() };
      await dbOps.save('serviceRequests', updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
    },
  });

  const deleteRequestMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('serviceRequests', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceRequests'] });
    },
  });

  return {
    requests,
    loading,
    addRequest: addRequestMutation.mutateAsync,
    updateRequest: (id: string, updates: Partial<ServiceRequest>) => updateRequestMutation.mutateAsync({ id, updates }),
    deleteRequest: deleteRequestMutation.mutateAsync,
    refresh,
  };
}
