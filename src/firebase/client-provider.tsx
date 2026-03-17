'use client';

import React, { useEffect, useState } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';
import { FirebaseApp } from 'firebase/app';
import { Firestore } from 'firebase/firestore';
import { Auth } from 'firebase/auth';

export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  const [instances, setInstances] = useState<{
    app: FirebaseApp;
    firestore: Firestore;
    auth: Auth;
  } | null>(null);

  useEffect(() => {
    // Idempotent initialization on the client
    const { app, firestore, auth } = initializeFirebase();
    setInstances({ app, firestore, auth });
  }, []);

  // During SSR or until initialized, we provide null instances but DON'T block rendering
  // to prevent "Internal Server Error" or blank hydration mismatches.
  return (
    <FirebaseProvider
      app={instances?.app as any}
      firestore={instances?.firestore as any}
      auth={instances?.auth as any}
    >
      {children}
    </FirebaseProvider>
  );
}
