
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  Timestamp,
  CollectionReference
} from 'firebase/firestore';
import { db as firestore } from './firebase';
import { dbOps } from './db';
import { errorEmitter, FirestorePermissionError } from '@/firebase';

/**
 * BSIHub Synchronization Protocol
 * Manages bi-directional data flow between IndexedDB and Firestore.
 */

/**
 * Recursive utility to remove undefined values from objects before Firestore ingestion.
 * Firestore throws errors when encountering undefined field values.
 */
function sanitizeForFirestore(obj: any): any {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Timestamp) return obj;
  if (obj instanceof Date) return Timestamp.fromDate(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
  
  const newObj: any = {};
  Object.keys(obj).forEach(key => {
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
      if (!docId) continue;

      const docRef = doc(firestore, op.store, docId);
      
      if (op.action === 'save') {
        let firestoreData = { ...op.data };
        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate', 'lastUpdated', 'createdAt'].forEach(field => {
          if (firestoreData[field] && typeof firestoreData[field] === 'number') {
            firestoreData[field] = Timestamp.fromMillis(firestoreData[field]);
          }
        });

        // Hardened Sanitization: Purge any 'undefined' values that would break setDoc
        firestoreData = sanitizeForFirestore(firestoreData);

        await setDoc(docRef, firestoreData, { merge: true });
      } else if (op.action === 'delete') {
        await deleteDoc(docRef);
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error: any) {
      if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
          path: `${op.store}/${op.data.id || 'unknown'}`,
          operation: op.action === 'save' ? 'write' : 'delete',
          requestResourceData: op.data,
        });
        errorEmitter.emit('permission-error', permissionError);
      }
      console.error(`[Sync Engine] Failed operation ${op.id}:`, error);
    }
  }
}

export function setupRemoteListeners(profile?: any) {
  if (typeof window === 'undefined') return () => {};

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
