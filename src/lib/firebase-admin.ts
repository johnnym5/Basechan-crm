import * as admin from 'firebase-admin';

/**
 * basechan crm Firebase Admin SDK Initializer
 * This ensures the Admin SDK is only initialized once on the server.
 */
export function getFirebaseAdmin() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID || 'basechan-crm',
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace escaped newlines if provided in env var
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
      databaseURL: `https://${process.env.FIREBASE_PROJECT_ID || 'basechan-crm'}.firebaseio.com`
    });
  }
  return admin;
}

export const adminDb = getFirebaseAdmin().firestore();
