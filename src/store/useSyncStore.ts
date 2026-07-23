import { create } from "zustand";

export type SyncStatus = "synced" | "syncing" | "offline" | "error";

export interface SyncQueueItem {
  id: string;
  action: string;
  description: string;
  timestamp: string;
}

interface SyncState {
  status: SyncStatus;
  queue: SyncQueueItem[];
  lastSyncedTime: string | null;
  setStatus: (status: SyncStatus) => void;
  addToQueue: (item: Omit<SyncQueueItem, "id" | "timestamp">) => void;
  clearQueue: () => void;
  triggerSync: () => Promise<void>;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  status: "synced",
  queue: [],
  lastSyncedTime: "Just now",

  setStatus: (status) => set({ status }),

  addToQueue: (item) => {
    const newItem: SyncQueueItem = {
      id: crypto.randomUUID(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      ...item,
    };
    set((state) => ({
      queue: [...state.queue, newItem],
      status: state.status === "synced" ? "offline" : state.status,
    }));
  },

  clearQueue: () => set({ queue: [] }),

  triggerSync: async () => {
    if (get().status === "syncing") return;

    set({ status: "syncing" });

    // Sync execution delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    set({
      status: "synced",
      queue: [],
      lastSyncedTime: now,
    });
  },
}));
