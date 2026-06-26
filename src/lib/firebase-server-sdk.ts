import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Clean Firebase Initializer for Server-Side API Routes.
 * Does NOT use 'use client' and does NOT import React hooks.
 * This ensures compatibility with Next.js Edge/Server runtimes.
 */
export function initializeServerFirebase() {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  return {
    app,
    auth: getAuth(app),
    db: getFirestore(app)
  };
}

const services = initializeServerFirebase();
export const serverDb = services.db;
export const serverAuth = services.auth;
