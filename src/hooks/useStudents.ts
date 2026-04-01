"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Student, Activity, Task } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Hook to manage Student dossiers.
 * Implements Production Schema and Automated Activity/Task Generation for Milestones.
 */
export function useStudents() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();

  const { data: students = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const data = await dbOps.getAll<Student>('students');
      return data.sort((a, b) => b.updatedAt - a.updatedAt);
    },
  });

  const addStudentMutation = useMutation({
    mutationFn: async (studentData: Omit<Student, 'id' | 'updatedAt' | 'createdAt' | 'stage'>) => {
      const now = Date.now();
      const newStudent: Student = {
        ...studentData,
        id: crypto.randomUUID(),
        stage: studentData.status,
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('students', newStudent);
      
      // Auto-Activity: Student Created (Deterministic)
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newStudent.id,
        type: 'status_change',
        title: 'Dossier Initialized',
        description: `Student record established by ${profile?.name || 'Authorized Personnel'}. Registry node active.`,
        createdBy: profile?.uid || 'System',
        createdAt: now
      };
      await dbOps.save('activities', activity);

      return newStudent;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
  });

  const updateStudentMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Student> }) => {
      const existing = await dbOps.getById<Student>('students', id);
      if (!existing) throw new Error('Student dossier not identified in registry.');
      
      const now = Date.now();
      const stageUpdate = updates.status ? { stage: updates.status } : {};
      
      const updated = { 
        ...existing, 
        ...updates, 
        ...stageUpdate,
        updatedAt: now 
      };
      await dbOps.save('students', updated);

      // Workflow Automation: Milestone Activities (Deterministic)
      if (updates.status && updates.status !== existing.status) {
        const activity: Activity = {
          id: crypto.randomUUID(),
          studentId: id,
          type: 'status_change',
          title: 'Status Protocol Updated',
          description: `Recruitment stage transitioned from ${existing.status} to ${updates.status}.`,
          createdBy: profile?.uid || 'System',
          createdAt: now
        };
        await dbOps.save('activities', activity);

        // Rule-Based Task Generation
        // Trigger: Status Change -> Action: Create Task
        let automatedTask: Partial<Task> | null = null;

        if (updates.status === 'Applied') {
          automatedTask = {
            title: "Audit Academic Documents",
            priority: 'medium',
            dueDate: now + (2 * 24 * 60 * 60 * 1000) // 2 days
          };
        } else if (updates.status === 'Accepted') {
          automatedTask = {
            title: "Verify Proof of Funds Coverage",
            priority: 'high',
            dueDate: now + (3 * 24 * 60 * 60 * 1000) // 3 days
          };
        } else if (updates.status === 'Enrolled') {
          automatedTask = {
            title: "Initiate CAS Issuance Protocol",
            priority: 'high',
            dueDate: now + (1 * 24 * 60 * 60 * 1000) // 1 day
          };
        }

        if (automatedTask) {
          const newTask: Task = {
            id: crypto.randomUUID(),
            studentId: id,
            title: automatedTask.title!,
            assignedTo: existing.counselorName || 'Unassigned',
            priority: automatedTask.priority || 'medium',
            status: 'pending',
            dueDate: automatedTask.dueDate!,
            createdAt: now,
            updatedAt: now,
          };
          await dbOps.save('tasks', newTask);

          // Log the automated task creation
          const taskActivity: Activity = {
            id: crypto.randomUUID(),
            studentId: id,
            type: 'task_created',
            title: 'Automated Directive Initialized',
            description: `Trigger: ${updates.status} milestone achieved. Protocol: ${newTask.title}.`,
            createdBy: 'System Automation',
            createdAt: now + 1 // Slight offset for sorting
          };
          await dbOps.save('activities', taskActivity);
        }
      }

      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  const deleteStudentMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('students', id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });

  return {
    students,
    loading,
    addStudent: addStudentMutation.mutateAsync,
    updateStudent: (id: string, updates: Partial<Student>) => updateStudentMutation.mutateAsync({ id, updates }),
    deleteStudent: deleteStudentMutation.mutateAsync,
    refresh,
  };
}
