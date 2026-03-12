
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase";

/**
 * Robust Logger for the BSIhub Terminal.
 * Synchronizes faults and operations to the global audit trail without interrupting the user.
 */
export async function logSystemAction(
  action: string, 
  details: string, 
  performedBy: string = "System", 
  type: 'info' | 'warning' | 'critical' | 'error' = 'info'
) {
  try {
    // Pure client-side logging
    await addDoc(collection(db, "system_logs"), {
      action,
      details,
      performedBy,
      performedByName: performedBy === "System" ? "Automated Terminal" : performedBy,
      type,
      createdAt: Timestamp.now(),
      terminalId: "CORE_BSI_NODE"
    });
  } catch (e) {
    // Fail silently on static hosting to ensure continued operation
    console.error("Logger synchronization failed", e);
  }
}

export function swallowError(e: any, context: string) {
  console.warn(`[Fault Bypassed] ${context}:`, e);
  // Log locally but attempt synchronization
  logSystemAction(`Anomaly in ${context}`, e?.message || String(e), "System", "error");
}
