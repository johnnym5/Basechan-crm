
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Activity, ActivityType } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

export function useActivities(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: activities = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['activities', studentId],
    queryFn: async () => {
      const all = await dbOps.getAll<Activity>('activities');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(a => a.studentId === studentId);
      }
      return filtered.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  const logActivityMutation = useMutation({
    mutationFn: async (activityData: { type: ActivityType; title: string; description: string; studentId: string }) => {
      const newActivity: Activity = {
        id: crypto.randomUUID(),
        studentId: activityData.studentId,
        type: activityData.type,
        title: activityData.title,
        description: activityData.description,
        createdBy: profile?.name || 'System',
        createdAt: Date.now(),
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
