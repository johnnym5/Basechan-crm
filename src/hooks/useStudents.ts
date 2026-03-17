"use client";

import { useState, useEffect, useCallback } from 'react';
import { dbOps } from '@/lib/db';
import { Student, StudentStatus } from '@/lib/types';

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await dbOps.getAll<Student>('students');
      setStudents(data.sort((a, b) => b.updatedAt - a.updatedAt));
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const addStudent = async (studentData: Omit<Student, 'id' | 'updatedAt'>) => {
    const newStudent: Student = {
      ...studentData,
      id: crypto.randomUUID(),
      updatedAt: Date.now(),
    };

    // Optimistic update
    setStudents(prev => [newStudent, ...prev]);
    await dbOps.save('students', newStudent);
    return newStudent;
  };

  const updateStudent = async (id: string, updates: Partial<Student>) => {
    const existing = await dbOps.getById<Student>('students', id);
    if (!existing) return;

    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    
    // Optimistic update
    setStudents(prev => prev.map(s => s.id === id ? updated : s));
    await dbOps.save('students', updated);
  };

  const deleteStudent = async (id: string) => {
    // Optimistic update
    setStudents(prev => prev.filter(s => s.id !== id));
    await dbOps.delete('students', id);
  };

  return {
    students,
    loading,
    addStudent,
    updateStudent,
    deleteStudent,
    refresh: fetchStudents,
  };
}
