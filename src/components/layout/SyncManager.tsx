"use client";

import React from "react";
import { RefreshCw, CheckCircle2, CloudOff, AlertCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useSyncStore } from "@/store/useSyncStore";
import { cn } from "@/lib/utils";

export function SyncManager() {
  const status = useSyncStore((state) => state.status);
  const queue = useSyncStore((state) => state.queue);
  const lastSyncedTime = useSyncStore((state) => state.lastSyncedTime);
  const triggerSync = useSyncStore((state) => state.triggerSync);

  // Dynamic Trigger Configuration
  const getTriggerConfig = () => {
    switch (status) {
      case "synced":
        return {
          label: "SYNCED",
          icon: <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />,
          className:
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20",
        };
      case "syncing":
        return {
          label: "SYNCING...",
          icon: <RefreshCw className="h-3 w-3 animate-spin text-blue-600 dark:text-blue-400" />,
          className:
            "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 hover:bg-blue-500/20",
        };
      case "offline":
        return {
          label: `QUEUED (${queue.length})`,
          icon: <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />,
          className:
            "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20 hover:bg-amber-500/20",
        };
      case "error":
        return {
          label: "SYNC ERROR",
          icon: <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />,
          className:
            "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20 hover:bg-rose-500/20",
        };
    }
  };

  const trigger = getTriggerConfig();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer outline-none focus:ring-2 focus:ring-primary/20",
            trigger.className
          )}
        >
          {trigger.icon}
          <span className="tracking-wider uppercase font-black text-[10px]">
            {trigger.label}
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-80 rounded-2xl p-0 overflow-hidden shadow-xl border border-border/60 bg-card text-foreground"
      >
        {/* ── 1. Header ── */}
        <div
          className={cn(
            "p-4 border-b flex items-center justify-between",
            status === "synced" && "bg-emerald-500/10 border-emerald-500/20",
            status === "syncing" && "bg-blue-500/10 border-blue-500/20",
            status === "offline" && "bg-amber-500/10 border-amber-500/20",
            status === "error" && "bg-rose-500/10 border-rose-500/20"
          )}
        >
          <div className="flex items-center gap-2.5">
            {status === "synced" && (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            )}
            {status === "syncing" && (
              <RefreshCw className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
            )}
            {status === "offline" && (
              <CloudOff className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            )}
            {status === "error" && (
              <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
            )}
            <div>
              <p className="text-xs font-bold capitalize text-foreground">
                {status === "synced"
                  ? "Cloud Synced"
                  : status === "syncing"
                  ? "Sync in Progress"
                  : status === "offline"
                  ? "Offline / Queued"
                  : "Sync Failed"}
              </p>
              {lastSyncedTime && (
                <p className="text-[10px] text-muted-foreground">
                  Last synced: {lastSyncedTime}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── 2. Body (Queue List) ── */}
        <div className="p-3">
          {queue.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500/80 mb-2" />
              <p className="text-xs font-semibold text-foreground">
                All changes saved
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Your local database is fully up to date.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-muted">
              <div className="px-1 pb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Pending Sync Queue ({queue.length})
                </span>
              </div>
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl border border-muted bg-muted/30 hover:bg-muted/50 transition-colors border-l-4 border-l-amber-500 flex flex-col gap-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">
                      {item.action}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── 3. Footer ── */}
        <div className="p-3 border-t border-muted bg-muted/20 flex items-center justify-end">
          <Button
            size="sm"
            onClick={() => triggerSync()}
            disabled={status === "syncing"}
            className="rounded-full text-xs font-semibold px-4 h-8 gap-1.5 shadow-sm"
          >
            {status === "syncing" ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Syncing...
              </>
            ) : status === "error" ? (
              <>
                <RefreshCw className="h-3.5 w-3.5" /> Retry Sync
              </>
            ) : (
              <>
                <RefreshCw className="h-3.5 w-3.5" /> Sync Now
              </>
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
