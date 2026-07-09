"use client";

import { CloudOff } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

export function OfflineIndicator() {
  const { isOnline } = useNetworkStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-[70] -translate-x-1/2 px-4 sm:left-auto sm:right-5 sm:translate-x-0">
      <div className="flex items-center gap-2 rounded-full bg-[#FFF8E6] px-4 py-2 text-sm font-semibold text-[#725B00] ring-1 ring-[#F8E6B8]">
        <CloudOff className="h-4 w-4" />
        Offline mode. Local changes will sync later.
      </div>
    </div>
  );
}
