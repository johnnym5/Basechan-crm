"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import type { AgencySettings } from '@/lib/types';
import { getAgencySettings, updateAgencySettings } from '@/services/agency-settings-service';

export function useSettings() {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const queryKey = ['settings', trustedIdentity?.agencyId];

  const { data: settings, isLoading: loading } = useQuery({
    queryKey,
    queryFn: () => getAgencySettings(trustedIdentity),
    enabled: !!trustedIdentity,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (updates: Partial<AgencySettings>) => updateAgencySettings(trustedIdentity, updates),
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(queryKey, updatedSettings);
      void queryClient.invalidateQueries({ queryKey: ['settings', trustedIdentity?.agencyId] });
    },
  });

  return {
    settings,
    loading,
    updateSettings: updateSettingsMutation.mutateAsync,
    pipelineStages: settings?.pipelineStages || ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'],
  };
}
