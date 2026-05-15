
import { 
  collection, 
  doc, 
  query,
  where
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { dbOps } from '@/lib/db';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * Antigravity Base Service
 * Implements standard CRUD with multi-tenant agencyId isolation.
 */
export class BaseService<T extends { id?: string; uid?: string; agencyId?: string }> {
  constructor(protected collectionName: string) {}

  /**
   * Fetches all records for the current active agency.
   */
  async getAll(): Promise<T[]> {
    const agencyId = typeof window !== 'undefined' ? localStorage.getItem('bsihub_agency_id') : null;
    const all = await dbOps.getAll<T>(this.collectionName);
    if (!agencyId) return all;
    return all.filter(item => item.agencyId === agencyId);
  }

  /**
   * High-Performance Indexed Retrieval with Tenant Check
   */
  async getAllByIndex(indexName: string, key: string): Promise<T[]> {
    const agencyId = typeof window !== 'undefined' ? localStorage.getItem('bsihub_agency_id') : null;
    const data = await dbOps.getAllFromIndex<T>(this.collectionName, indexName, key);
    if (!agencyId) return data;
    return data.filter(item => item.agencyId === agencyId);
  }

  async getById(id: string): Promise<T | undefined> {
    const item = await dbOps.getById<T>(this.collectionName, id);
    const agencyId = typeof window !== 'undefined' ? localStorage.getItem('bsihub_agency_id') : null;
    
    if (item && agencyId && item.agencyId !== agencyId) {
      console.warn(`[Security] Unauthorized access attempt to document ${id} across tenant boundaries.`);
      return undefined;
    }
    return item;
  }

  /**
   * Saves data, automatically injecting the current agencyId for SaaS isolation.
   */
  async save(data: T, skipQueue = false): Promise<void> {
    const id = data.id || data.uid;
    if (!id) throw new Error('Entity must have a unique identifier.');

    // Inject agencyId if not present
    if (!data.agencyId) {
      const currentAgencyId = typeof window !== 'undefined' ? localStorage.getItem('bsihub_agency_id') : null;
      if (currentAgencyId) {
        data.agencyId = currentAgencyId;
      }
    }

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

  /**
   * Returns a Firestore query filtered by the current agency for cloud synchronization.
   */
  protected getAgencyQuery() {
    const agencyId = typeof window !== 'undefined' ? localStorage.getItem('bsihub_agency_id') : null;
    if (!agencyId) return query(this.getColRef());
    return query(this.getColRef(), where('agencyId', '==', agencyId));
  }
}
