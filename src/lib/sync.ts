import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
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
 * Performs a deep merge of two objects (attribute-level conflict resolution),
 * preserving arrays and Timestamp instances.
 */
function deepMerge(target: any, source: any): any {
  if (!target) return source;
  if (!source) return target;
  
  const output = { ...target };
  
  if (typeof target === 'object' && typeof source === 'object') {
    if (target instanceof Timestamp || target instanceof Date || Array.isArray(target)) {
      return source;
    }
    if (source instanceof Timestamp || source instanceof Date || Array.isArray(source)) {
      return source;
    }
    
    Object.keys(source).forEach(key => {
      const targetVal = target[key];
      const sourceVal = source[key];
      
      if (sourceVal && typeof sourceVal === 'object' && !Array.isArray(sourceVal) && !(sourceVal instanceof Timestamp) && !(sourceVal instanceof Date)) {
        if (!targetVal || typeof targetVal !== 'object') {
          output[key] = sourceVal;
        } else {
          output[key] = deepMerge(targetVal, sourceVal);
        }
      } else {
        output[key] = sourceVal;
      }
    });
  }
  return output;
}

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
    if (key === 'createdAt' || key === 'updatedAt' || key === 'timestamp' || key === 'lastUpdated' || key === 'sentAt' || key === 'lastLoginAt') {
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
        try {
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const remoteData = docSnap.data();
            const mergedData = deepMerge(remoteData, firestoreData);
            await setDoc(docRef, mergedData, { merge: true });
          } else {
            await setDoc(docRef, firestoreData, { merge: true });
          }
        } catch (readError) {
          // Fallback if read permissions prevent reading or database offline state
          await setDoc(docRef, firestoreData, { merge: true });
        }
      } else if (op.action === 'delete') {
        await deleteDoc(docRef);
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error: any) {

      const retryCount = (op.retryCount || 0) + 1;
      
      if (retryCount >= 3) {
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
    }
  }
}

/**
 * Attaches real-time listeners to Firestore collections.
 * Only initializes if a valid user session exists to prevent permission errors.
 */
export function setupRemoteListeners(profile?: any) {
  if (typeof window === 'undefined') return () => {};
  
  if (!auth.currentUser || !profile) {
    return () => {};
  }

  const isAdmin = profile?.role === 'admin' || profile?.role === 'superadmin';
  const stores = ['users', 'students', 'leads', 'tasks', 'activities', 'documents', 'settings', 'schools', 'invoices', 'notices', 'messages', 'branches', 'documentRequests', 'serviceRequests', 'commissionRules', 'commissionRecords', 'attendance'];
  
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

        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate', 'lastUpdated', 'createdAt', 'sentAt', 'lastLoginAt'].forEach(field => {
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
      if (serverError.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: colRef.path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
      }
    });

    unsubscribes.push(unsub);
  });

  return () => unsubscribes.forEach(u => u());
}
