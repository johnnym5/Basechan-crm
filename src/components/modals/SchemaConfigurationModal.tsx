"use client";

import React, { useMemo } from "react";
import { SlidersHorizontal, Lock, CheckCircle2, Eye, EyeOff } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

import { useUIStore } from "@/store/useUIStore";
import { useSchemaStore, Field } from "@/store/useSchemaStore";
import { cn } from "@/lib/utils";

interface SchemaConfigurationModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function SchemaConfigurationModal({
  isOpen,
  onClose,
}: SchemaConfigurationModalProps) {
  // Global modal state handlers
  const storeModalType = useUIStore((state) => state.modalType);
  const storeCloseModal = useUIStore((state) => state.closeModal);

  const isModalOpen =
    isOpen !== undefined
      ? isOpen
      : storeModalType === "schema-config" || storeModalType === "stage-settings";

  const handleClose = onClose || storeCloseModal;

  // Zustand schema store
  const fields = useSchemaStore((state) => state.fields);
  const toggleRequiredStatus = useSchemaStore((state) => state.toggleRequiredStatus);
  const toggleTableVisibility = useSchemaStore((state) => state.toggleTableVisibility);

  const leadFields = useMemo(
    () => fields.filter((f) => f.module === "lead"),
    [fields]
  );
  const applicationFields = useMemo(
    () => fields.filter((f) => f.module === "application"),
    [fields]
  );

  const renderFieldList = (fieldList: Field[]) => (
    <div className="flex flex-col gap-2">
      {fieldList.map((field) => (
        <div
          key={field.id}
          className="rounded-xl border border-border/60 bg-card hover:bg-muted/50 p-3.5 flex items-center justify-between transition-colors flex-wrap gap-2"
        >
          {/* Left Side (Info & Badges) */}
          <div className="flex items-center gap-3">
            <span className="font-medium text-sm text-foreground">
              {field.label}
            </span>
            <Badge
              variant="secondary"
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            >
              {field.type}
            </Badge>
            {field.isSystemLocked && (
              <Badge
                variant="outline"
                className="text-[10px] font-bold px-2 py-0.5 rounded-full border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800 gap-1"
              >
                <Lock className="w-2.5 h-2.5" />
                System Core
              </Badge>
            )}
          </div>

          {/* Right Side (Table Visibility + Required Controls) */}
          <div className="flex items-center gap-6">
            {/* Show in Table Column Toggle */}
            <div className="flex items-center gap-2">
              {field.isVisibleInTable ? (
                <Eye className="w-3.5 h-3.5 text-primary" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-muted-foreground opacity-60" />
              )}
              <span
                className={cn(
                  "text-xs font-medium transition-colors",
                  field.isVisibleInTable
                    ? "text-foreground font-semibold"
                    : "text-muted-foreground opacity-60"
                )}
              >
                Show Column
              </span>
              <Switch
                checked={field.isVisibleInTable}
                disabled={field.isSystemLocked}
                onCheckedChange={(checked) =>
                  toggleTableVisibility(field.id, checked)
                }
              />
            </div>

            {/* Required Field Toggle */}
            <div className="flex items-center gap-2 pl-2 border-l border-border/40">
              <span
                className={cn(
                  "text-xs font-medium transition-colors",
                  field.isRequired
                    ? "text-primary font-semibold"
                    : "text-muted-foreground opacity-60"
                )}
              >
                {field.isRequired ? "Required" : "Optional"}
              </span>
              <Switch
                checked={field.isRequired}
                disabled={field.isSystemLocked}
                onCheckedChange={(checked) =>
                  toggleRequiredStatus(field.id, checked)
                }
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="flex flex-col max-h-[85vh] w-full max-w-4xl rounded-[28px] bg-background text-foreground p-0 overflow-hidden border-none shadow-xl">
        <Tabs defaultValue="leads" className="flex flex-col h-full min-h-0">
          {/* ── 1. Static Header ── */}
          <div className="shrink-0 p-6 pb-0 border-b border-muted">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                    Configure Schema Fields & Table Columns
                  </DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                    Toggle visible table columns and field requirement constraints for Lead and Application workflows.
                  </DialogDescription>
                </div>
              </div>
            </div>

            {/* Header Tabs */}
            <TabsList className="grid w-full grid-cols-2 max-w-md mb-2">
              <TabsTrigger value="leads" className="rounded-xl font-medium text-xs">
                Leads ({leadFields.length})
              </TabsTrigger>
              <TabsTrigger value="applications" className="rounded-xl font-medium text-xs">
                Applications ({applicationFields.length})
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ── 2. Scrollable Body ── */}
          <div className="flex-1 overflow-y-auto scrollbar-hide p-6">
            <TabsContent value="leads" className="m-0 focus-visible:outline-none">
              {renderFieldList(leadFields)}
            </TabsContent>
            <TabsContent value="applications" className="m-0 focus-visible:outline-none">
              {renderFieldList(applicationFields)}
            </TabsContent>
          </div>

          {/* ── 3. Pinned Footer ── */}
          <div className="shrink-0 p-4 border-t border-muted bg-background/80 backdrop-blur flex justify-between items-center">
            <div className="flex items-center gap-2 text-xs text-muted-foreground pl-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
              Changes auto-save instantly to schema store
            </div>
            <Button
              type="button"
              onClick={handleClose}
              className="rounded-full font-semibold px-6"
            >
              Done
            </Button>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
