"use client";

import React, { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MaterialErrorBoundaryProps {
  children: ReactNode;
  moduleName?: string;
}

interface MaterialErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class MaterialErrorBoundary extends Component<
  MaterialErrorBoundaryProps,
  MaterialErrorBoundaryState
> {
  public state: MaterialErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): MaterialErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Module failed to load:", error, errorInfo);

    if (typeof window !== "undefined") {
      import("@/lib/db")
        .then(({ dbOps }) =>
          dbOps.save(
            "system_logs",
            {
              id: crypto.randomUUID(),
              type: "module_error",
              message: error.message,
              stack: error.stack,
              componentStack: errorInfo.componentStack,
              timestamp: Date.now(),
              updatedAt: Date.now(),
            },
            false
          )
        )
        .catch((loggingError) => console.error("Failed to persist module error", loggingError));
    }
  }

  private retry = () => {
    this.setState({ hasError: false, error: undefined });
  };

  public render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <section className="rounded-[32px] bg-[#FFFBFE] p-6 ring-1 ring-[#E7E0EC]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[20px] bg-[#FFDAD6] text-[#8C1D18]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-950">
                This module failed to load
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {this.props.moduleName || "This CRM module"} hit a recoverable error. The rest of the workspace is still available.
              </p>
              {this.state.error?.message ? (
                <p className="mt-3 rounded-2xl bg-[#F7F2FA] px-4 py-3 font-mono text-xs text-slate-600">
                  {this.state.error.message}
                </p>
              ) : null}
            </div>
          </div>
          <Button
            type="button"
            onClick={this.retry}
            className="rounded-full bg-[#4F378B] px-5 text-white hover:bg-[#3f2d70]"
          >
            <RefreshCcw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </section>
    );
  }
}
