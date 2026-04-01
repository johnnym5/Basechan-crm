
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Student, Task } from '@/lib/types';
import { sanitizeString } from '@/lib/utils';
import { logSystemAction } from '@/lib/logger';

export function useStudents() {
  const queryClient = useQueryClient();

  const { data: students = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const data = await dbOps.getAll<Student>('students');
      return data.sort((a, b) => b.updatedAt - a.updatedAt);
    },
  });

  const addStudentMutation = useMutation({
    mutationFn: async (studentData: Omit<Student, 'id' | 'updatedAt' | 'createdAt'>) => {
      const now = Date.now();
      const sanitized: any = {};
      Object.keys(studentData).forEach(key => {
        const val = (studentData as any)[key];
        sanitized[key] = typeof val === 'string' ? sanitizeString(val) : val;
      });

      const newStudent: Student = {
        ...sanitized,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('students', newStudent);
      
      await logSystemAction(
        "New Dossier Initialized",
        `Student ${newStudent.name} added to registry at stage: ${newStudent.status}`,
        "Personnel Terminal"
      );

      return newStudent;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });

  const updateStudentMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Student> }) => {
      const existing = await dbOps.getById<Student>('students', id);
      if (!existing) throw new Error('Student not found');
      
      const sanitizedUpdates: any = {};
      Object.keys(updates).forEach(key => {
        const val = (updates as any)[key];
        sanitizedUpdates[key] = typeof val === 'string' ? sanitizeString(val) : val;
      });

      const updated = { ...existing, ...sanitizedUpdates, updatedAt: Date.now() };
      await dbOps.save('students', updated);

      // Workflow Automation: Trigger tasks based on status transitions
      if (updates.status && updates.status !== existing.status) {
        await logSystemAction(
          "Dossier Transition",
          `Student ${existing.name} moved from ${existing.status} to ${updates.status}`,
          "Agency Terminal"
        );

        // Rules-based Automated Tasks
        let automatedTask: Partial<Task> | null = null;
        if (updates.status === 'Applied') {
          automatedTask = { title: 'Audit Academic Credentials', priority: 'Medium' };
        } else if (updates.status === 'Accepted') {
          automatedTask = { title: 'Initialize Visa Milestone Protocol', priority: 'High' };
        } else if (updates.status === 'Enrolled') {
          automatedTask = { title: 'Finalize Agency Service Voucher', priority: 'Medium' };
        }

        if (automatedTask) {
          const newTask: Task = {
            id: crypto.randomUUID(),
            studentId: id,
            title: `[AUTO] ${automatedTask.title}`,
            dueDate: Date.now() + (3 * 24 * 60 * 60 * 1000), // 3 days lead time
            assignedTo: "Automated System",
            status: 'Pending',
            priority: automatedTask.priority || 'Medium',
            updatedAt: Date.now()
          };
          await dbOps.save('tasks', newTask);
          await logSystemAction("Workflow Trigger", `Automated task created for ${existing.name}: ${newTask.title}`, "System");
        }
      }

      return updated;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  const deleteStudentMutation = useMutation({
    mutationFn: async (id: string) => {
      const existing = await dbOps.getById<Student>('students', id);
      await dbOps.delete('students', id);
      
      if (existing) {
        await logSystemAction(
          "Dossier Purged",
          `Student record for ${existing.name} was permanently removed`,
          "Personnel Terminal",
          'critical'
        );
      }
    },
    onSettled: () => {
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
