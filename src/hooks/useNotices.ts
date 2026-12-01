"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import type { Notice } from '@/lib/types';
import { createNotice, deleteNotice, listNotices, type NoticeInput } from '@/services/notice-service';

export function useNotices() {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const queryKey = ['notices', trustedIdentity?.agencyId, trustedIdentity?.uid, trustedIdentity?.role];

  const { data: notices = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey,
    queryFn: () => listNotices(trustedIdentity),
    enabled: !!trustedIdentity,
  });

  const addNoticeMutation = useMutation({
    mutationFn: (input: NoticeInput) => createNotice(trustedIdentity, input),
    onSuccess: (notice: Notice) => {
      queryClient.setQueryData<Notice[]>(queryKey, (current = []) => [notice, ...current.filter((item) => item.id !== notice.id)]);
      void queryClient.invalidateQueries({ queryKey: ['notices', trustedIdentity?.agencyId] });
    },
  });

  const deleteNoticeMutation = useMutation({
    mutationFn: (id: string) => deleteNotice(trustedIdentity, id),
    onSuccess: (_result, id) => {
      queryClient.setQueryData<Notice[]>(queryKey, (current = []) => current.filter((item) => item.id !== id));
      void queryClient.invalidateQueries({ queryKey: ['notices', trustedIdentity?.agencyId] });
    },
  });

  return {
    notices,
    loading,
    canManageNotices: trustedIdentity?.role === 'admin' || trustedIdentity?.role === 'superadmin' || trustedIdentity?.role === 'operations',
    canDeleteNotices: trustedIdentity?.role === 'admin' || trustedIdentity?.role === 'superadmin',
    addNotice: addNoticeMutation.mutateAsync,
    deleteNotice: deleteNoticeMutation.mutateAsync,
    refresh,
  };
}
