import { create } from 'zustand';
import { Student } from '@/types/student';
import { getStudents } from '@/lib/services/leadService';

type StudentState = {
  students: Student[];
  fetchStudents: () => Promise<void>;
  addStudent: (student: Student) => void;
};

export const useStudentStore = create<StudentState>(set => ({
  students: [],
  fetchStudents: async () => {
    const students = await getStudents();
    set({ students });
  },
  addStudent: student => {
    set(state => ({
      students: [student, ...state.students],
    }));
  },
}));