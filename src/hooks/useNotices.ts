
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Notice } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

export function useNotices() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: notices = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['notices'],
    queryFn: async () => {
      const all = await dbOps.getAll<Notice>('notices');
      // Filter based on user role (student vs staff)
      const isStudent = profile?.role === 'student';
      return all.filter(n => {
        if (isStudent) return n.target === 'all' || n.target === 'student';
        return n.target === 'all' || n.target === 'staff';
      }).sort((a, b) => b.createdAt - a.createdAt);
    },
    enabled: !!profile,
  });

  const addNoticeMutation = useMutation({
    mutationFn: async (noticeData: Omit<Notice, 'id' | 'createdAt' | 'author'>) => {
      const newNotice: Notice = {
        ...noticeData,
        id: crypto.randomUUID(),
        author: profile?.name || 'Authorized Admin',
        createdAt: Date.now(),
      };
      await dbOps.save('notices', newNotice);
      return newNotice;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    },
  });

  const deleteNoticeMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('notices', id);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    },
  });

  return {
    notices,
    loading,
    addNotice: addNoticeMutation.mutateAsync,
    deleteNotice: deleteNoticeMutation.mutateAsync,
    refresh,
  };
}
