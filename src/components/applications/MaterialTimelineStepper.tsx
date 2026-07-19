"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { APPLICATION_PRIMARY_STAGES } from "./types";
import { cn, formatDateSafe } from "@/lib/utils";

interface MaterialTimelineStepperProps {
  currentStage: string;
  createdAt: number;
  updatedAt: number;
}

export function MaterialTimelineStepper({
  currentStage,
  createdAt,
  updatedAt,
}: MaterialTimelineStepperProps) {
  const currentIndex = useMemo(() => {
    const index = APPLICATION_PRIMARY_STAGES.findIndex(
      (s) => s.label === currentStage
    );
    return index;
  }, [currentStage]);

  return (
    <div className="w-full mt-4 pb-2">
      <div className="relative flex justify-between items-center w-full px-2">
        {/* Background Line */}
        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-[2px] bg-[#E7E0EC] z-0" />
        
        {/* Progress Line */}
        {currentIndex > 0 && (
          <div 
            className="absolute left-4 top-1/2 -translate-y-1/2 h-[2px] bg-[#4F378B] z-0 transition-all duration-500 ease-in-out"
            style={{ width: `calc(${(currentIndex / (APPLICATION_PRIMARY_STAGES.length - 1)) * 100}% - 2rem)` }}
          />
        )}

        <TooltipProvider>
          {APPLICATION_PRIMARY_STAGES.map((stage, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isFuture = index > currentIndex;

            // Generate some mock estimated dates for the tooltip based on creation time
            const estimatedDate = createdAt + index * 3 * 24 * 60 * 60 * 1000;
            const actualDate = isCompleted || isCurrent ? (isCurrent ? updatedAt : estimatedDate) : null;

            return (
              <Tooltip key={stage.id}>
                <TooltipTrigger asChild>
                  <div className="relative z-10 flex flex-col items-center group cursor-pointer">
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300",
                        isCompleted
                          ? "bg-[#4F378B] text-white"
                          : isCurrent
                          ? "bg-[#EADDFF] ring-[3px] ring-[#4F378B] text-[#4F378B]"
                          : "bg-white border-2 border-[#CAC4D0] text-transparent"
                      )}
                    >
                      {isCompleted && <Check className="w-3 h-3" />}
                      {isCurrent && <div className="w-2 h-2 rounded-full bg-[#4F378B] animate-pulse" />}
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 text-white border-none rounded-xl text-xs px-3 py-2 shadow-xl">
                  <p className="font-semibold mb-1">{stage.label}</p>
                  <div className="flex flex-col gap-0.5 text-slate-300 text-[10px]">
                    <span>Est: {formatDateSafe(estimatedDate, "MMM d, yyyy")}</span>
                    {actualDate && (
                      <span className="text-white">Actual: {formatDateSafe(actualDate, "MMM d, yyyy")}</span>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </TooltipProvider>
      </div>
    </div>
  );
}
