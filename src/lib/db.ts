import { openDB, IDBPDatabase } from 'idb';
import { Student, Task, Activity, User } from './types';

const DB_NAME = 'BSIHub_Offline_DB';
const DB_VERSION = 2; // Incremented for new stores

export interface BSIHubDBSchema {
  students: {
    key: string;
    value: Student;
    indexes: { 'by-status': string; 'by-updated': number };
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
  users: {
    key: string;
    value: User;
  };
  messages: {
    key: string;
    value: any;
    indexes: { 'by-student': string };
  };
}

let dbPromise: Promise<IDBPDatabase<any>> | null = null;

export const getDB = () => {
  if (typeof window === 'undefined') return null;
  
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Students Store
        if (!db.objectStoreNames.contains('students')) {
          const studentStore = db.createObjectStore('students', { keyPath: 'id' });
          studentStore.createIndex('by-status', 'status');
          studentStore.createIndex('by-updated', 'updatedAt');
        }
        
        // Tasks Store
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('by-student', 'studentId');
          taskStore.createIndex('by-status', 'status');
        }
        
        // Activities Store
        if (!db.objectStoreNames.contains('activities')) {
          const activityStore = db.createObjectStore('activities', { keyPath: 'id' });
          activityStore.createIndex('by-student', 'studentId');
        }
        
        // Users Store
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id' });
        }

        // Messages Store
        if (!db.objectStoreNames.contains('messages')) {
          const messageStore = db.createObjectStore('messages', { keyPath: 'id' });
          messageStore.createIndex('by-student', 'studentId');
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
  
  async save<T>(storeName: string, data: T) {
    const db = await getDB();
    if (!db) return;
    return db.put(storeName, data);
  },
  
  async delete(storeName: string, id: string) {
    const db = await getDB();
    if (!db) return;
    return db.delete(storeName, id);
  }
};
