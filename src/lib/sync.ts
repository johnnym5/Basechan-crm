import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where,
  Timestamp,
  Firestore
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
        // Convert dates to timestamps for Firestore
        const firestoreData = { ...op.data };
        if (firestoreData.updatedAt) {
          firestoreData.updatedAt = Timestamp.fromMillis(firestoreData.updatedAt);
        }
        await setDoc(docRef, firestoreData, { merge: true });
      } else if (op.action === 'delete') {
        await deleteDoc(docRef);
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error) {
      console.error(`[Sync Engine] Failed to process operation ${op.id}:`, error);
      // Keep in queue for retry
    }
  }
}

export function setupRemoteListeners() {
  if (typeof window === 'undefined') return () => {};

  const stores = ['students', 'tasks', 'activities'];
  const unsubscribes: (() => void)[] = [];

  stores.forEach(storeName => {
    const q = query(collection(firestore, storeName));
    
    const unsub = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        const data = change.doc.data();
        // Convert Firestore Timestamps back to numbers for IndexedDB
        const idbData = { ...data, id: change.doc.id };
        if (idbData.updatedAt instanceof Timestamp) {
          idbData.updatedAt = idbData.updatedAt.toMillis();
        }

        if (change.type === 'added' || change.type === 'modified') {
          // Check if local version is newer
          const local = await dbOps.getById(storeName, idbData.id);
          if (!local || (idbData.updatedAt > (local as any).updatedAt)) {
            await dbOps.save(storeName, idbData, true);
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
