"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { createActivity, listActivities, type ActivityInput } from '@/services/activity-service';

export function useActivities(studentId?: string) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const queryKey = ['activities', trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, studentId];

  const { data: activities = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey,
    queryFn: () => listActivities(trustedIdentity, studentId),
    enabled: !!trustedIdentity,
  });

  const logActivityMutation = useMutation({
    mutationFn: (input: ActivityInput) => createActivity(trustedIdentity, input),
    onSuccess: (activity) => {
      queryClient.setQueryData(queryKey, (current: typeof activities = []) => [activity, ...current]);
      void queryClient.invalidateQueries({ queryKey: ['activities', trustedIdentity?.uid, trustedIdentity?.agencyId] });
    },
  });

  return {
    activities,
    loading,
    logActivity: logActivityMutation.mutateAsync,
    refresh,
  };
}
