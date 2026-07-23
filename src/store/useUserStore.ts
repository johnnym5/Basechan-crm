import { create } from 'zustand';
import { produce } from 'immer';

export type UserRole = 'Super Admin' | 'Agent' | 'Manager' | 'Counselor';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string;
}

interface UserState {
  users: UserProfile[];
  addUser: (user: Omit<UserProfile, 'id'>) => void;
  updateUser: (userId: string, updates: Partial<Omit<UserProfile, 'id'>>) => void;
  deleteUser: (userId: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  users: [
    { id: 'user-1', firstName: 'Admin', lastName: 'User', email: 'admin@basechan.com', role: 'Super Admin', isActive: true },
    { id: 'user-2', firstName: 'John', lastName: 'Doe', email: 'john.doe@basechan.com', role: 'Agent', isActive: true },
    { id: 'user-3', firstName: 'Jane', lastName: 'Smith', email: 'jane.smith@basechan.com', role: 'Counselor', isActive: false },
  ],

  addUser: (newUser) => set(produce((state: UserState) => {
    state.users.unshift({ ...newUser, id: `user-${Date.now()}` });
  })),

  updateUser: (userId, updates) => set(produce((state: UserState) => {
    const userIndex = state.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      state.users[userIndex] = { ...state.users[userIndex], ...updates };
    }
  })),

  deleteUser: (userId) => set(produce((state: UserState) => {
    state.users = state.users.filter(u => u.id !== userId);
  })),
}));