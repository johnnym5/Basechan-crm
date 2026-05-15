"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Activity, ActivityType } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Activity Timeline Engine
 * Manages both manual interaction logs and automated system events.
 */
export function useActivities(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: activities = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['activities', studentId],
    queryFn: async () => {
      // Optimized Index-based Fetching
      const data = studentId 
        ? await dbOps.getAllFromIndex<Activity>('activities', 'studentId', studentId)
        : await dbOps.getAll<Activity>('activities');
      
      return data.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  const logActivityMutation = useMutation({
    mutationFn: async (activityData: { type: ActivityType; title: string; description: string; studentId: string }) => {
      const now = Date.now();
      const newActivity: Activity = {
        id: crypto.randomUUID(),
        studentId: activityData.studentId,
        type: activityData.type,
        title: activityData.title,
        description: activityData.description,
        createdBy: profile?.name || 'System',
        createdAt: now,
      };
      await dbOps.save('activities', newActivity);
      return newActivity;
    },
    onSuccess: () => {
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
