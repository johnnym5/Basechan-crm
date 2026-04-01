"use client";

import { useEffect, useState } from 'react';
import { processSyncQueue, setupRemoteListeners } from '@/lib/sync';
import { useAuth } from '@/context/AuthContext';

export function useSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const { profile } = useAuth();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);

    // Initial sync
    triggerSync();

    // Setup remote listeners for real-time updates from other staff
    // Pass profile to ensure we only listen to authorized collections
    const unsubscribe = setupRemoteListeners(profile);

    // Periodic sync check
    const interval = setInterval(triggerSync, 30000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
      clearInterval(interval);
    };
  }, [profile]);

  const triggerSync = async () => {
    if (navigator.onLine) {
      setIsSyncing(true);
      await processSyncQueue();
      setIsSyncing(false);
    }
  };

  return { isOnline, isSyncing, triggerSync };
}
