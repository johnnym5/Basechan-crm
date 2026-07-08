"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

// ---------- Root, Trigger, Close (re-export) ----------
const MaterialPopUpCard = DialogPrimitive.Root;
const MaterialPopUpCardTrigger = DialogPrimitive.Trigger;
const MaterialPopUpCardClose = DialogPrimitive.Close;
const MaterialPopUpCardPortal = DialogPrimitive.Portal;

// ---------- Overlay ----------
const MaterialPopUpCardOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/40 backdrop-blur-sm",
      "data-[state=open]:animate-in data-[state=closed]:animate-out",
      "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    )}
    {...props}
  />
));
MaterialPopUpCardOverlay.displayName = "MaterialPopUpCardOverlay";

// ---------- Content ----------
interface MaterialPopUpCardContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /** Maximum width preset */
  size?: "sm" | "md" | "lg" | "xl" | "full";
  /** Hide the default close button */
  hideClose?: boolean;
}

const sizeMap: Record<string, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[90vw]",
};

const MaterialPopUpCardContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  MaterialPopUpCardContentProps
>(({ className, children, size = "md", hideClose = false, ...props }, ref) => (
  <MaterialPopUpCardPortal>
    <MaterialPopUpCardOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        // Positioning
        "fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%]",
        // Sizing
        "w-[calc(100%-2rem)]",
        sizeMap[size],
        // Material 3 Surface Card
        "rounded-[28px] border-0",
        "bg-slate-50 dark:bg-slate-900",
        // Soft elevation via tinted overlay
        "shadow-[0_8px_32px_rgba(0,0,0,0.08)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.32)]",
        // Padding & layout
        "p-0 overflow-hidden",
        // Animations
        "duration-300",
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]",
        "data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]",
        className
      )}
      {...props}
    >
      {children}
      {!hideClose && (
        <DialogPrimitive.Close
          className={cn(
            "absolute right-4 top-4 z-20",
            "h-10 w-10 rounded-full flex items-center justify-center",
            "bg-slate-200/60 dark:bg-slate-700/60",
            "hover:bg-slate-300/80 dark:hover:bg-slate-600/80",
            "text-slate-600 dark:text-slate-300",
            "transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40",
          )}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </MaterialPopUpCardPortal>
));
MaterialPopUpCardContent.displayName = "MaterialPopUpCardContent";

// ---------- Header ----------
const MaterialPopUpCardHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "px-6 pt-6 pb-4 flex flex-col gap-1",
      className
    )}
    {...props}
  />
);
MaterialPopUpCardHeader.displayName = "MaterialPopUpCardHeader";

// ---------- Footer ----------
const MaterialPopUpCardFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-200/60 dark:border-slate-700/40",
      className
    )}
    {...props}
  />
);
MaterialPopUpCardFooter.displayName = "MaterialPopUpCardFooter";

// ---------- Title ----------
const MaterialPopUpCardTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100",
      className
    )}
    {...props}
  />
));
MaterialPopUpCardTitle.displayName = "MaterialPopUpCardTitle";

// ---------- Description ----------
const MaterialPopUpCardDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-slate-500 dark:text-slate-400", className)}
    {...props}
  />
));
MaterialPopUpCardDescription.displayName = "MaterialPopUpCardDescription";

// ---------- Body (scrollable region) ----------
const MaterialPopUpCardBody = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("px-6 py-2 overflow-y-auto max-h-[60vh]", className)}
    {...props}
  />
);
MaterialPopUpCardBody.displayName = "MaterialPopUpCardBody";

// ---------- Animated Step Container (for carousel navigation) ----------
interface AnimatedStepProps {
  direction: number; // 1 = forward, -1 = backward
  stepKey: string | number;
  children: React.ReactNode;
  className?: string;
}

const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 200 : -200,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -200 : 200,
    opacity: 0,
  }),
};

function AnimatedStep({ direction, stepKey, children, className }: AnimatedStepProps) {
  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={stepVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn("w-full", className)}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export {
  MaterialPopUpCard,
  MaterialPopUpCardTrigger,
  MaterialPopUpCardClose,
  MaterialPopUpCardPortal,
  MaterialPopUpCardOverlay,
  MaterialPopUpCardContent,
  MaterialPopUpCardHeader,
  MaterialPopUpCardFooter,
  MaterialPopUpCardTitle,
  MaterialPopUpCardDescription,
  MaterialPopUpCardBody,
  AnimatedStep,
};
