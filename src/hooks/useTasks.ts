"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Task, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

export function useTasks(studentId?: string) {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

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
    mutationFn: async (taskData: Omit<Task, 'id' | 'updatedAt' | 'createdAt' | 'status'>) => {
      const now = Date.now();
      const newTask: Task = {
        ...taskData,
        id: crypto.randomUUID(),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('tasks', newTask);

      // Auto-Activity: Task Created (Deterministic)
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newTask.studentId,
        type: 'task_created',
        title: 'New Operational Task',
        description: `Assigned task: "${newTask.title}" to ${newTask.assignedTo}.`,
        createdBy: profile?.uid || 'System',
        createdAt: now
      };
      await dbOps.save('activities', activity);

      return newTask;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('tasks', id);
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
