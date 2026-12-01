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
    { id: "ls-5", name: "Social Media", description: "Leads from Facebook, Instagram, and LinkedIn campaigns.", createdAt: "2026-01-20T09:30:00Z" },
  ],
  "lead-medium": [
    { id: "lm-1", name: "WhatsApp Campaign", description: "Direct message engagements via WhatsApp API.", createdAt: "2026-01-10T09:00:00Z" },
    { id: "lm-2", name: "Google Ads", description: "Search and display ad acquisition campaigns.", createdAt: "2026-01-11T12:00:00Z" },
    { id: "lm-3", name: "Organic Search", description: "Unpaid search engine traffic and blog articles.", createdAt: "2026-01-14T16:20:00Z" },
    { id: "lm-4", name: "Email Newsletter", description: "Periodic updates sent to the mailing list.", createdAt: "2026-01-16T10:00:00Z" },
  ],
  "manage-tags": [
    { id: "tg-1", name: "High Priority", description: "Urgent prospective lead requiring immediate callback.", createdAt: "2026-01-05T08:00:00Z" },
    { id: "tg-2", name: "Scholarship Applicant", description: "Lead interested in institutional scholarship opportunities.", createdAt: "2026-01-08T10:00:00Z" },
    { id: "tg-3", name: "Postgraduate", description: "Seeking Master's or Doctorate degree programs.", createdAt: "2026-01-15T13:30:00Z" },
    { id: "tg-4", name: "Undergraduate", description: "Seeking Bachelor's or Diploma programs.", createdAt: "2026-01-16T11:00:00Z" },
  ],
  "lead-stages": [
    { id: "stg-1", name: "New Lead", description: "Uncontacted lead record.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-2", name: "Contacted", description: "First outreach initiated by counselor.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-3", name: "Qualified", description: "Academic and financial eligibility verified.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-4", name: "Application Submitted", description: "University application documents submitted.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-5", name: "Visa Process", description: "Applying for study permit/visa.", createdAt: "2026-01-01T00:00:00Z" },
    { id: "stg-6", name: "Enrolled", description: "Successfully started the course.", createdAt: "2026-01-01T00:00:00Z" },
  ],
  "subjects": [
    { id: "sub-1", name: "Business & Management", description: "MBA, BBA, Finance, Marketing, and related fields.", createdAt: "2026-02-01T10:00:00Z" },
    { id: "sub-2", name: "Computer Science & IT", description: "Software Engineering, AI, Data Science, and Cybersecurity.", createdAt: "2026-02-01T10:00:00Z" },
    { id: "sub-3", name: "Engineering", description: "Mechanical, Civil, Electrical, and Aerospace Engineering.", createdAt: "2026-02-01T10:00:00Z" },
    { id: "sub-4", name: "Health & Medicine", description: "Nursing, Public Health, Pharmacy, and Medicine.", createdAt: "2026-02-01T10:00:00Z" },
  ],
  "application-status": [
    { id: "app-1", name: "Offer Pending", description: "Waiting for university decision.", createdAt: "2026-02-05T08:00:00Z" },
    { id: "app-2", name: "Conditional Offer", description: "Offer received with pending requirements.", createdAt: "2026-02-05T08:00:00Z" },
    { id: "app-3", name: "Unconditional Offer", description: "Final admission offer received.", createdAt: "2026-02-05T08:00:00Z" },
    { id: "app-4", name: "Rejected", description: "Application not successful.", createdAt: "2026-02-05T08:00:00Z" },
    { id: "app-5", name: "Deffered", description: "Admission moved to a later intake.", createdAt: "2026-02-05T08:00:00Z" },
  ],
  "document-types": [
    { id: "doc-1", name: "International Passport", description: "Valid travel document data page.", createdAt: "2026-02-10T11:00:00Z" },
    { id: "doc-2", name: "Academic Transcript", description: "Certified record of academic performance.", createdAt: "2026-02-10T11:00:00Z" },
    { id: "doc-3", name: "English Proficiency Test", description: "IELTS, TOEFL, or Duolingo results.", createdAt: "2026-02-10T11:00:00Z" },
    { id: "doc-4", name: "Statement of Purpose", description: "Personal essay explaining study intent.", createdAt: "2026-02-10T11:00:00Z" },
    { id: "doc-5", name: "Reference Letter", description: "Academic or professional recommendation.", createdAt: "2026-02-10T11:00:00Z" },
  ],
  "payment-types": [
    { id: "pay-1", name: "Bank Transfer", description: "Direct wire transfer to institutional accounts.", createdAt: "2026-02-15T09:00:00Z" },
    { id: "pay-2", name: "Online Card Payment", description: "Payment via Paystack, Flutterwave, or Stripe.", createdAt: "2026-02-15T09:00:00Z" },
    { id: "pay-3", name: "Cash Deposit", description: "Physical bank teller deposits.", createdAt: "2026-02-15T09:00:00Z" },
    { id: "pay-4", name: "Crypto", description: "Stablecoin payments (USDT/USDC).", createdAt: "2026-02-15T09:00:00Z" },
  ],
  "document-checklist": [
    { id: "chk-1", name: "Passport Copy", description: "Mandatory for all applications.", createdAt: "2026-02-20T10:00:00Z" },
    { id: "chk-2", name: "Degree Certificate", description: "Required for postgraduate applicants.", createdAt: "2026-02-20T10:00:00Z" },
    { id: "chk-3", name: "CV/Resume", description: "Required for work experience assessment.", createdAt: "2026-02-20T10:00:00Z" },
  ],
  "invoice-reasons": [
    { id: "inv-1", name: "Application Fee", description: "Non-refundable processing fee.", createdAt: "2026-02-25T14:00:00Z" },
    { id: "inv-2", name: "Service Charge", description: "Agency consultation and processing fee.", createdAt: "2026-02-25T14:00:00Z" },
    { id: "inv-3", name: "Visa Assistance", description: "Fee for visa documentation support.", createdAt: "2026-02-25T14:00:00Z" },
  ],
  "update-categories": [
    { id: "upd-1", name: "General News", description: "General updates for all students.", createdAt: "2026-03-01T08:00:00Z" },
    { id: "upd-2", name: "Intake Deadlines", description: "Urgent notifications about application closures.", createdAt: "2026-03-01T08:00:00Z" },
    { id: "upd-3", name: "Scholarship Alerts", description: "New funding opportunities announced.", createdAt: "2026-03-01T08:00:00Z" },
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