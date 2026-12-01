import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'basechan_crm_db';
const DB_VERSION = 20; // Added counselling sessions store

/**
 * basechan crm Offline-First Persistence Hub
 * Strictly maintains root collections for the Production Schema.
 */
export const getDB = () => {
  if (typeof window === 'undefined') return null;
  
  if (!(window as any).dbPromise) {
    (window as any).dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion, transaction) {
        // Root Collections per Production Schema
        const stores = [
          { name: 'users', key: 'uid' },
          { name: 'students', key: 'id', indices: ['schoolId', 'assignedAgentId', 'counselorId'] },
          { name: 'tasks', key: 'id', indices: ['studentId'] },
          { name: 'activities', key: 'id', indices: ['studentId'] },
          { name: 'documents', key: 'id', indices: ['studentId'] },
          { name: 'settings', key: 'id' },
          { name: 'schools', key: 'id' },
          { name: 'invoices', key: 'id', indices: ['studentId'] },
          { name: 'notices', key: 'id' },
          { name: 'messages', key: 'id', indices: ['studentId'] },
          { name: 'branches', key: 'id' },
          { name: 'system_logs', key: 'id' },
          { name: 'sync_queue', key: 'id' },
          { name: 'leads', key: 'id', indices: ['assignedAgentId', 'assignedStaffId'] },
          { name: 'documentRequests', key: 'id', indices: ['studentId'] },
          { name: 'serviceRequests', key: 'id', indices: ['studentId'] },
          { name: 'commissionRules', key: 'id' },
          { name: 'commissionRecords', key: 'id', indices: ['agentId', 'studentId'] },
          { name: 'payments', key: 'id' },
          { name: 'schoolSearchLogs', key: 'id' },
          { name: 'failed_syncs', key: 'id' },
          { name: 'attendance', key: 'id', indices: ['studentId', 'date'] },
          { name: 'sync_logs', key: 'id', indices: ['source', 'status'] },
          { name: 'tracking_tokens', key: 'id', indices: ['studentId'] },
          { name: 'import_batches', key: 'id', indices: ['agencyId'] },
          { name: 'applications', key: 'id', indices: ['studentId'] },
          { name: 'counsellingSessions', key: 'id', indices: ['studentId'] }
        ];

        stores.forEach(s => {
          let store;
          if (!db.objectStoreNames.contains(s.name)) {
            store = db.createObjectStore(s.name, { keyPath: s.key });
          } else {
            store = transaction.objectStore(s.name);
          }
          
          if (s.indices) {
            s.indices.forEach(idx => {
              if (!store.indexNames.contains(idx)) {
                store.createIndex(idx, idx);
              }
            });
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

  async getAllFromIndex<T>(storeName: string, indexName: string, key: string): Promise<T[]> {
    const db = await getDB();
    if (!db) return [];
    try {
      return await db.getAllFromIndex(storeName, indexName, key);
    } catch (e) {
      console.error(`Index error: ${storeName}.${indexName}`, e);
      return [];
    }
  },
  
  async getById<T>(storeName: string, id: string): Promise<T | undefined> {
    if (!id || typeof id !== 'string' || id.trim() === '') return undefined;
    const db = await getDB();
    if (!db) return undefined;
    try {
      return await db.get(storeName, id);
    } catch (e) {
      console.warn(`[DB] getById error for ${storeName}/${id}:`, e);
      return undefined;
    }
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
        retryCount: 0,
        timestamp: Date.now()
      });
      notifySyncQueueChange();
    }
  },
  
  async delete(storeName: string, id: string, skipQueue = false) {
    if (!id || typeof id !== 'string' || id.trim() === '') return;
    const db = await getDB();
    if (!db) return;
    try {
      await db.delete(storeName, id);
      
      if (!skipQueue) {
        await db.put('sync_queue', {
          id: crypto.randomUUID(),
          store: storeName,
          action: 'delete',
          data: { id },
          retryCount: 0,
          timestamp: Date.now()
        });
        notifySyncQueueChange();
      }
    } catch (e) {
      console.warn(`[DB] delete error for ${storeName}/${id}:`, e);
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
    await db.delete('sync_queue', id);
    notifySyncQueueChange();
  },

  async updateSyncQueueItem(item: any) {
    const db = await getDB();
    if (!db) return;
    await db.put('sync_queue', item);
    notifySyncQueueChange();
  },

  async moveToFailedSyncs(item: any) {
    const db = await getDB();
    if (!db) return;
    await db.put('failed_syncs', {
      ...item,
      failedAt: Date.now()
    });
    await db.delete('sync_queue', item.id);
    notifySyncQueueChange();
  },

  async getFailedSyncs() {
    const db = await getDB();
    if (!db) return [];
    return db.getAll('failed_syncs');
  }
};

function notifySyncQueueChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('basechan-sync-queue-changed'));
  }
}

