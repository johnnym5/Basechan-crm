import { initializeFirebase } from "@/firebase";

/**
 * basechan crm Firebase Instance Provider
 * Consolidates initialization to prevent "[DEFAULT] app already exists" errors
 * which trigger Internal Server Errors during Next.js hydration.
 */
const services = initializeFirebase();

export const auth = services.auth;
export const db = services.firestore;
export const app = services.firebaseApp;
