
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
 */

export async function processSyncQueue() {
  if (typeof window === 'undefined' || !navigator.onLine) return;

  const queue = await dbOps.getSyncQueue();
  if (queue.length === 0) return;

  console.log(`[Sync Engine] Processing ${queue.length} pending operations...`);

  for (const op of queue) {
    try {
      const docRef = doc(firestore, op.store, op.data.id);
      
      if (op.action === 'save') {
        const firestoreData = { ...op.data };
        // Convert local timestamps to Firestore Timestamps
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
      console.error(`[Sync Engine] Failed to process operation ${op.id}:`, error);
    }
  }

  const SIX_MONTHS_MS = 6 * 30 * 24 * 60 * 60 * 1000;
  await dbOps.clearStaleData('activities', SIX_MONTHS_MS);
  await dbOps.clearStaleData('tasks', SIX_MONTHS_MS);
  await dbOps.clearStaleData('messages', SIX_MONTHS_MS);
}

export function setupRemoteListeners() {
  if (typeof window === 'undefined') return () => {};

  const stores = ['students', 'schools', 'tasks', 'activities', 'documents', 'messages', 'invoices', 'notices'];
  const unsubscribes: (() => void)[] = [];

  stores.forEach(storeName => {
    const q = query(collection(firestore, storeName));
    
    const unsub = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        const data = change.doc.data();
        const idbData: any = { ...data, id: change.doc.id };

        // Convert Firestore Timestamps back to numbers
        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate', 'lastUpdated', 'createdAt'].forEach(field => {
          if (idbData[field] instanceof Timestamp) {
            idbData[field] = idbData[field].toMillis();
          }
        });

        if (change.type === 'added' || change.type === 'modified') {
          const local = await dbOps.getById(storeName, idbData.id) as any;
          if (!local) {
            await dbOps.save(storeName, idbData, true);
          } else {
            const merged = { ...local };
            let hasChanges = false;
            
            const remoteTime = idbData.updatedAt || idbData.lastUpdated || idbData.createdAt || 0;
            const localTime = local.updatedAt || local.lastUpdated || local.createdAt || 0;

            if (remoteTime > localTime) {
              Object.assign(merged, idbData);
              hasChanges = true;
            }
            
            if (hasChanges) {
              await dbOps.save(storeName, merged, true);
            }
          }
        } else if (change.type === 'removed') {
          await dbOps.delete(storeName, idbData.id, true);
        }
      });
    });

    unsubscribes.push(unsub);
  });

  return () => unsubscribes.forEach(u => u());
}
