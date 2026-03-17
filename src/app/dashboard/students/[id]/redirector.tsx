"use client";

import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

/**
 * Legacy Profile Redirector
 * Gracefully transitions legacy dynamic URLs to the new search-param based profile view.
 */
export function Redirector() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (params?.id) {
      router.replace(`/dashboard/students/profile/?id=${params.id}`);
    }
  }, [params, router]);

  return (
    <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
        Re-routing Dossier Transmission...
      </p>
    </div>
  );
}
