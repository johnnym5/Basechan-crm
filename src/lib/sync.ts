import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  deleteDoc, 
  onSnapshot, 
  query, 
  where,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db as firestore, auth } from './firebase';
import { dbOps } from './db';
import { errorEmitter, FirestorePermissionError } from '@/firebase';
import { getCurrentTrustedIdentity } from '@/lib/security/client-identity';
import type { TrustedIdentity } from '@/lib/security/auth-claims';
import type { Message } from '@/lib/types';
import { canStartProtectedSync, isSameTenantRecord, recordMatchesRemoteScopes, remoteCollectionScopes, syncFailureDecision, syncFailureKind } from '@/lib/security/sync-policy';

/**
 * Basechan CRM synchronization protocol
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

const REMOTE_STORES = new Set([
  'users', 'students', 'leads', 'tasks', 'activities', 'documents', 'settings', 'schools', 'invoices',
  'notices', 'messages', 'branches', 'system_logs', 'documentRequests', 'serviceRequests',
  'commissionRules', 'commissionRecords', 'schoolSearchLogs', 'attendance', 'tracking_tokens',
  'import_batches', 'applications', 'counsellingSessions',
]);

async function updateLocalMessageSyncStatus(operation: any, status: Message['status']) {
  if (operation.store !== 'messages' || typeof operation.data?.id !== 'string') return;
  const existing = await dbOps.getById<Message>('messages', operation.data.id);
  if (!existing) return;
  await dbOps.save('messages', { ...existing, status, updatedAt: Date.now() }, true);
  window.dispatchEvent(new CustomEvent('basechan-message-sync-status', {
    detail: { id: operation.data.id, status },
  }));
}

export async function processSyncQueue(expectedIdentity?: TrustedIdentity | null) {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  const identity = await getCurrentTrustedIdentity();
  if (!canStartProtectedSync(expectedIdentity, identity)) return;

  const queue = await dbOps.getSyncQueue();
  if (queue.length === 0) return;

  for (const op of queue) {
    try {
      if (!REMOTE_STORES.has(op.store)) {
        await dbOps.moveToFailedSyncs({ ...op, error: 'unmapped_remote_store' });
        continue;
      }

      const docId = op.data.id || op.data.uid;
      if (!docId) {
        await dbOps.removeFromSyncQueue(op.id);
        continue;
      }

      const docRef = doc(firestore, op.store, docId);

      if (op.store === 'users' && docId !== identity.uid) {
        await dbOps.moveToFailedSyncs({ ...op, error: 'user_record_scope_denied' });
        continue;
      }

      if (op.action === 'save' && !isSameTenantRecord(identity, op.data)) {
        await dbOps.moveToFailedSyncs({ ...op, error: 'tenant_mismatch' });
        await updateLocalMessageSyncStatus(op, 'Failed');
        continue;
      }
      
      if (op.action === 'save') {
        const firestoreData = sanitizeForFirestore(op.data);
        if (op.store === 'messages') {
          if (typeof op.data.timestamp === 'number') firestoreData.timestamp = op.data.timestamp;
          firestoreData.status = 'Sent';
          // New thread messages are not readable by ID before creation; rules authorize the write itself.
          await setDoc(docRef, firestoreData, { merge: true });
          await updateLocalMessageSyncStatus(op, 'Sent');
        } else {
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            if (!isSameTenantRecord(identity, docSnap.data())) {
              await dbOps.moveToFailedSyncs({ ...op, error: 'tenant_mismatch' });
              continue;
            }
            const mergedData = deepMerge(docSnap.data(), firestoreData);
            await setDoc(docRef, mergedData, { merge: true });
          } else {
            await setDoc(docRef, firestoreData, { merge: true });
          }
        }
      } else if (op.action === 'delete') {
        const existing = await getDoc(docRef);
        if (!existing.exists()) {
          await dbOps.removeFromSyncQueue(op.id);
          continue;
        }
        if (!isSameTenantRecord(identity, existing.data())) {
          await dbOps.moveToFailedSyncs({ ...op, error: 'tenant_mismatch' });
          continue;
        }
        await deleteDoc(docRef);
      } else {
        await dbOps.moveToFailedSyncs({ ...op, error: 'unsupported_sync_action' });
        continue;
      }
      
      await dbOps.removeFromSyncQueue(op.id);
    } catch (error: any) {

      const retryCount = (op.retryCount || 0) + 1;
      const decision = syncFailureDecision(error, retryCount);

      if (decision.action === 'fail') {
        await dbOps.moveToFailedSyncs({
          ...op,
          retryCount,
          error: decision.reason,
        });
        await updateLocalMessageSyncStatus(op, 'Failed');
      } else {
        await dbOps.updateSyncQueueItem({ ...op, retryCount });
      }

      if (decision.reason === 'permission-denied') {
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
export function setupRemoteListeners(expectedIdentity?: TrustedIdentity | null) {
  if (typeof window === 'undefined') return () => {};
  const unsubscribes: (() => void)[] = [];
  let disposed = false;

  void getCurrentTrustedIdentity().then((identity) => {
    if (disposed || !canStartProtectedSync(expectedIdentity, identity) || auth.currentUser?.uid !== identity.uid) return;
    const stores = new Set([
      'students', 'leads', 'applications', 'tasks', 'activities', 'documents', 'settings', 'schools', 'invoices', 'notices',
      'messages', 'branches', 'documentRequests', 'serviceRequests', 'commissionRules', 'commissionRecords',
      'attendance', 'counsellingSessions', 'system_logs',
    ]);

    stores.forEach(storeName => {
      const scopes = remoteCollectionScopes(identity, storeName);
      if (scopes.length === 0) return;
      const colRef = collection(firestore, storeName);
      scopes.forEach(scope => {
        const constraints = [where(scope.field, '==', scope.value)];
        if (scope.additional) constraints.push(where(scope.additional.field, '==', scope.additional.value));
        const q = query(colRef, ...constraints);

        const unsub = onSnapshot(q, (snapshot) => {
          snapshot.docChanges().forEach(async (change) => {
            const data = change.doc.data();
        const idKey = storeName === 'users' ? 'uid' : 'id';
        const idbData: any = { ...data, [idKey]: change.doc.id };

        ['updatedAt', 'timestamp', 'uploadedAt', 'dueDate', 'completedAt', 'lastUpdated', 'createdAt', 'sentAt', 'lastLoginAt'].forEach(field => {
          if (idbData[field] instanceof Timestamp) {
            idbData[field] = idbData[field].toMillis();
          }
        });

        if (change.type === 'added' || change.type === 'modified') {
          if (!recordMatchesRemoteScopes(identity, storeName, idbData)) return;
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
              const local = await dbOps.getById(storeName, idbData[idKey]) as any;
              if (local && recordMatchesRemoteScopes(identity, storeName, local, scope.field)) return;

              try {
                const latest = await getDoc(doc(firestore, storeName, idbData[idKey]));
                if (latest.exists()) {
                  const latestData: any = { ...latest.data(), [idKey]: latest.id };
                  if (recordMatchesRemoteScopes(identity, storeName, latestData)) {
                    const fresh = await dbOps.getById(storeName, latestData[idKey]) as any;
                    const remoteTime = latestData.updatedAt || latestData.createdAt || 0;
                    const localTime = fresh?.updatedAt || fresh?.createdAt || 0;
                    if (!fresh || remoteTime > localTime) await dbOps.save(storeName, latestData, true);
                    return;
                  }
                }
                await dbOps.delete(storeName, idbData[idKey], true);
              } catch (error) {
                if (syncFailureKind(error) === 'permission-denied') {
                  await dbOps.delete(storeName, idbData[idKey], true);
                }
              }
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
    });
  });

  return () => {
    disposed = true;
    unsubscribes.forEach(u => u());
  };
}
