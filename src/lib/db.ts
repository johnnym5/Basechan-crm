
import { openDB, IDBPDatabase } from 'idb';
import { Student, Task, Activity, UserProfile, DocumentAsset, Message, School, Invoice, Notice } from './types';

const DB_NAME = 'BSIHub_Offline_DB';
const DB_VERSION = 8; // Incremented for notices store

export interface BSIHubDBSchema {
  students: {
    key: string;
    value: Student;
    indexes: { 'by-status': string; 'by-updated': number };
  };
  schools: {
    key: string;
    value: School;
    indexes: { 'by-updated': number };
  };
  tasks: {
    key: string;
    value: Task;
    indexes: { 'by-student': string; 'by-status': string };
  };
  invoices: {
    key: string;
    value: Invoice;
    indexes: { 'by-student': string; 'by-status': string };
  };
  notices: {
    key: string;
    value: Notice;
    indexes: { 'by-created': number };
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
        const stores = [
          { name: 'students', indexes: [['by-status', 'status'], ['by-updated', 'updatedAt']] },
          { name: 'schools', indexes: [['by-updated', 'updatedAt']] },
          { name: 'tasks', indexes: [['by-student', 'studentId'], ['by-status', 'status']] },
          { name: 'invoices', indexes: [['by-student', 'studentId'], ['by-status', 'status']] },
          { name: 'notices', indexes: [['by-created', 'createdAt']] },
          { name: 'activities', indexes: [['by-student', 'studentId']] },
          { name: 'documents', indexes: [['by-student', 'studentId']] },
          { name: 'messages', indexes: [['by-student', 'studentId'], ['by-timestamp', 'timestamp']] },
          { name: 'users', indexes: [] },
          { name: 'sync_queue', indexes: [] }
        ];

        stores.forEach(s => {
          if (!db.objectStoreNames.contains(s.name)) {
            const store = db.createObjectStore(s.name, { keyPath: 'id' });
            s.indexes.forEach(idx => store.createIndex(idx[0], idx[1]));
          }
        });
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

  async getSyncQueue() {
    const db = await getDB();
    if (!db) return [];
    return db.getAll('sync_queue');
  },

  async removeFromSyncQueue(id: string) {
    const db = await getDB();
    if (!db) return;
    return db.delete('sync_queue', id);
  },

  async clearStaleData(storeName: string, olderThanMs: number) {
    const db = await getDB();
    if (!db) return;
    const items = await db.getAll(storeName);
    const threshold = Date.now() - olderThanMs;
    const tx = db.transaction(storeName, 'readwrite');
    for (const item of items) {
      const itemTime = item.timestamp || item.updatedAt || item.lastUpdated || item.createdAt || 0;
      if (itemTime > 0 && itemTime < threshold) tx.store.delete(item.id);
    }
    await tx.done;
  }
};
