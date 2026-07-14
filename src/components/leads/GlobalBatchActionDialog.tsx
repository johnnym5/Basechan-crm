"use client";

import { useUIStore } from "@/store/useUIStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const BATCH_CONFIG = {
  edit: {
    title: "Batch Edit Records",
    description: "Apply changes to all selected student records at once. This is a bulk operation.",
    icon: RefreshCw,
    iconBg: "bg-[#EADDFF] text-[#4F378B]",
    actionLabel: "Apply Changes",
    actionClass: "bg-[#4F378B] text-white hover:bg-[#3f2d70]",
  },
  convert: {
    title: "Batch Convert to Students",
    description:
      "Convert all selected leads into active Student records. Each lead will move through the enrollment pipeline.",
    icon: RefreshCw,
    iconBg: "bg-[#DDEEDC] text-[#2D6A3E]",
    actionLabel: "Convert All",
    actionClass: "bg-[#2D6A3E] text-white hover:bg-[#256234]",
  },
  delete: {
    title: "Batch Delete Records",
    description:
      "Permanently remove all selected records. This action cannot be undone from the UI — data will remain in IndexedDB until the next hard purge.",
    icon: Trash2,
    iconBg: "bg-[#FFDAD6] text-[#8C1D18]",
    actionLabel: "Delete All",
    actionClass: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  },
};

/**
 * GlobalBatchActionDialog
 * ─────────────────────────────────────────────────────────────────────────
 * Globally mounted dialog driven by `useUIStore.activeBatchAction`.
 * Wire to a specific list's batch bar by calling `openBatchAction('convert')`.
 *
 * Mount once in: src/app/layout.tsx  →  <GlobalBatchActionDialog />
 */
export function GlobalBatchActionDialog() {
  const { activeBatchAction, closeBatchAction } = useUIStore();

  const isOpen = Boolean(activeBatchAction);
  const config = activeBatchAction ? BATCH_CONFIG[activeBatchAction] : null;

  const handleConfirm = () => {
    // Placeholder: dispatch the actual batch mutation here
    console.log(`[Batch Action] Executing: ${activeBatchAction}`);
    closeBatchAction();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeBatchAction()}>
      <DialogContent
        className={cn(
          "max-w-md w-full rounded-[28px] border-none p-0 shadow-2xl",
          "bg-[#FFFBFE] dark:bg-[#1C1B1F] overflow-hidden"
        )}
      >
        {config && (
          <>
            {/* Header */}
            <DialogHeader className="flex flex-col items-start gap-3 p-6 pb-4">
              <div className={cn("w-12 h-12 rounded-[20px] flex items-center justify-center", config.iconBg)}>
                <config.icon className="w-6 h-6" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                  {config.title}
                </DialogTitle>
                <DialogDescription className="mt-1 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {config.description}
                </DialogDescription>
              </div>
            </DialogHeader>

            {/* Destructive warning for delete */}
            {activeBatchAction === "delete" && (
              <div className="mx-6 mb-4 flex gap-3 rounded-2xl bg-[#FFDAD6]/50 p-4">
                <AlertTriangle className="w-5 h-5 text-[#8C1D18] shrink-0 mt-0.5" />
                <p className="text-sm text-[#8C1D18] leading-relaxed">
                  <strong>Warning:</strong> This will permanently delete the selected records from the active view.
                </p>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 p-6 pt-2 border-t border-[#E7E0EC] dark:border-white/10">
              <Button
                variant="ghost"
                onClick={closeBatchAction}
                className="rounded-full font-semibold"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                className={cn("rounded-full px-6 font-semibold", config.actionClass)}
              >
                {config.actionLabel}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
