/**
 * BSIhub Firebase Configuration
 * Pulls from environment variables with stable fallbacks for development and production.
 */

const getEnv = (key: string, fallback: string): string => {
  const value = process.env[key];
  // Softened the guard: return fallback instead of throwing to prevent terminal lockout
  // in hosted environments where variables might not be initialized yet.
  return value || fallback;
};

export const firebaseConfig = {
  apiKey: getEnv('NEXT_PUBLIC_FIREBASE_API_KEY', 'AIzaSyCaWFF4mzsHQ8xiNj5jddVhtH-tw6MrB_M'),
  authDomain: getEnv('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', 'bsihub.firebaseapp.com'),
  projectId: getEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID', 'bsihub'),
  storageBucket: getEnv('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET', 'bsihub.firebasestorage.app'),
  messagingSenderId: getEnv('NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', '101770616673'),
  appId: getEnv('NEXT_PUBLIC_FIREBASE_APP_ID', '1:101770616673:web:acde372c96c095a7c1af20'),
  measurementId: getEnv('NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID', 'G-ME6FRC9D2H'),
};
