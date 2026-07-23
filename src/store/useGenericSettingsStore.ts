import { create } from 'zustand';
import { produce } from 'immer';

export interface SettingValue {
  id: string;
  name: string;
  description?: string;
}

type SettingsDataState = {
  settings: Record<string, SettingValue[]>;
  addSettingItem: (settingId: string, item: Omit<SettingValue, 'id'>) => void;
  updateSettingItem: (settingId: string, item: SettingValue) => void;
  deleteSettingItem: (settingId: string, itemId: string) => void;
};

export const useGenericSettingsStore = create<SettingsDataState>((set) => ({
  settings: {
    'lead-source': [
      { id: 'ls-1', name: 'Website', description: 'Leads from the main company website.' },
      { id: 'ls-2', name: 'Referral', description: 'Leads referred by existing clients or partners.' },
      { id: 'ls-3', name: 'Walk-in', description: 'Prospects who visit the office in person.' },
    ],
    'lead-medium': [
      { id: 'lm-1', name: 'Organic Search' },
      { id: 'lm-2', name: 'Paid Social' },
      { id: 'lm-3', name: 'Email Campaign' },
    ],
  },
  addSettingItem: (settingId, item) => set(produce((state: SettingsDataState) => {
    if (!state.settings[settingId]) state.settings[settingId] = [];
    state.settings[settingId].push({ ...item, id: crypto.randomUUID() });
  })),
  updateSettingItem: (settingId, updatedItem) => set(produce((state: SettingsDataState) => {
    const index = state.settings[settingId]?.findIndex(i => i.id === updatedItem.id);
    if (index !== -1 && state.settings[settingId]) state.settings[settingId][index] = updatedItem;
  })),
  deleteSettingItem: (settingId, itemId) => set(produce((state: SettingsDataState) => {
    if (state.settings[settingId]) state.settings[settingId] = state.settings[settingId].filter(i => i.id !== itemId);
  })),
}));