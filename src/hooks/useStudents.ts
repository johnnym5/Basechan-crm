"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Student, Activity, Task, Notice } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Hook to manage Student Profiles.
 * Implements Production Schema and Automated Activity/Task/Notice Generation for Milestones.
 * Hardened to log all metadata changes as deterministic activities.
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
        title: 'Profile Initialized',
        description: `Student record established by ${profile?.name || 'Authorized Personnel'}. Registry record active.`,
        createdBy: profile?.name || 'System',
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
      if (!existing) throw new Error('Student Profile not identified in registry.');
      
      const now = Date.now();
      const stageUpdate = updates.status ? { stage: updates.status } : {};
      
      // Detect specific clinical changes for Activity Logging
      const changedFields: string[] = [];
      if (updates.name && updates.name !== existing.name) changedFields.push('Name');
      if (updates.email && updates.email !== existing.email) changedFields.push('Email');
      if (updates.phone && updates.phone !== existing.phone) changedFields.push('Phone');
      if (updates.university && updates.university !== existing.university) changedFields.push('University');
      if (updates.program && updates.program !== existing.program) changedFields.push('Program');

      const updated = { 
        ...existing, 
        ...updates, 
        ...stageUpdate,
        updatedAt: now 
      };
      await dbOps.save('students', updated);

      // Workflow Automation: Milestone Activities & Notices
      if (updates.status && updates.status !== existing.status) {
        const activity: Activity = {
          id: crypto.randomUUID(),
          studentId: id,
          type: 'status_change',
          title: 'Status Protocol Updated',
          description: `Recruitment stage transitioned from ${existing.status} to ${updates.status}.`,
          createdBy: profile?.name || 'System',
          createdAt: now
        };
        await dbOps.save('activities', activity);

        // Rule-Based Task & Notice Generation (Intelligence Engine)
        let automatedTask: Partial<Task> | null = null;
        let milestoneNotice: Partial<Notice> | null = null;

        if (updates.status === 'Applied') {
          automatedTask = { title: "Audit Academic Documents", priority: 'Medium', dueDate: now + (2 * 24 * 60 * 60 * 1000) };
        } else if (updates.status === 'Accepted') {
          automatedTask = { title: "Verify Proof of Funds Coverage", priority: 'High', dueDate: now + (3 * 24 * 60 * 60 * 1000) };
          milestoneNotice = { 
            title: "Offer Received!", 
            content: `Congratulations ${existing.name}! An academic offer has been recorded. Please check your applications for details.`,
            type: 'info',
            target: 'student'
          };
        } else if (updates.status === 'Enrolled') {
          automatedTask = { title: "Initiate CAS Issuance Protocol", priority: 'High', dueDate: now + (1 * 24 * 60 * 60 * 1000) };
          milestoneNotice = { 
            title: "Enrollment Complete", 
            content: `Welcome to the community, ${existing.name}. Your enrollment is finalized. Check your inbox for orientation materials.`,
            type: 'info',
            target: 'student'
          };
        }

        if (automatedTask) {
          const newTask: Task = {
            id: crypto.randomUUID(),
            studentId: id,
            title: automatedTask.title!,
            description: `Automated directive triggered by ${updates.status} milestone.`,
            assignedTo: existing.counselorName || 'Unassigned',
            priority: automatedTask.priority as any,
            status: 'pending',
            dueDate: automatedTask.dueDate!,
            createdAt: now,
            updatedAt: now,
          };
          await dbOps.save('tasks', newTask);
        }

        if (milestoneNotice) {
          const newNotice: Notice = {
            id: crypto.randomUUID(),
            title: milestoneNotice.title!,
            content: milestoneNotice.content!,
            type: milestoneNotice.type as any,
            target: milestoneNotice.target as any,
            author: 'System Intelligence',
            createdAt: now
          };
          await dbOps.save('notices', newNotice);
        }
      } else if (changedFields.length > 0) {
        // Log Clinical Metadata Update
        await dbOps.save('activities', {
          id: crypto.randomUUID(),
          studentId: id,
          type: 'note',
          title: 'Profile Metadata Synchronized',
          description: `Authorized update to clinical fields: ${changedFields.join(', ')}.`,
          createdBy: profile?.name || 'Authorized Personnel',
          createdAt: now
        });
      }

      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['notices'] });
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
