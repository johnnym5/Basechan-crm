
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  QueryConstraint
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { dbOps } from '@/lib/db';

/**
 * Antigravity Base Service
 * Implements standard CRUD with internal offline-first routing.
 */
export class BaseService<T extends { id?: string; uid?: string }> {
  constructor(protected collectionName: string) {}

  async getAll(): Promise<T[]> {
    // Phase 1: Local-first pull
    return dbOps.getAll<T>(this.collectionName);
  }

  async getById(id: string): Promise<T | undefined> {
    return dbOps.getById<T>(this.collectionName, id);
  }

  async save(data: T, skipQueue = false): Promise<void> {
    const id = data.id || data.uid;
    if (!id) throw new Error('Entity must have a unique identifier.');
    
    // Antigravity standard: write to local DB first
    await dbOps.save(this.collectionName, data, skipQueue);
  }

  async delete(id: string, skipQueue = false): Promise<void> {
    await dbOps.delete(this.collectionName, id, skipQueue);
  }

  // Remote-only bypass for mission critical state
  protected getDocRef(id: string) {
    return doc(db, this.collectionName, id);
  }

  protected getColRef() {
    return collection(db, this.collectionName);
  }
}
