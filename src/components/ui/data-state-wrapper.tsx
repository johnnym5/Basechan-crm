"use client";

import React from "react";
import { FolderOpen, AlertTriangle, RefreshCw, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// ──────────── Loading State ────────────
export function MaterialLoadingState() {
  return (
    <div className="flex flex-col gap-3 w-full p-4 animate-pulse">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex gap-4 p-4 rounded-3xl bg-card border border-border/50 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-muted shrink-0" />
          <div className="flex flex-col gap-3 flex-1 justify-center">
            <div className="h-4 w-1/3 bg-muted rounded-full" />
            <div className="h-3 w-1/4 bg-muted rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ──────────── Empty State ────────────
export interface MaterialEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function MaterialEmptyState({
  icon = <FolderOpen className="w-12 h-12" />,
  title,
  description,
  actionLabel,
  onAction,
}: MaterialEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-[28px] bg-secondary/30 dark:bg-secondary/10 border border-border/40">
      <div className="w-20 h-20 flex items-center justify-center rounded-[24px] bg-secondary text-secondary-foreground mb-6 shadow-sm">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-foreground tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          className="rounded-full gap-2 px-6 h-12 text-sm font-bold tracking-wide shadow-md hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

// ──────────── Error State ────────────
export interface MaterialErrorStateProps {
  what: string;
  why: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function MaterialErrorState({
  what,
  why,
  actionLabel = "Retry",
  onAction,
}: MaterialErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 rounded-[28px] bg-destructive/10 dark:bg-destructive/20 border border-destructive/20 text-center">
      <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-destructive/20 text-destructive mb-4">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-destructive mb-2 tracking-tight">{what}</h3>
      <p className="text-sm text-destructive/80 max-w-sm mb-6 leading-relaxed">{why}</p>
      {onAction && (
        <Button
          onClick={onAction}
          variant="outline"
          className="rounded-full gap-2 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive h-11 px-6 font-bold transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

// ──────────── State Wrapper ────────────
export interface DataStateWrapperProps {
  status: "loading" | "error" | "success";
  isEmpty?: boolean;
  errorDetails?: MaterialErrorStateProps;
  emptyProps?: MaterialEmptyStateProps;
  children: React.ReactNode;
  className?: string;
}

export function DataStateWrapper({
  status,
  isEmpty,
  errorDetails,
  emptyProps,
  children,
  className,
}: DataStateWrapperProps) {
  return (
    <div className={cn("w-full relative min-h-[300px]", className)}>
      <AnimatePresence mode="wait">
        {status === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <MaterialLoadingState />
          </motion.div>
        )}
        
        {status === "error" && errorDetails && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex flex-col justify-center"
          >
            <MaterialErrorState {...errorDetails} />
          </motion.div>
        )}

        {status === "success" && isEmpty && emptyProps && (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex flex-col justify-center"
          >
            <MaterialEmptyState {...emptyProps} />
          </motion.div>
        )}

        {status === "success" && !isEmpty && (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full h-full"
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
