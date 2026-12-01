"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import type { Student, Activity, Task, Notice } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { canCreateStudent, canDeleteStudent, canReadStudent, canUpdateStudent, canUpdateStudentProfile } from '@/lib/security/student-access';

/**
 * Hook to manage Student Profiles.
 * Implements Production Schema and Automated Activity/Task/Notice Generation for Milestones.
 * Hardened to log all metadata changes as deterministic activities.
 */
export function useStudents() {
  const queryClient = useQueryClient();
  const { profile, trustedIdentity } = useAuth();

  const { data: students = [], isLoading: loading, refetch: refresh } = useQuery({
    queryKey: ['students', trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role],
    queryFn: async () => {
      if (!trustedIdentity) return [];
      const data = await dbOps.getAll<Student>('students');
      return data.filter((student) => canReadStudent(student, trustedIdentity))
        .sort((a, b) => b.updatedAt - a.updatedAt);
    },
  });

  const addStudentMutation = useMutation({
    mutationFn: async (studentData: Omit<Student, 'id' | 'updatedAt' | 'createdAt' | 'stage'>) => {
      if (!trustedIdentity || !canCreateStudent(trustedIdentity)) {
        throw new Error('Student creation is unavailable for the active account.');
      }
      if (studentData.agencyId && studentData.agencyId !== trustedIdentity.agencyId) {
        throw new Error('Student agency does not match the authenticated account.');
      }
      const now = Date.now();
      const newStudent: Student = {
        ...studentData,
        agencyId: trustedIdentity.agencyId,
        assignedAgentId: trustedIdentity.role === 'agent' || trustedIdentity.role === 'sub-agent'
          ? trustedIdentity.uid
          : studentData.assignedAgentId,
        id: crypto.randomUUID(),
        stage: studentData.status,
        createdAt: now,
        updatedAt: now,
      };
      await dbOps.save('students', newStudent);
      
      // Auto-Activity: Student Created (Deterministic)
      const activity: Activity = {
        id: crypto.randomUUID(),
        agencyId: newStudent.agencyId,
        studentId: newStudent.id,
        type: 'status_change',
        title: 'Profile Initialized',
        description: `Student record established by ${profile?.fullName || 'Authorized Personnel'}. Registry record active.`,
        createdBy: trustedIdentity.uid,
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
      if (!trustedIdentity) throw new Error('Student update requires an active agency account.');
      const existing = await dbOps.getById<Student>('students', id);
      if (!existing) throw new Error('Student Profile not identified in registry.');
      const permitted = trustedIdentity.role === 'student'
        ? canUpdateStudentProfile(existing, trustedIdentity, updates)
        : canUpdateStudent(existing, trustedIdentity);
      if (!permitted) throw new Error('Student is unavailable to the active account.');
      if (updates.agencyId && updates.agencyId !== trustedIdentity.agencyId) {
        throw new Error('Student agency does not match the authenticated account.');
      }
      if (('userId' in updates && updates.userId !== existing.userId)
        || ('parentId' in updates && updates.parentId !== existing.parentId)) {
        throw new Error('Student account links cannot be changed through profile editing.');
      }
      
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
        agencyId: trustedIdentity.agencyId,
        ...stageUpdate,
        updatedAt: now 
      };
      await dbOps.save('students', updated);

      // Workflow Automation: Milestone Activities & Notices
      if (updates.status && updates.status !== existing.status) {
        const activity: Activity = {
          id: crypto.randomUUID(),
          agencyId: existing.agencyId,
          studentId: id,
          type: 'status_change',
          title: 'Status Protocol Updated',
          description: `Recruitment stage transitioned from ${existing.status} to ${updates.status}.`,
          createdBy: trustedIdentity.uid,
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
            agencyId: existing.agencyId,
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
            agencyId: existing.agencyId,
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
        try {
          await dbOps.save('activities', {
            id: crypto.randomUUID(),
            agencyId: existing.agencyId,
            studentId: id,
            type: 'note',
            title: 'Profile Metadata Synchronized',
            description: `Authorized update to profile fields: ${changedFields.join(', ')}.`,
            createdBy: trustedIdentity.uid,
            createdAt: now
          });
        } catch (error) {
          console.warn('Student profile saved, but the activity log could not be written:', error);
        }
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
      if (!trustedIdentity) throw new Error('Student deletion requires an active agency account.');
      const existing = await dbOps.getById<Student>('students', id);
      if (!existing || !canDeleteStudent(existing, trustedIdentity)) {
        throw new Error('Student deletion is unavailable for the active account.');
      }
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
