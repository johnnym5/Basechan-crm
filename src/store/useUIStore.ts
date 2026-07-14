
import { create } from 'zustand';

interface UIState {
  isSidebarOpen: boolean;
  activeModule: string;
  theme: 'light' | 'dark' | 'amoled';
  activeStudentId: string | null;
  activeBatchAction: 'edit' | 'convert' | 'delete' | null;
  activeAdminSetting: string | null;
  toggleSidebar: () => void;
  setModule: (module: string) => void;
  setTheme: (theme: 'light' | 'dark' | 'amoled') => void;
  openStudentProfile: (id: string) => void;
  closeStudentProfile: () => void;
  openBatchAction: (type: 'edit' | 'convert' | 'delete') => void;
  closeBatchAction: () => void;
  openAdminSetting: (setting: string) => void;
  closeAdminSetting: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  activeModule: 'dashboard',
  theme: 'light',
  activeStudentId: null,
  activeBatchAction: null,
  activeAdminSetting: null,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setModule: (module) => set({ activeModule: module }),
  setTheme: (theme) => set({ theme }),
  openStudentProfile: (id) => set({ activeStudentId: id }),
  closeStudentProfile: () => set({ activeStudentId: null }),
  openBatchAction: (type) => set({ activeBatchAction: type }),
  closeBatchAction: () => set({ activeBatchAction: null }),
  openAdminSetting: (setting) => set({ activeAdminSetting: setting }),
  closeAdminSetting: () => set({ activeAdminSetting: null }),
}));
