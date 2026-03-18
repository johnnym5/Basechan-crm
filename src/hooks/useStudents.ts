
"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dbOps } from '@/lib/db';
import { Student } from '@/lib/types';
import { sanitizeString } from '@/lib/utils';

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
      return newStudent;
    },
    onMutate: async (newStudentData) => {
      await queryClient.cancelQueries({ queryKey: ['students'] });
      const previousStudents = queryClient.getQueryData<Student[]>(['students']);
      
      const now = Date.now();
      const optimisticStudent: Student = {
        ...newStudentData,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      } as Student;

      queryClient.setQueryData<Student[]>(['students'], (old) => [optimisticStudent, ...(old || [])]);
      return { previousStudents };
    },
    onError: (err, newStudent, context) => {
      if (context?.previousStudents) {
        queryClient.setQueryData(['students'], context.previousStudents);
      }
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
      return updated;
    },
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: ['students'] });
      const previousStudents = queryClient.getQueryData<Student[]>(['students']);
      
      queryClient.setQueryData<Student[]>(['students'], (old) => 
        (old || []).map(s => s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s)
      );
      
      return { previousStudents };
    },
    onError: (err, variables, context) => {
      if (context?.previousStudents) {
        queryClient.setQueryData(['students'], context.previousStudents);
      }
    },
  });

  const deleteStudentMutation = useMutation({
    mutationFn: async (id: string) => {
      await dbOps.delete('students', id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['students'] });
      const previousStudents = queryClient.getQueryData<Student[]>(['students']);
      
      queryClient.setQueryData<Student[]>(['students'], (old) => 
        (old || []).filter(s => s.id !== id)
      );
      
      return { previousStudents };
    },
    onError: (err, id, context) => {
      if (context?.previousStudents) {
        queryClient.setQueryData(['students'], context.previousStudents);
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
