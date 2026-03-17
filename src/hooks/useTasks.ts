"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Task } from '@/lib/types';

export function useTasks(studentId?: string) {
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['tasks', studentId],
    queryFn: async () => {
      const allTasks = await dbOps.getAll<Task>('tasks');
      let filtered = allTasks;
      if (studentId) {
        filtered = allTasks.filter(t => t.studentId === studentId);
      }
      return filtered.sort((a, b) => a.dueDate - b.dueDate);
    },
  });

  const addTaskMutation = useMutation({
    mutationFn: async (taskData: Omit<Task, 'id' | 'updatedAt' | 'status' | 'priority'> & { priority?: Task['priority'] }) => {
      const now = Date.now();
      const newTask: Task = {
        priority: 'Medium',
        ...taskData,
        id: crypto.randomUUID(),
        status: 'Pending',
        updatedAt: now,
      } as Task;
      await dbOps.save('tasks', newTask);
      return newTask;
    },
    onMutate: async (newTaskData) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      // Optimistically update all relevant query keys
      const now = Date.now();
      const optimisticTask: Task = {
        priority: 'Medium',
        ...newTaskData,
        id: crypto.randomUUID(),
        status: 'Pending',
        updatedAt: now,
      } as Task;

      queryClient.setQueryData<Task[]>(['tasks', undefined], (old) => 
        [...(old || []), optimisticTask].sort((a, b) => a.dueDate - b.dueDate)
      );
      if (studentId === newTaskData.studentId) {
        queryClient.setQueryData<Task[]>(['tasks', studentId], (old) => 
          [...(old || []), optimisticTask].sort((a, b) => a.dueDate - b.dueDate)
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      const existing = await dbOps.getById<Task>('tasks', id);
      if (!existing) throw new Error('Task not found');
      const updated = { ...existing, ...updates, updatedAt: Date.now() };
      await dbOps.save('tasks', updated);
      return updated;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('tasks', id);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const toggleTaskStatus = async (id: string) => {
    const existing = await dbOps.getById<Task>('tasks', id);
    if (!existing) return;
    const newStatus = existing.status === 'Pending' ? 'Completed' : 'Pending';
    return updateTaskMutation.mutateAsync({ id, updates: { status: newStatus } });
  };

  return {
    tasks,
    loading,
    addTask: addTaskMutation.mutateAsync,
    updateTask: (id: string, updates: Partial<Task>) => updateTaskMutation.mutateAsync({ id, updates }),
    deleteTask: deleteTaskMutation.mutateAsync,
    toggleTaskStatus,
    refresh,
  };
}
