"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Client-Side Redirector
 * Gracefully transitions legacy dynamic URLs to the new search-param based profile view.
 */
export function Redirector() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (params?.id) {
      router.replace(`/dashboard/leads-management/profile/?id=${params.id}`);
    } else {
      router.replace('/dashboard/leads-management');
    }
  }, [params, router]);

  return (
    <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 text-center">
        Re-routing Profile Transmission...<br/>
        <span className="text-[8px] opacity-60">Portal Redirection in Progress</span>
      </p>
    </div>
  );
}
