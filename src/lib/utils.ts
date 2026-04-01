import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, isValid } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: any) {
  const nameStr = String(name || '');
  if (!nameStr || nameStr === 'undefined') return 'US';
  return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'US';
}

/**
 * Purges HTML tags and trims whitespace from user-provided strings.
 */
export function sanitizeString(input: string): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>?/gm, '') // Strip HTML tags
    .trim();
}

/**
 * Basic memory-based rate limiter for client-side actions.
 */
const rateLimitMap = new Map<string, number[]>();

export function isRateLimited(key: string, limit: number = 5, windowMs: number = 10000): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(key) || [];
  
  // Filter for timestamps within the current window
  const validTimestamps = timestamps.filter(ts => now - ts < windowMs);
  
  if (validTimestamps.length >= limit) {
    return true;
  }
  
  validTimestamps.push(now);
  rateLimitMap.set(key, validTimestamps);
  return false;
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

/**
 * Safe date formatting utility to prevent RangeError: Invalid time value.
 */
export function formatDateSafe(date: any, formatStr: string, fallback: string = 'N/A'): string {
  if (!date) return fallback;
  
  try {
    const dateObj = new Date(date);
    if (!isValid(dateObj)) {
      // If numeric but potentially formatted as timestamp seconds instead of ms
      if (typeof date === 'number' && date < 10000000000) {
        const fixedDate = new Date(date * 1000);
        if (isValid(fixedDate)) return format(fixedDate, formatStr);
      }
      return fallback;
    }
    return format(dateObj, formatStr);
  } catch (e) {
    console.warn("[Date Formatting Anomaly]", e);
    return fallback;
  }
}
