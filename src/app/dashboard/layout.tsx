"use client";

import { AppShell } from "@/components/layout/AppShell";
import { useSync } from "@/hooks/useSync";
import { useNotices } from "@/hooks/useNotices";
import { Badge } from "@/components/ui/badge";
import { Cloud, CloudOff, RefreshCcw, Activity, Loader2, Megaphone, X } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { safeExecute } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOnline, isSyncing } = useSync();
  const { notices } = useNotices();
  const { user, loading: authLoading, profile } = useAuth();
  const router = useRouter();
  const [lastSync, setLastSync] = useState<string>("Just now");
  const [showCriticalBanner, setShowCriticalBanner] = useState(true);

  const criticalNotice = useMemo(() => {
    return notices.find(n => n.type === 'critical');
  }, [notices]);

  // Hardened Auth Guard: Resilience against redirect-on-retry cycles
  useEffect(() => {
    if (authLoading) return;

    // Verify local session storage before forcing a login redirect
    const sessionUid = typeof window !== 'undefined' ? localStorage.getItem('bsihub_session_uid') : null;
    
    // Only redirect if authentication is definitively finished, NO user is present, AND no session uid exists.
    // This allows the system to recover state after an error without dumping the user to login.
    if (!user && !sessionUid) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (isSyncing) {
      setLastSync("Updating...");
    } else {
      const timer = setTimeout(() => {
        setLastSync(safeExecute(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), "N/A"));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isSyncing]);

  // Use theme-aware background for loading state
  if (authLoading && !profile) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground animate-pulse">
          Synchronizing Session...
        </p>
      </div>
    );
  }

  return (
    <AppShell>
      {/* Sticky Critical Notice Banner */}
      {criticalNotice && showCriticalBanner && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-destructive text-destructive-foreground px-4 py-3 shadow-2xl animate-in slide-in-from-top duration-500">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Megaphone className="w-5 h-5 animate-bounce" />
              <div>
                <p className="text-xs font-black uppercase tracking-widest">Alert: {criticalNotice.title}</p>
                <p className="text-[10px] font-bold opacity-90 truncate max-w-[200px] sm:max-w-none">{criticalNotice.content}</p>
              </div>
            </div>
            <button 
              onClick={() => setShowCriticalBanner(false)}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Connectivity Telemetry */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          {isSyncing && (
            <Badge variant="secondary" className="bg-primary/10 backdrop-blur-xl shadow-2xl border-primary/20 text-primary gap-2 px-4 py-1.5 animate-in fade-in slide-in-from-bottom-2">
              <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest">Syncing Data</span>
            </Badge>
          )}
          <Badge 
            variant="outline" 
            className={cn(
              "shadow-2xl border-none px-4 py-1.5 gap-2 backdrop-blur-xl transition-colors",
              isOnline ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
            )}
          >
            {isOnline ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </Badge>
        </div>
        <div className="bg-background/80 backdrop-blur border rounded-full px-3 py-1 flex items-center gap-2 shadow-sm border-border">
          <Activity className="w-3 h-3 text-muted-foreground" />
          <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">
            Last Pulse: {lastSync}
          </span>
        </div>
      </div>
      
      <div className={cn("transition-all duration-500", criticalNotice && showCriticalBanner ? "pt-12" : "pt-0")}>
        {children}
      </div>
    </AppShell>
  );
}
