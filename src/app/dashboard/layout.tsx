"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useSync } from "@/hooks/useSync";
import { Badge } from "@/components/ui/badge";
import { Cloud, CloudOff, RefreshCcw } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOnline, isSyncing } = useSync();

  return (
    <AppShell>
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
        {isSyncing && (
          <Badge variant="secondary" className="bg-white/80 backdrop-blur shadow-sm border-blue-100 text-blue-600 gap-2 px-3 py-1">
            <RefreshCcw className="w-3 h-3 animate-spin" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Syncing</span>
          </Badge>
        )}
        <Badge 
          variant="outline" 
          className={`shadow-sm border-none px-3 py-1 gap-2 ${
            isOnline ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
          }`}
        >
          {isOnline ? <Cloud className="w-3 h-3" /> : <CloudOff className="w-3 h-3" />}
          <span className="text-[10px] font-bold uppercase tracking-widest">
            {isOnline ? 'Terminal Online' : 'Terminal Offline'}
          </span>
        </Badge>
      </div>
      {children}
    </AppShell>
  );
}
