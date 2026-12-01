import { create } from "zustand";
import { collection, getDocs, query, Timestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { dbOps } from "@/lib/db";
import type { TrustedIdentity } from "@/lib/security/auth-claims";
import type { CounsellingSession } from "@/lib/counselling/types";
import type { Student } from "@/lib/types";
import { canReadCounsellingStudent } from "@/lib/security/counselling-access";
import { createCounsellingSession, listCounsellingSessions, listStudentCounsellingSessions, updateCounsellingSession } from "@/services/counselling-service";

export type { CounsellingSession } from "@/lib/counselling/types";
let loadGeneration = 0;

// ── Store State ───────────────────────────────────────────────────────────────

interface CounsellingState {
  sessions: CounsellingSession[];
  isLoading: boolean;
  identityKey: string | null;
  loadSessions: (identity: TrustedIdentity | null) => Promise<void>;
  loadStudentSessions: (studentId: string, identity: TrustedIdentity | null) => Promise<void>;

  bookSession: (identity: TrustedIdentity | null, data: Omit<CounsellingSession, "id" | "agencyId" | "createdAt" | "updatedAt">) => Promise<CounsellingSession>;
  updateSessionStatus: (
    identity: TrustedIdentity | null,
    id: string,
    status: CounsellingSession["status"],
    notes?: string
  ) => Promise<void>;
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useCounsellingStore = create<CounsellingState>((set, get) => ({
  sessions: [],
  isLoading: false,
  identityKey: null,

  loadSessions: async (identity) => {
    const generation = ++loadGeneration;
    const identityKey = identity ? `${identity.uid}:${identity.agencyId}:${identity.role}` : null;
    set({ sessions: [], isLoading: !!identity, identityKey });
    try {
      const sessions = await listCounsellingSessions(identity);
      if (generation === loadGeneration) set({ sessions });
    } finally {
      if (generation === loadGeneration) set({ isLoading: false });
    }
  },

  loadStudentSessions: async (studentId, identity) => {
    const generation = ++loadGeneration;
    const identityKey = identity ? `${identity.uid}:${identity.agencyId}:${identity.role}` : null;
    if (!studentId || !identity) {
      set({ sessions: [], isLoading: false, identityKey });
      return;
    }

    set({ sessions: [], isLoading: true, identityKey });
    const student = await dbOps.getById<Student>("students", studentId);
    if (!student || !canReadCounsellingStudent(student, identity)) {
      if (generation === loadGeneration) set({ sessions: [], isLoading: false });
      return;
    }
    const local = await listStudentCounsellingSessions(studentId, identity);
    if (generation !== loadGeneration) return;
    set({ sessions: local });

    try {
      if (typeof navigator === "undefined" || !navigator.onLine) return;
      const snapshot = await getDocs(query(
        collection(db, "counsellingSessions"),
        where("studentId", "==", studentId),
        where("agencyId", "==", identity.agencyId),
      ));
      const remote = snapshot.docs.map((document) => {
        const data = document.data();
        return {
          ...data,
          id: document.id,
          agencyId: String(data.agencyId || ""),
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Number(data.createdAt || 0),
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : Number(data.updatedAt || data.createdAt || 0),
        } as CounsellingSession;
      }).filter((session) => session.studentId === studentId && session.agencyId === identity.agencyId);
      const merged = new Map(local.map((session) => [session.id, session]));
      for (const session of remote) {
        const current = merged.get(session.id);
        if (!current || (session.updatedAt || session.createdAt) >= (current.updatedAt || current.createdAt)) {
          await dbOps.save("counsellingSessions", session, true);
          merged.set(session.id, session);
        }
      }
      if (generation === loadGeneration) set({ sessions: Array.from(merged.values()) });
    } catch (error) {
      console.info("Using locally available counselling sessions:", error);
    } finally {
      if (generation === loadGeneration) set({ isLoading: false });
    }
  },

  bookSession: async (identity, data) => {
    const session = await createCounsellingSession(identity, data);
    const identityKey = identity ? `${identity.uid}:${identity.agencyId}:${identity.role}` : null;
    if (get().identityKey === identityKey) set((state) => ({ sessions: [session, ...state.sessions] }));
    return session;
  },

  updateSessionStatus: async (identity, id, status, notes) => {
    const updated = await updateCounsellingSession(identity, id, status, notes);
    set((state) => ({ sessions: state.sessions.map((session) => session.id === id ? updated : session) }));
  },
}));
