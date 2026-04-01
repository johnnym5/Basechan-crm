
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Student, Activity } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';

/**
 * Hook to manage Student dossiers.
 * Implements Production Schema and Automated Activity Generation for Milestones.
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
        assignedTo: studentData.assignedTo || studentData.counselorId,
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('students', newStudent);
      
      const activity: Activity = {
        id: crypto.randomUUID(),
        studentId: newStudent.id,
        type: 'note',
        title: 'Dossier Initialized',
        description: `Student record established by ${profile?.name || 'Authorized Personnel'}. Registry node active.`,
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

      // Workflow Automation: Milestone Activities
      const activitiesToLog: Activity[] = [];

      // 1. Pipeline Status Change
      if (updates.status && updates.status !== existing.status) {
        activitiesToLog.push({
          id: crypto.randomUUID(),
          studentId: id,
          type: 'status_change',
          title: 'Status Protocol Updated',
          description: `Recruitment stage transitioned from ${existing.status} to ${updates.status}.`,
          createdBy: profile?.name || 'System',
          createdAt: now
        });
      }

      // 2. POF Compliance Milestone
      if (updates.pofStatus && updates.pofStatus !== existing.pofStatus) {
        activitiesToLog.push({
          id: crypto.randomUUID(),
          studentId: id,
          type: 'status_change',
          title: 'Compliance Milestone',
          description: `Proof of Funds (POF) dossier updated to: ${updates.pofStatus}.`,
          createdBy: profile?.name || 'System',
          createdAt: now
        });
      }

      // 3. Visa Milestones (CAS / Decision)
      if (updates.casStatus && updates.casStatus !== existing.casStatus) {
        activitiesToLog.push({
          id: crypto.randomUUID(),
          studentId: id,
          type: 'status_change',
          title: 'Visa Protocol: CAS Update',
          description: `Confirmation of Acceptance for Studies (CAS) status: ${updates.casStatus}.`,
          createdBy: profile?.name || 'System',
          createdAt: now
        });
      }

      if (updates.visaDecision && updates.visaDecision !== existing.visaDecision) {
        activitiesToLog.push({
          id: crypto.randomUUID(),
          studentId: id,
          type: 'status_change',
          title: 'Visa Protocol: Decision Logged',
          description: `Final embassy decision recorded as: ${updates.visaDecision}.`,
          createdBy: profile?.name || 'System',
          createdAt: now
        });
      }

      // Save all generated activities
      for (const act of activitiesToLog) {
        await dbOps.save('activities', act);
      }

      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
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
