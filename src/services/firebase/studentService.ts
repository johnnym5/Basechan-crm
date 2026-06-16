
import { BaseService } from './baseService';
import { Student } from '@/lib/types';

/**
 * Clinical Student SIS Module
 * Manages core student Profiles and academic routing.
 */
class StudentService extends BaseService<Student> {
  constructor() {
    super('students');
  }

  async promoteToEnrolled(studentId: string) {
    const student = await this.getById(studentId);
    if (!student) return;

    const updated = {
      ...student,
      status: 'Enrolled' as const,
      updatedAt: Date.now()
    };
    
    await this.save(updated);
  }
}

export const studentService = new StudentService();
