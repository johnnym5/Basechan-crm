"use client";

import { useActionableError } from "@/hooks/use-actionable-error";

/**
 * ═════════════════════════════════════════════════════════════════
 * Example 1: Explicit Error Handling (e.g., Payment Failure)
 * ═════════════════════════════════════════════════════════════════
 * In this scenario, we catch an expected error (e.g., a declined card)
 * and use the 3-part UI to explicitly tell the user what happened,
 * why it happened, and what to do next.
 */
export function usePaymentProcessor() {
  const { triggerError } = useActionableError();

  const processPayment = async (amount: number) => {
    try {
      // Simulate API call to Stripe or payment provider
      await mockPaymentApi(amount);
      return { success: true };
    } catch (error: any) {
      if (error.code === "card_declined") {
        // Trigger the 3-part Actionable Error UI instead of a generic toast
        triggerError({
          what: "Your payment didn't go through.",
          why: "Your card was declined.",
          actionLabel: "Check details or try another card",
          onAction: () => {
            // e.g., open a modal to update payment method or focus the card input
            console.log("Opening payment method modal...");
          },
        });
      } else {
        // Fallback for unexpected payment errors
        triggerError({
          what: "Payment Failed",
          why: "An unexpected error occurred while processing your payment.",
          actionLabel: "Try Again",
        });
      }
      return { success: false };
    }
  };

  return { processPayment };
}


/**
 * ═════════════════════════════════════════════════════════════════
 * Example 2: Simulating a Silent Background Sync Failure
 * ═════════════════════════════════════════════════════════════════
 * In this scenario, an offline-first system tries to sync data in the 
 * background. If it fails (e.g., session expired), it throws an error 
 * that isn't caught locally.
 * 
 * Our `GlobalErrorInterceptor` (listening for "unhandledrejection")
 * will automatically catch this and pop the Actionable Error UI.
 */
export function useBackgroundSync() {
  
  const pushToFirebase = async (leadData: any) => {
    // We simulate an unhandled rejection by NOT wrapping this in try/catch
    // and explicitly throwing an error matching the interceptor's rules.
    
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate a Firebase token expiry error
    throw new Error("Lead not saved to cloud. Your session expired (auth/id-token-expired).");
    
    // The GlobalErrorInterceptor will catch this, parse it, and show:
    // What: Session Expired
    // Why: Lead not saved to cloud. Your session expired (auth/id-token-expired).
    // Action: Log In Again
  };

  const saveLead = async (leadData: any) => {
    // 1. Save locally to IndexedDB (succeeds)
    console.log("Saved to IndexedDB:", leadData);

    // 2. Trigger background cloud sync but DON'T await it directly to block the UI,
    // or allow it to fail silently if the component unmounts.
    // Notice there is no .catch() here. This creates an unhandled rejection.
    pushToFirebase(leadData); 
  };

  return { saveLead };
}


// Mock helper
async function mockPaymentApi(amount: number) {
  // Simulate a hardcoded decline
  throw { code: "card_declined", message: "The issuing bank declined the transaction." };
}
