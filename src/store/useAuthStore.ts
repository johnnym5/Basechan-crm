
import { create } from 'zustand';
import { UserProfile } from '@/lib/types';

interface AuthState {
  profile: UserProfile | null;
  isLoading: boolean;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

/**
 * Antigravity Auth Store
 * Centralized Zustand node for identity tracking.
 */
export const useAuthStore = create<AuthState>((set) => ({
  profile: null,
  isLoading: true,
  setProfile: (profile) => set({ profile, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => {
    localStorage.removeItem('basechan_session_uid');
    localStorage.removeItem('basechan_agency_id');
    set({ profile: null, isLoading: false });
  },
}));
