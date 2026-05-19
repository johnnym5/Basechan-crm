
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db as firestore, auth } from './firebase';
import { dbOps } from './db';
import { errorEmitter, FirestorePermissionError } from '@/firebase';

/**
 * BSIHub Synchronization Protocol
 * Manages bi-directional data flow between IndexedDB and Firestore.
 */

/**
 * Recursive utility to remove undefined values and replace local timestamps
 * with Firebase serverTimestamp() for cloud integrity.
 */
function sanitizeForFirestore(obj: any): any {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Timestamp) return obj;
  if (obj instanceof Date) return Timestamp.fromDate(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
  
  const newObj: any = {};
  Object.keys(obj).forEach(key => {
    // Replace client timestamps with server timestamps for definitive writes
    if (key === 'createdAt' || key === 'updatedAt' || key === 'timestamp' || key === 'lastUpdated') {
      newObj[key] = serverTimestamp();
      return;
    }

    const val = obj[key];
    if (val !== undefined) {
      newObj[key] = sanitizeForFirestore(val);
    }
  });
  return newObj;
}

export async function processSyncQueue() {
  if (typeof window === 'undefined' || !navigator.onLine) return;

  const queue = await dbOps.getSyncQueue();
  if (queue.length === 0) return;

  for (const op of queue) {
    try {
      const docId = op.data.id || op.data.uid;
      if (!docId) {
        await dbOps.removeFromSyncQueue(op.id);
        continue;
      }

      const docRef = doc(firestore, op.store, docId);
      
      if (op.action === 'save') {
        const firestoreData = sanitizeForFirestore(op.data);
        await setDoc(docRef, firestoreData, { merge: true });
      } else if (op.action === 'delete') {
        await deleteDoc(docRef);
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error: any) {
      const retryCount = (op.retryCount || 0) + 1;
      
      if (retryCount >= 3) {
        console.error(`[Sync Engine] Permanent failure for operation ${op.id}. Moving to failed_syncs.`);
        await dbOps.moveToFailedSyncs({ ...op, retryCount, error: error.message });
      } else {
        await dbOps.updateSyncQueueItem({ ...op, retryCount });
      }

      if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: `${op.store}/${op.data.id || 'unknown'}`,
          operation: op.action === 'save' ? 'write' : 'delete',
          requestResourceData: op.data,
        });
        errorEmitter.emit('permission-error', permissionError);
      }
      console.warn(`[Sync Engine] Transient failure for operation ${op.id} (Retry ${retryCount}/3):`, error.message);
    }
  }
}

/**
 * Attaches real-time listeners to Firestore collections.
 * Only initializes if a valid user session exists to prevent permission errors.
 */
export function setupRemoteListeners(profile?: any) {
  if (typeof window === 'undefined') return () => {};
  
  // CRITICAL: Block listeners if no auth context exists to avoid permission denied errors
  if (!auth.currentUser || !profile) {
    console.log("[Sync Engine] Postponing listeners: Auth session not active.");
    return () => {};
  }

  const isAdmin = profile?.role === 'admin' || profile?.role === 'superadmin';
  const stores = ['users', 'students', 'leads', 'tasks', 'activities', 'documents', 'settings', 'schools', 'invoices', 'notices', 'messages', 'branches'];
  
  if (isAdmin) {
    stores.push('system_logs');
  }

  const unsubscribes: (() => void)[] = [];

  stores.forEach(storeName => {
    const colRef = collection(firestore, storeName);
    const q = query(colRef);
    
    const unsub = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        const data = change.doc.data();
        const idKey = storeName === 'users' ? 'uid' : 'id';
        const idbData: any = { ...data, [idKey]: change.doc.id };

        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate', 'lastUpdated', 'createdAt'].forEach(field => {
          if (idbData[field] instanceof Timestamp) {
            idbData[field] = idbData[field].toMillis();
          }
        });

        if (change.type === 'added' || change.type === 'modified') {
          const local = await dbOps.getById(storeName, idbData[idKey]) as any;
          if (!local) {
            await dbOps.save(storeName, idbData, true);
          } else {
            const remoteTime = idbData.updatedAt || idbData.createdAt || 0;
            const localTime = local.updatedAt || local.createdAt || 0;
            if (remoteTime > localTime) {
              await dbOps.save(storeName, idbData, true);
            }
          }
        } else if (change.type === 'removed') {
          await dbOps.delete(storeName, idbData[idKey], true);
        }
      });
    }, async (serverError) => {
      // For background sync listeners, we don't trigger the global crash error boundary
      // as these failures are often transitional during auth state changes.
      if (serverError.code === 'permission-denied') {
        console.warn(`[Sync Engine] Background listener denied for ${storeName}. This is common during session transitions.`);
      } else {
        console.error(`[Sync Engine] Listener error for ${storeName}:`, serverError);
      }
    });

    unsubscribes.push(unsub);
  });

  return () => unsubscribes.forEach(u => u());
}
