
'use server';
/**
 * @fileOverview Admissions CRM Service Node.
 * 
 * Manages the transition of leads into students and their progress 
 * through the admissions pipeline.
 */

import { BaseService } from './baseService';
import { Student, StudentStatus } from '@/lib/types';

class AdmissionService extends BaseService<Student> {
  constructor() {
    super('students');
  }

  /**
   * Transitions a student to a new pipeline stage.
   */
  async updatePipelineStage(studentId: string, status: StudentStatus, sortOrder?: number) {
    const student = await this.getById(studentId);
    if (!student) throw new Error('Student profile not found.');

    const updated: Partial<Student> = {
      status,
      updatedAt: Date.now(),
      ...(sortOrder !== undefined && { sortOrder })
    };

    await this.save({ ...student, ...updated } as Student);
  }

  /**
   * Gets all students active in the admissions pipeline.
   */
  async getPipelineStudents(): Promise<Student[]> {
    const all = await this.getAll();
    // Exclude withdrawn if desired, but keep the rest
    return all.filter(s => s.status !== 'Withdrawn').sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }
}

export const admissionService = new AdmissionService();
