
import { create } from 'zustand';

type ModalType =
  | 'student-profile'
  | 'convert-lead'
  | 'confirm-delete'
  | 'assign-leads'
  | 'add-lead'
  | 'admin-setting'
  | 'add-application'
  | 'edit-application'
  | 'lead-profile'
  | 'schema-config'
  | 'create-lead'
  | 'standard-setting'
  | 'quick-add-lead'
  | 'log-interaction'
  | 'assign-task'
  | 'generate-voucher'
  | 'create-payment-link'
  | (string & {}) // allow future arbitrary modal keys
  | null;

interface UIState {
  isSidebarOpen: boolean;
  activeModule: string;
  theme: 'light' | 'dark' | 'amoled';
  activeStudentId: string | null;
  activeAdminSetting: string | null;

  // Modal system
  modalType: ModalType;
  modalData: Record<string, any>;

  toggleSidebar: () => void;
  setModule: (module: string) => void;
  setTheme: (theme: 'light' | 'dark' | 'amoled') => void;
  openStudentProfile: (id: string) => void;
  closeStudentProfile: () => void;
  openAdminSetting: (setting: string) => void;
  closeAdminSetting: () => void;

  // Modal system actions
  openModal: (type: Exclude<ModalType, null>, data?: Record<string, any>) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  activeModule: 'dashboard',
  theme: 'light',
  activeStudentId: null,
  activeAdminSetting: null,

  modalType: null,
  modalData: {},

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setModule: (module) => set({ activeModule: module }),
  setTheme: (theme) => set({ theme }),
  openStudentProfile: (id) => set({ activeStudentId: id }),
  closeStudentProfile: () => set({ activeStudentId: null }),
  openAdminSetting: (setting) => set({ activeAdminSetting: setting }),
  closeAdminSetting: () => set({ activeAdminSetting: null }),

  openModal: (type, data = {}) => set({ modalType: type, modalData: data }),
  closeModal: () => set({ modalType: null, modalData: {} }),
}));
