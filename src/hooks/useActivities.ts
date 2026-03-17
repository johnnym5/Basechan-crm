"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Activity } from '@/lib/types';

export function useActivities(studentId?: string) {
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['activities', studentId],
    queryFn: async () => {
      const all = await dbOps.getAll<Activity>('activities');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(a => a.studentId === studentId);
      }
      return filtered.sort((a, b) => b.timestamp - a.timestamp);
    },
  });

  const logActivityMutation = useMutation({
    mutationFn: async (activityData: Omit<Activity, 'id' | 'updatedAt' | 'timestamp'>) => {
      const newActivity: Activity = {
        ...activityData,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        updatedAt: Date.now(),
      };
      await dbOps.save('activities', newActivity);
      return newActivity;
    },
    onMutate: async (newActivityData) => {
      await queryClient.cancelQueries({ queryKey: ['activities'] });
      
      const optimisticActivity: Activity = {
        ...newActivityData,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        updatedAt: Date.now(),
      };

      queryClient.setQueryData<Activity[]>(['activities', undefined], (old) => 
        [optimisticActivity, ...(old || [])].sort((a, b) => b.timestamp - a.timestamp)
      );

      if (studentId === newActivityData.studentId) {
        queryClient.setQueryData<Activity[]>(['activities', studentId], (old) => 
          [optimisticActivity, ...(old || [])].sort((a, b) => b.timestamp - a.timestamp)
        );
      }
      
      return { optimisticActivity };
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  return {
    activities,
    loading,
    logActivity: logActivityMutation.mutateAsync,
    refresh,
  };
}
