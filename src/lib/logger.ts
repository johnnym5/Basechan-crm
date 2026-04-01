import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Robust Clinical Logger for the BSIhub Terminal.
 * Synchronizes mission-critical operations to the global audit trail.
 */
export async function logSystemAction(
  action: string, 
  details: string, 
  performedBy: string = "System", 
  type: 'info' | 'warning' | 'critical' | 'error' = 'info'
) {
  try {
    // Standardize "System" identification
    const actor = performedBy === "System" ? "Automated Protocol" : performedBy;
    
    await addDoc(collection(db, "system_logs"), {
      action,
      details,
      performedBy: actor,
      type,
      createdAt: Timestamp.now(),
      terminalId: "BSI_CORE_HUB"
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