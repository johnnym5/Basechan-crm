"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Task } from '@/lib/types';

export function useTasks(studentId?: string) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const allTasks = await dbOps.getAll<Task>('tasks');
      let filtered = allTasks;
      if (studentId) {
        filtered = allTasks.filter(t => t.studentId === studentId);
      }
      setTasks(filtered.sort((a, b) => a.dueDate - b.dueDate));
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskData: Omit<Task, 'id' | 'updatedAt' | 'status'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      status: 'Pending',
      updatedAt: Date.now(),
    };

    setTasks(prev => [...prev, newTask].sort((a, b) => a.dueDate - b.dueDate));
    await dbOps.save('tasks', newTask);
    return newTask;
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const existing = await dbOps.getById<Task>('tasks', id);
    if (!existing) return;

    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    setTasks(prev => prev.map(t => t.id === id ? updated : t));
    await dbOps.save('tasks', updated);
  };

  const deleteTask = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    await dbOps.delete('tasks', id);
  };

  const toggleTaskStatus = async (id: string) => {
    const existing = await dbOps.getById<Task>('tasks', id);
    if (!existing) return;
    const newStatus = existing.status === 'Pending' ? 'Completed' : 'Pending';
    await updateTask(id, { status: newStatus });
  };

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    refresh: fetchTasks,
  };
}
