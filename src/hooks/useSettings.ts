"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { AgencySettings } from '@/lib/types';

/**
 * Hook to manage Global Agency Protocols.
 * Accesses the 'settings' root collection for deterministic configuration.
 */
export function useSettings() {
  const queryClient = useQueryClient();

  const { data: settings, isLoading: loading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const data = await dbOps.getById<AgencySettings>('settings', 'global_config');
      return data || {
        id: 'global_config',
        pipelineStages: ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'],
        customFields: [],
        routingMode: 'manual',
        intakeCapEnabled: false,
        conflictResolutionMode: 'crm-wins',
        immutableLoggingEnabled: false,
        anonymizationDays: 365,
        paymentGateway: 'paystack'
      };
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<AgencySettings>) => {
      const existing = await dbOps.getById<AgencySettings>('settings', 'global_config');
      const updated = {
        ...(existing || { id: 'global_config', pipelineStages: [], customFields: [] }),
        ...updates,
        updatedAt: Date.now()
      };
      await dbOps.save('settings', updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  return {
    settings,
    loading,
    updateSettings: updateSettingsMutation.mutateAsync,
    pipelineStages: settings?.pipelineStages || ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'],
  };
}