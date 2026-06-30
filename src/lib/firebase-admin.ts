/**
 * Firebase Admin SDK Initializer (with graceful fallback)
 *
 * Initialization Strategy:
 *   1. FIREBASE_SERVICE_ACCOUNT_JSON env var  → use service account cert (production)
 *   2. GOOGLE_APPLICATION_CREDENTIALS        → application default creds (GCP / App Hosting)
 *   3. No credentials available              → exports null, routes fall back to Client SDK
 */

import type { App } from 'firebase-admin/app';

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'basechan-crm';

let _adminDb: FirebaseFirestore.Firestore | null = null;
let _adminAuth: import('firebase-admin/auth').Auth | null = null;
let _initialized = false;

function tryInitAdmin(): { db: FirebaseFirestore.Firestore; auth: import('firebase-admin/auth').Auth } | null {
  if (_initialized) return _adminDb ? { db: _adminDb, auth: _adminAuth! } : null;
  _initialized = true;

  try {
    // Dynamically import to avoid bundling issues
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const admin = require('firebase-admin');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getFirestore } = require('firebase-admin/firestore');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getAuth } = require('firebase-admin/auth');

    let app: App;

    if (admin.apps.length > 0) {
      app = admin.apps[0];
    } else {
      const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

      if (serviceAccountJson) {
        const serviceAccount = JSON.parse(serviceAccountJson);
        app = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: PROJECT_ID,
        });
      } else {
        // Application Default Credentials (works in Firebase App Hosting / Cloud Run / GCP)
        app = admin.initializeApp({
          credential: admin.credential.applicationDefault(),
          projectId: PROJECT_ID,
        });
      }
    }

    _adminDb = getFirestore(app);
    _adminAuth = getAuth(app);
    console.log('[Admin SDK] Initialized successfully via', process.env.FIREBASE_SERVICE_ACCOUNT_JSON ? 'service account' : 'application default credentials');
    return { db: _adminDb!, auth: _adminAuth! };
  } catch (e: any) {
    console.warn('[Admin SDK] Initialization failed — API routes will use Client SDK fallback:', e.message);
    return null;
  }
}

export function getAdminServices() {
  return tryInitAdmin();
}

export const isServerAdminActive = true;
