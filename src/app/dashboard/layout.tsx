"use client";

import { AppShell } from "@/components/layout/AppShell";
import { ModalProvider } from "@/app/dashboard/leads-management/ModalProvider";
import { useSync } from "@/hooks/useSync";
import { useNotices } from "@/hooks/useNotices";
import { Badge } from "@/components/ui/badge";
import {
  Cloud,
  CloudOff,
  RefreshCcw,
  Activity,
  Loader2,
  Megaphone,
  X,
  Bell,
  Target,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { safeExecute, cn, formatDateSafe } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOnline, isSyncing } = useSync();
  const { notices = [] } = useNotices();
  const { loading: authLoading, profile, user, isSuperAdmin, accessState, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [lastSync, setLastSync] = useState<string>("Just now");
  const [showCriticalBanner, setShowCriticalBanner] = useState(true);

  // Track which notifications have been acknowledged in the current session
  const [acknowledgedIds, setAcknowledgedIds] = useState<Set<string>>(new Set());

  // Redirection Guard aligned with Master Admin bypass
  useEffect(() => {
    if (authLoading) return;

    const isAuthorized = accessState === "ready" && !!user && !user.isAnonymous && (!!profile || isSuperAdmin);

    if (!isAuthorized) {
      if (pathname !== '/login') {
        router.replace("/login");
      }
    }
  }, [profile, user, authLoading, isSuperAdmin, accessState, router, pathname]);

  // Priority: High-Impact Lead Alerts
  const leadAlert = useMemo(() => {
    if (!Array.isArray(notices)) return null;
    return notices.find(n =>
      !acknowledgedIds.has(n.id) &&
      n.title === 'New Lead Captured' &&
      !n.readAt
    );
  }, [notices, acknowledgedIds]);

  // Standard Popup Notices
  const latestPopupNotice = useMemo(() => {
    if (!Array.isArray(notices)) return null;
    // We filter for non-critical/non-lead notices that haven't been acknowledged
    return notices.find(n =>
      !acknowledgedIds.has(n.id) &&
      n.type !== 'critical' &&
      n.title !== 'New Lead Captured'
    );
  }, [notices, acknowledgedIds]);

  const criticalNotice = useMemo(() => {
    if (!Array.isArray(notices)) return null;
    return notices.find(n => n.type === 'critical');
  }, [notices]);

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

  const acknowledgeNotice = (id: string) => {
    setAcknowledgedIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  // Consolidated Loading State
  if (authLoading || accessState === "claimsLoading" || (user && !user.isAnonymous && accessState === "ready" && !profile && !isSuperAdmin)) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground animate-pulse">
          Loading Please wait...
        </p>
        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-2">Verifying Personnel Credentials</p>
      </div>
    );
  }

  if (user && !user.isAnonymous && accessState === "accessSetupRequired") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg rounded-3xl border-none bg-muted/40">
          <CardContent className="space-y-4 p-8 text-center">
            <ShieldCheck className="mx-auto size-10 text-primary" />
            <h1 className="text-xl font-semibold">Access setup required</h1>
            <p className="text-sm text-muted-foreground">Your signed-in account does not have an active CRM access assignment. Ask your administrator to verify your role and agency access. Profile fields cannot activate access.</p>
            <Button variant="outline" onClick={() => void logout()}>Sign out</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Final Guard to prevent rendering children if redirect is pending or unauthorized
  const isAuthorized = accessState === "ready" && !!user && !user.isAnonymous && (!!profile || isSuperAdmin);
  if (!isAuthorized) return null;

  return (
    <AppShell>
      {/* Mission Critical Lead Overlay System */}
      {leadAlert && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0d1e30]/80 backdrop-blur-md p-4 animate-in fade-in duration-500">
          <Card className="w-full max-w-lg bg-card border-none shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-primary/20">
            <div className="h-2 bg-[#cab348] w-full animate-pulse"></div>
            <CardContent className="p-10 text-center space-y-8">
              <div className="size-24 rounded-[2rem] bg-primary/5 flex items-center justify-center mx-auto mb-4 border border-primary/10 relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 animate-ping" />
                <Target className="size-12 text-primary relative z-10" />
              </div>
              <div className="space-y-3">
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black uppercase text-[9px] tracking-[0.3em] px-4 h-6">
                  Incoming Transmission
                </Badge>
                <h2 className="text-4xl font-black tracking-tighter text-foreground uppercase leading-none">New Candidate Profile</h2>
                <p className="text-muted-foreground font-bold uppercase text-[10px] tracking-widest leading-relaxed max-w-sm mx-auto">
                  {leadAlert.content}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => acknowledgeNotice(leadAlert.id)}
                  className="h-14 font-black uppercase tracking-widest text-[10px] border-slate-200"
                >
                  Ignore Alert
                </Button>
                <Button
                  onClick={() => {
                    acknowledgeNotice(leadAlert.id);
                    router.push('/dashboard/leads');
                  }}
                  className="h-14 font-black uppercase tracking-widest text-[10px] shadow-2xl shadow-primary/20 bg-primary"
                >
                  Access Leads Hub
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              <div className="pt-2">
                <p className="text-[8px] font-black uppercase text-slate-300 tracking-[0.5em]">Basechan CRM Registry</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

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
              className="p-1 hover:bg-white/20 rounded-xl transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Persistent Notification Popup Terminal */}
      {latestPopupNotice && (
        <div className="fixed bottom-24 right-6 z-[100] w-80 animate-in slide-in-from-right-4 duration-500">
          <Card className="border-none shadow-2xl bg-card overflow-hidden ring-1 ring-primary/10">
            <div className="h-1 bg-primary w-full"></div>
            <CardContent className="p-5">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-black uppercase text-slate-900 truncate">{latestPopupNotice.title}</p>
                    <button onClick={() => acknowledgeNotice(latestPopupNotice.id)} className="text-slate-300 hover:text-slate-600 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-1 leading-relaxed line-clamp-3">
                    {latestPopupNotice.content}
                  </p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">
                      {formatDateSafe(latestPopupNotice.createdAt, 'h:mm a')}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => acknowledgeNotice(latestPopupNotice.id)}
                      className="h-7 px-3 text-[9px] font-black uppercase tracking-widest"
                    >
                      Acknowledge
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          {isSyncing && (
            <Badge variant="secondary" className="bg-primary/10 backdrop-blur-xl shadow-2xl border-primary/20 text-primary gap-2 px-4 py-1.5 animate-in fade-in slide-in-from-bottom-2">
              <RefreshCcw className="w-3.5 h-3.5 animate-spin" />
              <span className="text-[10px] font-black uppercase tracking-widest">Syncing</span>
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
            Last Update: {lastSync}
          </span>
        </div>
      </div>

      <ModalProvider />

      <div className={cn("transition-all duration-500", (criticalNotice && showCriticalBanner) ? "pt-12" : "pt-0")}>
        {children}
      </div>
    </AppShell>
  );
}

