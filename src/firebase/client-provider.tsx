
'use client';

import React, { useEffect, useState } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth } from 'firebase/auth';

/**
 * FirebaseClientProvider
 * Handles idempotent initialization of Firebase services on the client.
 * Refined for Next.js 15 'output: export' stability to prevent Internal Server Errors.
 */
export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  const [instances, setInstances] = useState<{
    app: FirebaseApp;
    firestore: Firestore;
    auth: Auth;
  } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const { app, firestore, auth } = initializeFirebase();
      setInstances({ app, firestore, auth });
    } catch (error) {
      console.error('[Terminal Error] Firebase initialization failed:', error);
    }
  }, []);

  // During initial SSR pass and until first mount, render a stable hydration-safe shell.
  if (!mounted || !instances) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
          Initializing Terminal...
        </p>
      </div>
    );
  }

  return (
    <FirebaseProvider
      app={instances.app}
      firestore={instances.firestore}
      auth={instances.auth}
    >
      {children}
    </FirebaseProvider>
  );
}
