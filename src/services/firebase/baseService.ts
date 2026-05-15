import { 
  collection, 
  doc, 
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
    return dbOps.getAll<T>(this.collectionName);
  }

  /**
   * High-Performance Indexed Retrieval
   */
  async getAllByIndex(indexName: string, key: string): Promise<T[]> {
    return dbOps.getAllFromIndex<T>(this.collectionName, indexName, key);
  }

  async getById(id: string): Promise<T | undefined> {
    return dbOps.getById<T>(this.collectionName, id);
  }

  async save(data: T, skipQueue = false): Promise<void> {
    const id = data.id || data.uid;
    if (!id) throw new Error('Entity must have a unique identifier.');
    await dbOps.save(this.collectionName, data, skipQueue);
  }

  async delete(id: string, skipQueue = false): Promise<void> {
    await dbOps.delete(this.collectionName, id, skipQueue);
  }

  protected getDocRef(id: string) {
    return doc(db, this.collectionName, id);
  }

  protected getColRef() {
    return collection(db, this.collectionName);
  }
}
