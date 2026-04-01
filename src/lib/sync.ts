
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  Timestamp
} from 'firebase/firestore';
import { db as firestore } from './firebase';
import { dbOps } from './db';

/**
 * BSIHub Synchronization Protocol
 * Manages bi-directional data flow between IndexedDB and Firestore.
 * Production Rule: Last-Write-Wins.
 */

export async function processSyncQueue() {
  if (typeof window === 'undefined' || !navigator.onLine) return;

  const queue = await dbOps.getSyncQueue();
  if (queue.length === 0) return;

  for (const op of queue) {
    try {
      const docRef = doc(firestore, op.store, op.data.id || op.data.uid);
      
      if (op.action === 'save') {
        const firestoreData = { ...op.data };
        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate', 'lastUpdated', 'createdAt'].forEach(field => {
          if (firestoreData[field] && typeof firestoreData[field] === 'number') {
            firestoreData[field] = Timestamp.fromMillis(firestoreData[field]);
          }
        });
        await setDoc(docRef, firestoreData, { merge: true });
      } else if (op.action === 'delete') {
        await deleteDoc(docRef);
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error) {
      console.error(`[Sync Engine] Failed operation ${op.id}:`, error);
    }
  }
}

export function setupRemoteListeners() {
  if (typeof window === 'undefined') return () => {};

  const stores = ['users', 'students', 'tasks', 'activities', 'documents', 'settings', 'schools', 'invoices', 'notices', 'messages'];
  const unsubscribes: (() => void)[] = [];

  stores.forEach(storeName => {
    const q = query(collection(firestore, storeName));
    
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
    });

    unsubscribes.push(unsub);
  });

  return () => unsubscribes.forEach(u => u());
}
