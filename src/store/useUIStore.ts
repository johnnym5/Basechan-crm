
import { create } from 'zustand';

interface UIState {
  isSidebarOpen: boolean;
  activeModule: string;
  theme: 'light' | 'dark' | 'amoled';
  toggleSidebar: () => void;
  setModule: (module: string) => void;
  setTheme: (theme: 'light' | 'dark' | 'amoled') => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  activeModule: 'dashboard',
  theme: 'light',
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setModule: (module) => set({ activeModule: module }),
  setTheme: (theme) => set({ theme }),
}));
