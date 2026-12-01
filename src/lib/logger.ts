import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import { getCurrentTrustedIdentity } from "@/lib/security/client-identity";

/**
 * Operational logger for the Basechan CRM audit trail.
 * Synchronizes mission-critical operations to the global audit trail.
 */
export async function logSystemAction(
  action: string, 
  details: string, 
  performedBy: string = "System", 
  type: 'info' | 'warning' | 'critical' | 'error' = 'info'
) {
  try {
    const identity = await getCurrentTrustedIdentity();
    if (!identity) return;

    // Standardize "System" identification
    const actor = performedBy === "System" ? "Automated Protocol" : performedBy;
    
    // In production, we write to 'system_logs' which is the source for 'AuditLogs'
    await addDoc(collection(db, "system_logs"), {
      action,
      details,
      performedBy: actor,
      performedByUid: identity.uid,
      agencyId: identity.agencyId,
      type,
      createdAt: Timestamp.now(),
      terminalId: "BASECHAN_CRM",
      platform: typeof window !== 'undefined' ? window.navigator.userAgent : 'Server'
    });
  } catch (e) {
    // Fail silently to ensure terminal continuity
    console.warn("[Logger Fail] Audit transmission failed", e);
  }
}

/**
 * Clinical Error Interceptor
 */
export function swallowError(e: any, context: string) {
  console.warn(`[Clinical Bypass] ${context}:`, e);
  logSystemAction(
    `Fault Detected in ${context}`, 
    e?.message || String(e), 
    "System Diagnostic", 
    "error"
  );
}
