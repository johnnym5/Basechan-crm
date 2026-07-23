import { create } from "zustand";
import { produce } from "immer";

export interface SettingItem {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

interface SettingsDataState {
  data: Record<string, SettingItem[]>;
  addItem: (settingId: string, item: Omit<SettingItem, "id" | "createdAt">) => void;
  updateItem: (settingId: string, id: string, item: Partial<Omit<SettingItem, "id" | "createdAt">>) => void;
  deleteItem: (settingId: string, id: string) => void;
}

const initialMockData: Record<string, SettingItem[]> = {
  "lead-source": [
    { id: "ls-1", name: "Website Direct", description: "Enquiries originating directly from company website forms.", createdAt: "2026-01-10T08:00:00Z" },
    { id: "ls-2", name: "Referral", description: "Leads referred by existing students or partner agencies.", createdAt: "2026-01-12T10:30:00Z" },
    { id: "ls-3", name: "Walk-in", description: "Direct visits to regional admission offices.", createdAt: "2026-01-15T14:15:00Z" },
    { id: "ls-4", name: "Education Fair", description: "Leads collected during regional education expos and events.", createdAt: "2026-01-18T11:45:00Z" },
  ],
  "lead-medium": [
    { id: "lm-1", name: "WhatsApp Campaign", description: "Direct message engagements via WhatsApp API.", createdAt: "2026-01-10T09:00:00Z" },
    { id: "lm-2", name: "Google Ads", description: "Search and display ad acquisition campaigns.", createdAt: "2026-01-11T12:00:00Z" },
    { id: "lm-3", name: "Organic Search", description: "Unpaid search engine traffic and blog articles.", createdAt: "2026-01-14T16:20:00Z" },
  ],
  "manage-tags": [
    { id: "tg-1", name: "High Priority", description: "Urgent prospective lead requiring immediate callback.", createdAt: "2026-01-05T08:00:00Z" },
    { id: "tg-2", name: "Scholarship Applicant", description: "Lead interested in institutional scholarship opportunities.", createdAt: "2026-01-08T10:00:00Z" },
    { id: "tg-3", name: "Postgraduate", description: "Seeking Master's or Doctorate degree programs.", createdAt: "2026-01-15T13:30:00Z" },
  ],
  "lead-stages": [
    { id: "stg-1", name: "New Lead", description: "Uncontacted lead record.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-2", name: "Contacted", description: "First outreach initiated by counselor.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-3", name: "Qualified", description: "Academic and financial eligibility verified.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-4", name: "Application Submitted", description: "University application documents submitted.", createdAt: "2026-01-01T00:00:00Z" },
  ],
};

export const useSettingsDataStore = create<SettingsDataState>((set) => ({
  data: initialMockData,

  addItem: (settingId, item) =>
    set(
      produce((state: SettingsDataState) => {
        if (!state.data[settingId]) {
          state.data[settingId] = [];
        }
        const newItem: SettingItem = {
          id: `${settingId}-${Date.now()}`,
          name: item.name,
          description: item.description,
          createdAt: new Date().toISOString(),
        };
        state.data[settingId].push(newItem);
      })
    ),

  updateItem: (settingId, id, item) =>
    set(
      produce((state: SettingsDataState) => {
        const list = state.data[settingId];
        if (list) {
          const index = list.findIndex((i) => i.id === id);
          if (index !== -1) {
            list[index] = {
              ...list[index],
              ...item,
            };
          }
        }
      })
    ),

  deleteItem: (settingId, id) =>
    set(
      produce((state: SettingsDataState) => {
        if (state.data[settingId]) {
          state.data[settingId] = state.data[settingId].filter((i) => i.id !== id);
        }
      })
    ),
}));