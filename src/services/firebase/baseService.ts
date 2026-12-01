
import { 
  collection, 
  doc, 
  query,
  where
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { dbOps } from '@/lib/db';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';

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
    const identity = await getCurrentTrustedIdentity();
    if (!identity) return [];
    const all = await dbOps.getAll<T>(this.collectionName);
    return all.filter(item => item.agencyId === identity.agencyId);
  }

  /**
   * High-Performance Indexed Retrieval with Tenant Check
   */
  async getAllByIndex(indexName: string, key: string): Promise<T[]> {
    const identity = await getCurrentTrustedIdentity();
    if (!identity) return [];
    const data = await dbOps.getAllFromIndex<T>(this.collectionName, indexName, key);
    return data.filter(item => item.agencyId === identity.agencyId);
  }

  async getById(id: string): Promise<T | undefined> {
    const item = await dbOps.getById<T>(this.collectionName, id);
    const identity = await getCurrentTrustedIdentity();
    
    if (!identity || (item && item.agencyId !== identity.agencyId)) {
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

    const identity = await getCurrentTrustedIdentity();
    if (identity) {
      if (data.agencyId && data.agencyId !== identity.agencyId) {
        throw new Error('Record agency does not match the authenticated account.');
      }
      data.agencyId = identity.agencyId;
    }

    await dbOps.save(this.collectionName, data, skipQueue);
  }

  async delete(id: string, skipQueue = false): Promise<void> {
    const item = await dbOps.getById<T>(this.collectionName, id);
    const identity = await getCurrentTrustedIdentity();
    if (!identity || (item && item.agencyId !== identity.agencyId)) {
      throw new Error('Record access is unavailable for the current account.');
    }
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
  protected async getAgencyQuery() {
    const identity = await getCurrentTrustedIdentity();
    const agencyId = identity?.agencyId ?? '__access_unavailable__';
    return query(this.getColRef(), where('agencyId', '==', agencyId));
  }
}
