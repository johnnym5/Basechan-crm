
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: any) {
  const nameStr = String(name || '');
  if (!nameStr) return 'U';
  return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
}

/**
 * Robust error safety wrapper.
 * Ensures critical functional logic can "bruteforce" its way through anomalies.
 */
export function safeExecute<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch (e) {
    console.warn("[Safe Execution Bypass] Anomaly encountered:", e);
    return fallback;
  }
}
