/**
 * basechan crm Firebase Configuration
 * Pulls from environment variables with stable fallbacks for development and production.
 */

// Resilient Environment Fetcher
// Returns the system value or the hardcoded project fallback to prevent terminal crashes.
const getEnv = (key: string, fallback: string): string => {
  return process.env[key] || fallback;
};

export const firebaseConfig = {
  apiKey: getEnv('NEXT_PUBLIC_FIREBASE_API_KEY', 'AIzaSyAilbYzutws5TPt5FbnXx0wYW4SwcknvbQ'),
  authDomain: getEnv('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', 'basechan-crm.firebaseapp.com'),
  projectId: getEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID', 'basechan-crm'),
  storageBucket: getEnv('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET', 'basechan-crm.firebasestorage.app'),
  messagingSenderId: getEnv('NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', '593967590237'),
  appId: getEnv('NEXT_PUBLIC_FIREBASE_APP_ID', '1:593967590237:web:4ae55312a72766fb7b96b4'),
  measurementId: getEnv('NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID', 'G-SZV19H1M13'),
};
