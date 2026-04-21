import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'BSIHub_Production_DB';
const DB_VERSION = 14;

/**
 * BSIHub Offline-First Persistence Hub
 * Strictly maintains root collections for the Production Schema.
 */
export const getDB = () => {
  if (typeof window === 'undefined') return null;
  
  if (!(window as any).dbPromise) {
    (window as any).dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Root Collections per Production Schema
        const stores = [
          { name: 'users', key: 'uid' },
          { name: 'students', key: 'id' },
          { name: 'tasks', key: 'id' },
          { name: 'activities', key: 'id' },
          { name: 'documents', key: 'id' },
          { name: 'settings', key: 'id' },
          { name: 'schools', key: 'id' },
          { name: 'invoices', key: 'id' },
          { name: 'notices', key: 'id' },
          { name: 'messages', key: 'id' },
          { name: 'branches', key: 'id' },
          { name: 'system_logs', key: 'id' },
          { name: 'sync_queue', key: 'id' },
          { name: 'leads', key: 'id' },
          { name: 'documentRequests', key: 'id' },
          { name: 'serviceRequests', key: 'id' },
          { name: 'commissionRules', key: 'id' },
          { name: 'commissionRecords', key: 'id' },
          { name: 'payments', key: 'id' },
          { name: 'schoolSearchLogs', key: 'id' }
        ];

        stores.forEach(s => {
          if (!db.objectStoreNames.contains(s.name)) {
            db.createObjectStore(s.name, { keyPath: s.key });
          }
        });
      },
    });
  }
  return (window as any).dbPromise as Promise<IDBPDatabase<any>>;
};

export const dbOps = {
  async getAll<T>(storeName: string): Promise<T[]> {
    const db = await getDB();
    if (!db) return [];
    try {
      return await db.getAll(storeName);
    } catch (e) {
      console.error(`Store error: ${storeName}`, e);
      return [];
    }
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
  }
};
