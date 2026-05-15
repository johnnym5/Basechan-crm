/**
 * BSIhub Firebase Configuration
 * Task 4: Decoupling sensitive keys from source code using environment variables.
 */

const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value && process.env.NODE_ENV === 'production') {
    throw new Error(`Critical Environment Variable Missing: ${key}`);
  }
  return value || "";
};

export const firebaseConfig = {
  apiKey: getEnv('NEXT_PUBLIC_FIREBASE_API_KEY'),
  authDomain: getEnv('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID'),
  storageBucket: getEnv('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnv('NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnv('NEXT_PUBLIC_FIREBASE_APP_ID'),
  measurementId: getEnv('NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID'),
};
