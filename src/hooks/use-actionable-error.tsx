import React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";

interface ActionableErrorOptions {
  what: string;
  why: string;
  actionLabel: string;
  onAction?: () => void;
}

export function useActionableError() {
  const { toast } = useToast();

  const triggerError = ({ what, why, actionLabel, onAction }: ActionableErrorOptions) => {
    toast({
      variant: "destructive",
      // Remove default padding/styling classes in global toaster if possible,
      // or we override here with inline styles/classes if Shadcn allows.
      // Shadcn's default destructive variant gives it a red border and red bg.
      // We will inject our Material 3 design directly into the toast content.
      className: "border-none bg-destructive/10 text-destructive rounded-[24px] p-4 shadow-xl",
      title: undefined, // We'll render title in the description block for full control
      description: (
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-destructive/20 flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6 text-destructive" />
            </div>
            <div className="flex flex-col gap-1 mt-0.5">
              <span className="font-bold text-base leading-tight tracking-tight text-destructive">
                {what}
              </span>
              <span className="text-sm text-destructive/80 leading-snug">
                {why}
              </span>
            </div>
          </div>
        </div>
      ),
      action: (
        <ToastAction
          altText={actionLabel}
          onClick={onAction}
          className="mt-2 w-full justify-center bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-full h-10 font-bold border-none transition-all"
        >
          {actionLabel}
        </ToastAction>
      ),
      duration: 10000,
    });
  };

  return { triggerError };
}
