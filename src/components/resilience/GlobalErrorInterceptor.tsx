"use client";

import { useEffect } from "react";
import { useActionableError } from "@/hooks/use-actionable-error";

export function GlobalErrorInterceptor() {
  const { triggerError } = useActionableError();

  useEffect(() => {
    // 1. Catch unhandled promise rejections (e.g., silent async errors, sync failures)
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      // Prevent the default browser console error if desired (optional)
      // event.preventDefault();
      
      const error = event.reason;
      console.error("[Anti-Silent] Caught Unhandled Rejection:", error);

      // Determine the exact error or fallback to a generic network failure
      const errorMessage = error?.message || String(error);
      
      let what = "A background process failed";
      let why = "We encountered an unexpected error while processing data.";
      let actionLabel = "Refresh Page";
      let onAction = () => window.location.reload();

      // Example parsing logic based on known error signatures
      if (errorMessage.toLowerCase().includes("network") || errorMessage.toLowerCase().includes("fetch")) {
        what = "Connection Lost";
        why = "We couldn't reach the server to complete your request.";
        actionLabel = "Check Connection & Retry";
      } else if (errorMessage.includes("indexeddb") || errorMessage.includes("sync")) {
        what = "Offline Sync Failed";
        why = "Changes saved locally couldn't be pushed to the cloud.";
        actionLabel = "Retry Sync";
      } else if (errorMessage.toLowerCase().includes("auth") || errorMessage.toLowerCase().includes("token")) {
        what = "Session Expired";
        why = "Your security token has expired and we couldn't securely save your data.";
        actionLabel = "Log In Again";
        onAction = () => { window.location.href = "/login"; };
      }

      triggerError({
        what,
        why: errorMessage || why, // Inject specific message if available
        actionLabel,
        onAction,
      });
    };

    // 2. Global Fetch Interceptor Override
    // We proxy the native window.fetch to catch HTTP errors that are otherwise silent
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);
        
        // If the fetch succeeds but returns an HTTP error code (e.g., 500, 403)
        if (!response.ok) {
          triggerError({
            what: "Server Request Failed",
            why: `The server responded with an error (${response.status}).`,
            actionLabel: "Try Again",
          });
        }
        return response;
      } catch (error: any) {
        // If the fetch fails entirely (e.g., DNS resolution failed, offline)
        triggerError({
          what: "Network Request Failed",
          why: "We couldn't reach the server. Please check your internet connection.",
          actionLabel: "Refresh Page",
          onAction: () => window.location.reload(),
        });
        throw error;
      }
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.fetch = originalFetch; // Restore original fetch on unmount
    };
  }, [triggerError]);

  return null; // This is a logic-only component
}
