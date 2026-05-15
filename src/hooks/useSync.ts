"use client";

import { useEffect, useState, useCallback } from 'react';
import { processSyncQueue, setupRemoteListeners } from '@/lib/sync';
import { useAuth } from '@/context/AuthContext';

export function useSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const { profile } = useAuth();

  const triggerSync = useCallback(async () => {
    if (typeof window !== 'undefined' && navigator.onLine) {
      setIsSyncing(true);
      try {
        await processSyncQueue();
      } finally {
        setIsSyncing(false);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Only update state if it actually changed to prevent render loops
    const currentOnline = navigator.onLine;
    if (isOnline !== currentOnline) {
      setIsOnline(currentOnline);
    }

    // Initial sync
    triggerSync();

    // Setup remote listeners for real-time updates from other staff
    const unsubscribe = setupRemoteListeners(profile);

    // Periodic sync check
    const interval = setInterval(triggerSync, 60000); // Check every minute instead of 30s

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
      clearInterval(interval);
    };
  }, [profile, triggerSync]);

  return { isOnline, isSyncing, triggerSync };
}
