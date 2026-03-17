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

  // TTL Data Eviction: Clean up local activities/tasks older than 6 months (approx 15,552,000,000 ms)
  const SIX_MONTHS_MS = 6 * 30 * 24 * 60 * 60 * 1000;
  await dbOps.clearStaleData('activities', SIX_MONTHS_MS);
  await dbOps.clearStaleData('tasks', SIX_MONTHS_MS);
  await dbOps.clearStaleData('messages', SIX_MONTHS_MS);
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
        const idbData: any = { ...data, id: change.doc.id };

        // Convert Firestore Timestamps back to numbers
        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate'].forEach(field => {
          if (idbData[field] instanceof Timestamp) {
            idbData[field] = idbData[field].toMillis();
          }
        });

        if (change.type === 'added' || change.type === 'modified') {
          const local = await dbOps.getById(storeName, idbData.id) as any;
          if (!local) {
            await dbOps.save(storeName, idbData, true);
          } else {
            // Field-level conflict resolution
            const merged = { ...local };
            let hasChanges = false;
            
            for (const key of Object.keys(idbData)) {
              // If the field is a timestamp type, sync it. Otherwise, prefer the newer object's field if the overall object is newer
              if (key === 'updatedAt' || key === 'timestamp' || key === 'uploadedAt') {
                if (idbData[key] > (local[key] || 0)) {
                  merged[key] = idbData[key];
                  hasChanges = true;
                }
              } else {
                // Simplistic field merge: if idbData is newer, accept its fields
                if (idbData.updatedAt > local.updatedAt) {
                  merged[key] = idbData[key];
                  hasChanges = true;
                }
              }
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
