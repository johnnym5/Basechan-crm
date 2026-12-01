"use client";

import { useEffect, useState, useCallback } from 'react';
import { processSyncQueue, setupRemoteListeners } from '@/lib/sync';
import { useAuth } from '@/context/AuthContext';
import { dbOps } from '@/lib/db';

export function useSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [queueLength, setQueueLength] = useState(0);
  const [failedLength, setFailedLength] = useState(0);
  const { trustedIdentity } = useAuth();

  const updateLengths = useCallback(async () => {
    try {
      const queue = await dbOps.getSyncQueue();
      const failed = await dbOps.getFailedSyncs();
      setQueueLength(queue.length);
      setFailedLength(failed.length);
    } catch (e) {
      console.error("Failed to fetch sync queue lengths", e);
    }
  }, []);

  const triggerSync = useCallback(async () => {
    if (trustedIdentity && typeof window !== 'undefined' && navigator.onLine) {
      setIsSyncing(true);
      try {
        await processSyncQueue(trustedIdentity);
      } finally {
        setIsSyncing(false);
        updateLengths();
      }
    }
  }, [trustedIdentity, updateLengths]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    const handleQueueChange = () => {
      updateLengths();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('basechan-sync-queue-changed', handleQueueChange);
    
    // Only update state if it actually changed to prevent render loops
    const currentOnline = navigator.onLine;
    if (isOnline !== currentOnline) {
      setIsOnline(currentOnline);
    }

    // Initial load of lengths and trigger sync
    updateLengths();
    triggerSync();

    // Setup remote listeners for real-time updates from other staff
    const unsubscribe = setupRemoteListeners(trustedIdentity);

    // Periodic sync check
    const interval = setInterval(triggerSync, 60000); // Check every minute instead of 30s

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('basechan-sync-queue-changed', handleQueueChange);
      unsubscribe();
      clearInterval(interval);
    };
  }, [trustedIdentity, triggerSync, updateLengths]);

  return { isOnline, isSyncing, queueLength, failedLength, triggerSync };
}

