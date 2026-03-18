
"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useSync } from "@/hooks/useSync";
import { Badge } from "@/components/ui/badge";
import { Cloud, CloudOff, RefreshCcw, Activity, AlertTriangle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { safeExecute } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOnline, isSyncing } = useSync();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [lastSync, setLastSync] = useState<string>("Just now");
  const [syncError, setSyncError] = useState(false);

  // Auth Guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (isSyncing) {
      setLastSync("Processing...");
      setSyncError(false);
    } else {
      const timer = setTimeout(() => {
        setLastSync(safeExecute(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), "N/A"));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isSyncing]);

  if (authLoading || !user) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-900">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 animate-pulse">
          Authenticating Terminal Node...
        </p>
      </div>
    );
  }

  return (
    <AppShell>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          {isSyncing && (
            <Badge variant="secondary" className="bg-primary/10 backdrop-blur shadow-lg border-primary/20 text-primary gap-2 px-4 py-1.5 animate-in fade-in slide-in-from-bottom-2">
              <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest">Synchronizing Dossiers</span>
            </Badge>
          )}
          {syncError && (
            <Badge variant="destructive" className="shadow-lg border-none px-4 py-1.5 gap-2 animate-bounce">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-widest">Sync Pulse Anomaly</span>
            </Badge>
          )}
          <Badge 
            variant="outline" 
            className={`shadow-lg border-none px-4 py-1.5 gap-2 backdrop-blur-md ${
              isOnline ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
            }`}
          >
            {isOnline ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">
              {isOnline ? 'Terminal Online' : 'Terminal Offline'}
            </span>
          </Badge>
        </div>
        <div className="bg-white/80 backdrop-blur border rounded-full px-3 py-1 flex items-center gap-2 shadow-sm border-slate-100">
          <Activity className="w-3 h-3 text-slate-400" />
          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
            Last Telemetery Pulse: {lastSync}
          </span>
        </div>
      </div>
      {children}
    </AppShell>
  );
}
