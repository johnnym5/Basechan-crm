"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertTriangle, RefreshCcw, Home, GraduationCap } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class GlobalErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("basechan crm Portal Anomaly Detected:", error, errorInfo);
    
    // Persist locally in IndexedDB to prevent loss during crash/refresh
    if (typeof window !== 'undefined') {
      import('@/lib/db').then(({ dbOps }) => {
        dbOps.save('system_logs', {
          id: crypto.randomUUID(),
          type: 'error',
          message: error.message,
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          timestamp: Date.now(),
          updatedAt: Date.now()
        }, false); // skipQueue = false, so it syncs up to Firestore when online
      }).catch((e) => console.error("Failed to write to local system logs:", e));
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-4">
          <div className="mb-10 text-center">
            <div className="mx-auto w-14 h-14 bg-destructive rounded-2xl flex items-center justify-center shadow-lg mb-4 animate-pulse">
              <AlertTriangle className="text-white w-8 h-8" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Portal Interrupted</h1>
            <p className="text-sm font-bold text-destructive uppercase tracking-[0.2em] mt-1">Operational Safety Protocol Active</p>
          </div>

          <Card className="w-full max-w-xl shadow-2xl border-none overflow-hidden">
            <div className="h-2 bg-destructive"></div>
            <CardHeader className="bg-slate-50/50 p-8">
              <CardTitle className="text-xl font-bold text-slate-900">Safety Fallback Initialized</CardTitle>
              <CardDescription className="text-slate-500 font-medium uppercase text-[10px] tracking-widest mt-1">
                An anomaly was detected in the portal.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="p-4 bg-slate-100 rounded-xl border border-slate-200">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Internal Fault Details</p>
                <p className="text-xs font-mono text-slate-600 break-words italic">
                  {this.state.error?.message || "Undefined Operational Anomaly"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <Button 
                  onClick={this.handleReset}
                  className="h-14 font-black uppercase tracking-widest gap-2 bg-primary hover:bg-primary/90"
                >
                  <RefreshCcw className="w-4 h-4" />
                  Attempt Recovery
                </Button>
                <Button 
                  variant="outline"
                  asChild
                  className="h-14 font-black uppercase tracking-widest gap-2"
                >
                  <a href="/">
                    <Home className="w-4 h-4" />
                    Return to Landing
                  </a>
                </Button>
              </div>
            </CardContent>
            <div className="p-4 bg-slate-50 border-t text-center">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.3em]">
                basechan crm Resilience Portal v1.0
              </p>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
