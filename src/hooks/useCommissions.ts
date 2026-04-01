"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { CommissionRule, CommissionRecord, Payment, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Commission & Payout Engine
 * Manages the clinical financial relationship between the agency and recruitment partners.
 */
export function useCommissions(agentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  // 1. Commission Rules (Registry of Agreements)
  const { data: rules = [], isLoading: rulesLoading } = useQuery({
    queryKey: ['commissionRules'],
    queryFn: async () => {
      return dbOps.getAll<CommissionRule>('commissionRules');
    },
  });

  // 2. Commission Records (Instances of Earnings)
  const { data: records = [], isLoading: recordsLoading } = useQuery({
    queryKey: ['commissionRecords', agentId],
    queryFn: async () => {
      const all = await dbOps.getAll<CommissionRecord>('commissionRecords');
      if (agentId) {
        return all.filter(r => r.agentId === agentId).sort((a, b) => b.createdAt - a.createdAt);
      }
      return all.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  // 3. Payments (Registry of Transmissions)
  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      return dbOps.getAll<Payment>('payments');
    },
  });

  const addRule = useMutation({
    mutationFn: async (rule: Omit<CommissionRule, 'id'>) => {
      const newRule = { ...rule, id: crypto.randomUUID() };
      await dbOps.save('commissionRules', newRule);
      return newRule;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['commissionRules'] }),
  });

  const addRecord = useMutation({
    mutationFn: async (record: Omit<CommissionRecord, 'id' | 'createdAt' | 'status'>) => {
      const newRecord: CommissionRecord = {
        ...record,
        id: crypto.randomUUID(),
        status: 'Pending',
        createdAt: Date.now(),
      };
      await dbOps.save('commissionRecords', newRecord);
      return newRecord;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['commissionRecords'] }),
  });

  const updateRecordStatus = useMutation({
    mutationFn: async ({ id, status, reference }: { id: string; status: CommissionRecord['status']; reference?: string }) => {
      const existing = await dbOps.getById<CommissionRecord>('commissionRecords', id);
      if (!existing) throw new Error('Commission node not found.');
      
      const updates: Partial<CommissionRecord> = { 
        status, 
        approvedBy: status === 'Approved' ? profile?.name : existing.approvedBy,
        paidAt: status === 'Paid' ? Date.now() : existing.paidAt,
        payoutReference: reference || existing.payoutReference
      };

      const updated = { ...existing, ...updates };
      await dbOps.save('commissionRecords', updated);

      if (status === 'Paid') {
        const payment: Payment = {
          id: crypto.randomUUID(),
          commissionRecordId: id,
          amount: existing.amount,
          paymentMethod: 'Bank Transfer',
          paymentDate: Date.now(),
          reference: reference || 'N/A',
          status: 'Completed'
        };
        await dbOps.save('payments', payment);
      }

      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissionRecords'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });

  return {
    rules,
    records,
    payments,
    loading: rulesLoading || recordsLoading || paymentsLoading,
    addRule: addRule.mutateAsync,
    addRecord: addRecord.mutateAsync,
    updateRecordStatus: updateRecordStatus.mutateAsync,
  };
}
