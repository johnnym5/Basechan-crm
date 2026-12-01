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
  stageHistory?: { stage?: string; changedAt?: number }[];
  estimatedStageDates?: Record<string, unknown>;
}

export function getStageDateRows(
  stageHistory: { stage?: string; changedAt?: number }[],
  estimatedStageDates: Record<string, unknown> = {},
) {
  const actualDates = new Map<string, number>();
  for (const event of stageHistory) {
    if (event.stage && typeof event.changedAt === "number" && Number.isFinite(event.changedAt)) {
      actualDates.set(event.stage, event.changedAt);
    }
  }
  return APPLICATION_PRIMARY_STAGES.map((stage) => {
    const estimate = estimatedStageDates[stage.label];
    return {
      stage,
      estimatedAt: typeof estimate === "number" && Number.isFinite(estimate) ? estimate : undefined,
      actualAt: actualDates.get(stage.label),
    };
  });
}

export function MaterialTimelineStepper({
  currentStage,
  stageHistory = [],
  estimatedStageDates = {},
}: MaterialTimelineStepperProps) {
  const currentIndex = useMemo(() => {
    const index = APPLICATION_PRIMARY_STAGES.findIndex(
      (s) => s.label === currentStage
    );
    return index;
  }, [currentStage]);
  const dateRows = useMemo(() => getStageDateRows(stageHistory, estimatedStageDates), [stageHistory, estimatedStageDates]);

  return (
    <div className="min-w-[920px] space-y-2 py-1">
      <div className="grid grid-cols-[76px_repeat(9,minmax(0,1fr))] items-center gap-1 text-center text-xs text-slate-700">
        <span className="text-left font-semibold">Est. Date</span>
        {dateRows.map(({ stage, estimatedAt }) => <span key={stage.id}>{estimatedAt !== undefined ? formatDateSafe(estimatedAt, "dd-MM-yy") : "—"}</span>)}
      </div>
      <div className="grid grid-cols-[76px_repeat(9,minmax(0,1fr))] items-center gap-1">
        <span className="text-left text-xs font-semibold text-slate-700">Stage</span>
        {APPLICATION_PRIMARY_STAGES.map((stage, index) => {
          const isCompleted = currentIndex >= 0 && index < currentIndex;
          const isCurrent = index === currentIndex;
          const initials = ["SO", "RF", "AP", "S", "L", "TP", "CR", "VA", "EC"][index];
          return <div key={stage.id} className="flex min-w-0 items-center">
            {index > 0 && <span className={cn("h-0.5 flex-1", isCompleted || isCurrent ? "bg-emerald-400" : "bg-slate-200")} />}
            <TooltipProvider><Tooltip><TooltipTrigger asChild><span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold", isCompleted || isCurrent ? "bg-emerald-500 text-white" : "border border-dashed border-slate-300 bg-white text-slate-500")}>{isCompleted ? <Check className="size-4" /> : initials}</span></TooltipTrigger><TooltipContent><p className="font-semibold">{stage.label}</p></TooltipContent></Tooltip></TooltipProvider>
            {index < APPLICATION_PRIMARY_STAGES.length - 1 && <span className={cn("h-0.5 flex-1", isCompleted ? "bg-emerald-400" : "bg-slate-200")} />}
          </div>;
        })}
      </div>
      <div className="grid grid-cols-[76px_repeat(9,minmax(0,1fr))] items-center gap-1 text-center text-xs text-slate-700">
        <span className="text-left font-semibold">Actual Date</span>
        {dateRows.map(({ stage, actualAt }) => {
          return <span key={stage.id}>{actualAt !== undefined ? formatDateSafe(actualAt, "dd-MM-yy") : "—"}</span>;
        })}
      </div>
      <div className="grid grid-cols-[76px_repeat(9,minmax(0,1fr))] gap-1 text-center text-[10px] text-slate-500">
        <span />{APPLICATION_PRIMARY_STAGES.map((stage) => <span key={stage.id} className="truncate" title={stage.label}>{stage.label}</span>)}
      </div>
    </div>
  );
}
