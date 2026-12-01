"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { createInvoice, deleteInvoice, listInvoices, updateInvoice, type InvoiceCreationInput, type InvoiceUpdateInput } from '@/services/invoice-service';

export function useInvoices(studentId?: string) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();

  const { data: invoices = [], isLoading: loading, error, refetch: refresh } = useQuery({
    queryKey: ['invoices', trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, studentId],
    queryFn: () => listInvoices(trustedIdentity, studentId),
    enabled: !!trustedIdentity,
  });

  const addInvoiceMutation = useMutation({
    mutationFn: (invoiceData: InvoiceCreationInput) => createInvoice(trustedIdentity, invoiceData),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateInvoiceMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: InvoiceUpdateInput }) => updateInvoice(trustedIdentity, id, updates),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['invoices'] }),
  });

  const deleteInvoiceMutation = useMutation({
    mutationFn: (id: string) => deleteInvoice(trustedIdentity, id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['invoices'] }),
  });

  return {
    invoices,
    loading,
    error,
    addInvoice: addInvoiceMutation.mutateAsync,
    updateInvoice: (id: string, updates: InvoiceUpdateInput) => updateInvoiceMutation.mutateAsync({ id, updates }),
    deleteInvoice: deleteInvoiceMutation.mutateAsync,
    refresh,
  };
}
