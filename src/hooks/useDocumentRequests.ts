"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import {
  createDocumentRequest,
  deleteDocumentRequest,
  listDocumentRequests,
  updateDocumentRequest,
  type DocumentRequestCreationInput,
} from '@/services/document-request-service';
import type { DocumentRequest } from '@/lib/types';

export function useDocumentRequests(studentId?: string) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const queryKey = ['documentRequests', trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, studentId];

  const { data: requests = [], isLoading: loading, error, refetch: refresh } = useQuery({
    queryKey,
    queryFn: () => listDocumentRequests(trustedIdentity, studentId),
    enabled: !!trustedIdentity,
  });

  const addRequestMutation = useMutation({
    mutationFn: (input: DocumentRequestCreationInput) => createDocumentRequest(trustedIdentity, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentRequests'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Pick<DocumentRequest, 'status'>> }) => updateDocumentRequest(trustedIdentity, id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documentRequests'] }),
  });

  const deleteRequestMutation = useMutation({
    mutationFn: (id: string) => deleteDocumentRequest(trustedIdentity, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['documentRequests'] }),
  });

  return {
    requests,
    loading,
    error,
    addRequest: addRequestMutation.mutateAsync,
    updateRequest: (id: string, updates: Partial<Pick<DocumentRequest, 'status'>>) => updateRequestMutation.mutateAsync({ id, updates }),
    deleteRequest: deleteRequestMutation.mutateAsync,
    refresh,
  };
}
