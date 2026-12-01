"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Task } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { createTask, deleteTask, listTasks, updateTask, type TaskCreationInput } from '@/services/task-service';

export function useTasks(studentId?: string) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();

  const { data: tasks = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['tasks', trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, studentId],
    queryFn: () => listTasks(trustedIdentity, studentId),
    enabled: !!trustedIdentity,
  });

  const addTaskMutation = useMutation({
    mutationFn: (taskData: TaskCreationInput) => createTask(trustedIdentity, taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      return updateTask(trustedIdentity, id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteTask(trustedIdentity, id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  return {
    tasks,
    loading,
    addTask: addTaskMutation.mutateAsync,
    updateTask: (id: string, updates: Partial<Task>) => updateTaskMutation.mutateAsync({ id, updates }),
    deleteTask: deleteTaskMutation.mutateAsync,
    refresh,
  };
}
