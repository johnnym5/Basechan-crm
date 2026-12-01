"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import type { CommissionRecord } from '@/lib/types';
import {
  createCommissionRecord,
  createCommissionRule,
  deleteCommissionRecord,
  listCommissions,
  updateCommissionRecord,
  type CommissionRecordInput,
  type CommissionRecordUpdate,
  type CommissionRuleInput,
} from '@/services/commission-service';

export function useCommissions(agentId?: string) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const queryKey = ['commissions', trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, agentId];

  const { data, isLoading: loading, error, refetch: refresh } = useQuery({
    queryKey,
    queryFn: () => listCommissions(trustedIdentity, agentId),
    enabled: !!trustedIdentity,
  });

  const addRuleMutation = useMutation({
    mutationFn: (input: CommissionRuleInput) => createCommissionRule(trustedIdentity, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['commissions'] }),
  });

  const addRecordMutation = useMutation({
    mutationFn: (input: CommissionRecordInput) => createCommissionRecord(trustedIdentity, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['commissions'] }),
  });

  const updateRecordMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: CommissionRecordUpdate }) => updateCommissionRecord(trustedIdentity, id, updates),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['commissions'] }),
  });

  const deleteRecordMutation = useMutation({
    mutationFn: (id: string) => deleteCommissionRecord(trustedIdentity, id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['commissions'] }),
  });

  return {
    rules: data?.rules || [],
    records: data?.records || [],
    loading,
    error,
    refresh,
    addRule: addRuleMutation.mutateAsync,
    addRecord: addRecordMutation.mutateAsync,
    updateRecordStatus: ({ id, status, reference }: { id: string; status: CommissionRecord['status']; reference?: string }) => updateRecordMutation.mutateAsync({
      id,
      updates: { status, ...(reference !== undefined ? { payoutReference: reference } : {}) },
    }),
    deleteRecord: deleteRecordMutation.mutateAsync,
  };
}
