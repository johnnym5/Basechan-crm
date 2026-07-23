import { create } from "zustand";

// ── Interfaces ────────────────────────────────────────────────────────────────

export interface CounsellingSession {
  id: string;
  leadId?: string;
  studentName: string;
  counselorId: string;   // maps to UserProfile.id from useUserStore
  date: string;          // "2025-08-01"
  time: string;          // "10:30 AM"
  status: "scheduled" | "completed" | "no-show" | "cancelled";
  topic: string;
  outcomeNotes?: string;
  createdAt: number;
}

// ── Store State ───────────────────────────────────────────────────────────────

interface CounsellingState {
  sessions: CounsellingSession[];

  bookSession: (data: Omit<CounsellingSession, "id" | "createdAt">) => void;
  updateSessionStatus: (
    id: string,
    status: CounsellingSession["status"],
    notes?: string
  ) => void;
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useCounsellingStore = create<CounsellingState>((set) => ({
  sessions: [],

  bookSession: (data) => {
    const session: CounsellingSession = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    set((state) => ({ sessions: [session, ...state.sessions] }));
  },

  updateSessionStatus: (id, status, notes) => {
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === id
          ? { ...s, status, ...(notes !== undefined ? { outcomeNotes: notes } : {}) }
          : s
      ),
    }));
  },
}));
