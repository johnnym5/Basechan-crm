import { create } from 'zustand';
import { Lead } from '@/types/lead';

export type ModalType =
  | 'student-profile'
  | 'convert-lead'
  | 'confirm-delete'
  | 'assign-leads'
  | 'add-lead';

interface ModalPayloads {
  'student-profile': { lead: Lead };
  'convert-lead': { lead: Lead };
  'confirm-delete': {
    onConfirm: () => void;
    title?: string;
    description?: string;
  };
  'assign-leads': { leadIds: string[] };
  'add-lead': Record<string, never>;
}

interface UIState {
  modalType: ModalType | null;
  modalData: any;
  openModal: <T extends ModalType>(type: T, data: ModalPayloads[T]) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>(set => ({
  modalType: null,
  modalData: null,
  openModal: (type, data) => set({ modalType: type, modalData: data }),
  closeModal: () => set({ modalType: null, modalData: null }),
}));