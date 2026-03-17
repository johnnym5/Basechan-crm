
import { openDB, IDBPDatabase } from 'idb';
import { Student, Task, Activity, UserProfile, DocumentAsset, Message, Institute } from './types';

const DB_NAME = 'BSIHub_Offline_DB';
const DB_VERSION = 5;

export interface BSIHubDBSchema {
  students: {
    key: string;
    value: Student;
    indexes: { 'by-status': string; 'by-updated': number };
  };
  institutes: {
    key: string;
    value: Institute;
    indexes: { 'by-updated': number };
  };
  tasks: {
    key: string;
    value: Task;
    indexes: { 'by-student': string; 'by-status': string };
  };
  activities: {
    key: string;
    value: Activity;
    indexes: { 'by-student': string };
  };
  documents: {
    key: string;
    value: DocumentAsset;
    indexes: { 'by-student': string };
  };
  messages: {
    key: string;
    value: Message;
    indexes: { 'by-student': string; 'by-timestamp': number };
  };
  users: {
    key: string;
    value: UserProfile;
  };
  sync_queue: {
    key: string;
    value: {
      id: string;
      store: string;
      action: 'save' | 'delete';
      data: any;
      timestamp: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<any>> | null = null;

export const getDB = () => {
  if (typeof window === 'undefined') return null;
  
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('students')) {
          const studentStore = db.createObjectStore('students', { keyPath: 'id' });
          studentStore.createIndex('by-status', 'status');
          studentStore.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('institutes')) {
          const instStore = db.createObjectStore('institutes', { keyPath: 'id' });
          instStore.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('by-student', 'studentId');
          taskStore.createIndex('by-status', 'status');
        }
        if (!db.objectStoreNames.contains('activities')) {
          const activityStore = db.createObjectStore('activities', { keyPath: 'id' });
          activityStore.createIndex('by-student', 'studentId');
        }
        if (!db.objectStoreNames.contains('documents')) {
          const docStore = db.createObjectStore('documents', { keyPath: 'id' });
          docStore.createIndex('by-student', 'studentId');
        }
        if (!db.objectStoreNames.contains('messages')) {
          const msgStore = db.createObjectStore('messages', { keyPath: 'id' });
          msgStore.createIndex('by-student', 'studentId');
          msgStore.createIndex('by-timestamp', 'timestamp');
        }
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('sync_queue')) {
          db.createObjectStore('sync_queue', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
};

export const dbOps = {
  async getAll<T>(storeName: string): Promise<T[]> {
    const db = await getDB();
    if (!db) return [];
    return db.getAll(storeName);
  },
  
  async getById<T>(storeName: string, id: string): Promise<T | undefined> {
    const db = await getDB();
    if (!db) return undefined;
    return db.get(storeName, id);
  },
  
  async save<T>(storeName: string, data: any, skipQueue = false) {
    const db = await getDB();
    if (!db) return;
    await db.put(storeName, data);
    
    if (!skipQueue) {
      await db.put('sync_queue', {
        id: crypto.randomUUID(),
        store: storeName,
        action: 'save',
        data,
        timestamp: Date.now()
      });
    }
  },
  
  async delete(storeName: string, id: string, skipQueue = false) {
    const db = await getDB();
    if (!db) return;
    await db.delete(storeName, id);
    
    if (!skipQueue) {
      await db.put('sync_queue', {
        id: crypto.randomUUID(),
        store: storeName,
        action: 'delete',
        data: { id },
        timestamp: Date.now()
      });
    }
  },

  async clearStaleData(storeName: string, olderThanMs: number) {
    const db = await getDB();
    if (!db) return;
    const items = await db.getAll(storeName);
    const threshold = Date.now() - olderThanMs;
    
    // Using a transaction to batch delete for performance
    const tx = db.transaction(storeName, 'readwrite');
    let deletedCount = 0;
    
    for (const item of items) {
      // Evict items older than threshold, fallback to 0 if no timestamp
      const itemTime = item.timestamp || item.updatedAt || 0;
      if (itemTime > 0 && itemTime < threshold) {
        tx.store.delete(item.id);
        deletedCount++;
      }
    }
    
    await tx.done;
    console.log(`[Eviction] Cleared ${deletedCount} stale items from ${storeName}`);
  },

  async getSyncQueue() {
    const db = await getDB();
    if (!db) return [];
    return db.getAll('sync_queue');
  },

  async removeFromSyncQueue(id: string) {
    const db = await getDB();
    if (!db) return;
    return db.delete('sync_queue', id);
  }
};
