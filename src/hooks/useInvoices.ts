"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Invoice, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

export function useInvoices(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: invoices = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['invoices', studentId],
    queryFn: async () => {
      const all = await dbOps.getAll<Invoice>('invoices');
      let filtered = all;
      if (studentId) {
        filtered = all.filter(i => i.studentId === studentId);
      }
      return filtered.sort((a, b) => b.createdAt - a.createdAt);
    },
  });

  const addInvoiceMutation = useMutation({
    mutationFn: async (invoiceData: Omit<Invoice, 'id' | 'updatedAt' | 'createdAt' | 'paidAmount'>) => {
      const now = Date.now();
      const newInvoice: Invoice = {
        ...invoiceData,
        id: crypto.randomUUID(),
        paidAmount: 0,
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('invoices', newInvoice);

      // Automated Activity: Financial Voucher Initialized
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newInvoice.studentId,
        type: 'status_change',
        title: 'Financial Voucher Generated',
        description: `New invoice for ${newInvoice.type} initialized. Magnitude: ${newInvoice.currency}${newInvoice.amount.toLocaleString()}.`,
        createdBy: profile?.name || 'System',
        createdAt: now
      };
      await dbOps.save('activities', activity);

      return newInvoice;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Invoice> }) => {
      const existing = await dbOps.getById<Invoice>('invoices', id);
      if (!existing) throw new Error('Invoice not found');
      const updated = { ...existing, ...updates, updatedAt: Date.now() };
      await dbOps.save('invoices', updated);
      return updated;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });

  const deleteInvoiceMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('invoices', id);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });

  return {
    invoices,
    loading,
    addInvoice: addInvoiceMutation.mutateAsync,
    updateInvoice: (id: string, updates: Partial<Invoice>) => updateInvoiceMutation.mutateAsync({ id, updates }),
    deleteInvoice: deleteInvoiceMutation.mutateAsync,
    refresh,
  };
}
