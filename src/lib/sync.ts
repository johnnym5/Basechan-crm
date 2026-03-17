import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where,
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
        if (firestoreData.updatedAt) {
          firestoreData.updatedAt = Timestamp.fromMillis(firestoreData.updatedAt);
        }
        if (firestoreData.timestamp) {
          firestoreData.timestamp = Timestamp.fromMillis(firestoreData.timestamp);
        }
        if (firestoreData.uploadedAt) {
          firestoreData.uploadedAt = Timestamp.fromMillis(firestoreData.uploadedAt);
        }
        if (firestoreData.dueDate) {
          firestoreData.dueDate = Timestamp.fromMillis(firestoreData.dueDate);
        }
        await setDoc(docRef, firestoreData, { merge: true });
      } else if (op.action === 'delete') {
        await deleteDoc(docRef);
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error) {
      console.error(`[Sync Engine] Failed to process operation ${op.id}:`, error);
    }
  }
}

export function setupRemoteListeners() {
  if (typeof window === 'undefined') return () => {};

  const stores = ['students', 'institutes', 'tasks', 'activities', 'documents', 'messages'];
  const unsubscribes: (() => void)[] = [];

  stores.forEach(storeName => {
    const q = query(collection(firestore, storeName));
    
    const unsub = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        const data = change.doc.data();
        const idbData = { ...data, id: change.doc.id };

        // Convert Firestore Timestamps back to numbers
        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate'].forEach(field => {
          if (idbData[field] instanceof Timestamp) {
            idbData[field] = idbData[field].toMillis();
          }
        });

        if (change.type === 'added' || change.type === 'modified') {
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
