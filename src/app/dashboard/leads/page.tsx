
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

/**
 * Lead Terminal Redirector
 * Transitions authorized personnel from the standalone lead node to the 
 * unified Student Hub's Inflow tab.
 */
export default function LeadsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    // Re-route to the unified Hub with the Leads view active
    router.replace("/dashboard/students/?view=leads");
  }, [router]);

  return (
    <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
      <RefreshCw className="w-8 h-8 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
        Synchronizing Funnel Record...
      </p>
    </div>
  );
}
