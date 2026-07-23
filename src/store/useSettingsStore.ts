import { create } from 'zustand';
import { produce } from 'immer';

// Define the shape of a dropdown option
export interface DropdownOption {
  value: string;
  label: string;
}

type FieldKey = 'destinationCountries' | 'utmSources' | 'studyLevels';

// Define the state shape
interface SettingsState {
  destinationCountries: DropdownOption[];
  utmSources: DropdownOption[];
  studyLevels: DropdownOption[];
  addOption: (field: FieldKey, newOption: DropdownOption) => void;
  updateOption: (field: FieldKey, value: string, updatedLabel: string) => void;
  deleteOption: (field: FieldKey, value: string) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  // Initial state with some default values
  destinationCountries: [
    { value: 'uk', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
  ],
  utmSources: [
    { value: 'whatsapp', label: 'WhatsApp' }, { value: 'email', label: 'Email' },
    { value: 'tiktok', label: 'TikTok' }, { value: 'referral', label: 'Referral' },
    { value: 'instagram', label: 'Instagram' }, { value: 'twitter', label: 'Twitter' },
  ],
  studyLevels: [
    { value: "Foundation", label: "Foundation" }, { value: "Pre-sessional", label: "Pre-sessional" },
    { value: "Diploma", label: "Diploma / HND" }, { value: "Bachelor", label: "Bachelor's Degree" },
    { value: "Postgraduate Certificate", label: "Postgraduate Certificate" }, { value: "Master", label: "Master's Degree" },
    { value: "PhD", label: "PhD / Doctorate" }, { value: "MBA", label: "MBA" }
  ],

  addOption: (field, newOption) => set(produce((state: SettingsState) => { state[field].push(newOption); })),
  updateOption: (field, value, updatedLabel) => set(produce((state: SettingsState) => {
    const optionIndex = state[field].findIndex(opt => opt.value === value);
    if (optionIndex !== -1) { state[field][optionIndex].label = updatedLabel; }
  })),
  deleteOption: (field, value) => set(produce((state: SettingsState) => { state[field] = state[field].filter(opt => opt.value !== value); })),
}));