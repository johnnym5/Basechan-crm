"use client";

import { useMemo } from "react";
import { Building2, CalendarDays, ChevronRight, GraduationCap, Mail, MessageSquare, Phone, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MaterialTimelineStepper } from "./MaterialTimelineStepper";
import { APPLICATION_EXCEPTION_STAGE_LABELS, APPLICATION_PIPELINE_STAGES } from "./types";
import type { ApplicationDashboardRecord } from "./types";
import { cn } from "@/lib/utils";

interface ApplicationTrackerCardProps {
  record: ApplicationDashboardRecord;
  onClick: (record: ApplicationDashboardRecord) => void;
  onStageChange: (record: ApplicationDashboardRecord, stage: string) => void;
  compact?: boolean;
}

export function ApplicationTrackerCard({ record, onClick, onStageChange, compact = false }: ApplicationTrackerCardProps) {
  // Generate initials for avatar
  const initials = useMemo(() => {
    const parts = record.studentName.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return record.studentName.substring(0, 2).toUpperCase();
  }, [record.studentName]);

  // Determine stage badge styling
  const isException = APPLICATION_EXCEPTION_STAGE_LABELS.has(record.stage);
  const isCompleted = record.stage === "Enrolled & Closed" || record.stage === "Visa Approved";
  const badgeColor = isException
    ? "bg-[#F9DEDC] text-[#B3261E]"
    : isCompleted
    ? "bg-[#DDEEDC] text-[#2D6A3E]"
    : "bg-[#EADDFF] text-[#4F378B]";

  return (
    <article onClick={() => onClick(record)} onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && onClick(record)} tabIndex={0} className={cn("cursor-pointer rounded-lg border border-slate-200 bg-white px-4 transition-colors hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:px-5", compact ? "py-2" : "py-4")}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#e2e9f6] text-base font-semibold text-slate-500">{initials}</div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><h3 className="truncate text-base font-semibold text-[#183b78]">{record.studentName}</h3>{record.flagged && <Badge className="rounded-full border-0 bg-red-50 text-red-700">● High priority</Badge>}</div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
              <span className="inline-flex min-w-0 items-center gap-1.5"><UserRound className="size-3.5" />Stu. ID: {record.studentId.slice(0, 8)}</span>
              {record.studentPhone && <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" />{record.studentPhone}</span>}
              {record.studentEmail && <span className="inline-flex min-w-0 items-center gap-1.5"><Mail className="size-3.5" /><span className="truncate">{record.studentEmail}</span></span>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="rounded-full border-0 bg-[#f3eefe] px-3 py-1 text-xs font-medium text-[#4F378B]">Pref. Order {record.preferenceOrder || 1}</Badge>
          {record.uiTag && <Badge className="rounded-full border-0 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">{record.uiTag}</Badge>}
          {record.taTag && <Badge className="rounded-full border-0 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">{record.taTag}</Badge>}
          <Badge className="rounded-full border-0 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-800">{record.businessModel}</Badge>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><Building2 className="size-4 text-slate-500" /><h4 className="text-lg font-semibold text-slate-950">{record.program}</h4></div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><GraduationCap className="size-4" />{record.institution}</p>
          <p className="mt-3 text-sm text-slate-700">Application ID <strong>{record.applicationId}</strong><span className="mx-2 text-slate-300">·</span>Intake: <strong>{record.intake}</strong></p>
        </div>
        <div className="flex flex-wrap items-center gap-2" onClick={(event) => event.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" className={cn("h-9 max-w-[280px] rounded-md border-blue-200 bg-blue-50 px-3 text-sm font-medium text-blue-700", isException && "border-red-200 bg-red-50 text-red-700")}><span className="truncate">● {record.stage}</span><ChevronRight className="ml-2 size-4 shrink-0" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">{APPLICATION_PIPELINE_STAGES.map((stage) => <DropdownMenuItem key={stage.id} onClick={() => onStageChange(record, stage.label)}>{stage.label}</DropdownMenuItem>)}</DropdownMenuContent>
          </DropdownMenu>
          <Button className="h-9 rounded-md bg-blue-600 px-4 text-white hover:bg-blue-700" onClick={() => onClick(record)}><MessageSquare className="mr-2 size-4" />Chat</Button>
        </div>
      </div>

      {!isException && !compact && <div className="overflow-x-auto rounded-lg border border-slate-200 px-4 py-3"><MaterialTimelineStepper currentStage={record.stage} stageHistory={Array.isArray(record.sourceApplication.stageHistory) ? record.sourceApplication.stageHistory as { stage?: string; changedAt?: number }[] : []} estimatedStageDates={record.sourceApplication.estimatedStageDates as Record<string, unknown> | undefined} /></div>}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1"><span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" />Created {new Date(record.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })} by {record.createdBy}</span><span className="inline-flex items-center gap-1.5"><UserRound className="size-3.5" />Agent <strong>{record.agentName}</strong></span></div>
        <span>Lead Medium/Source: <strong>{record.leadMedium} / {record.leadSource}</strong></span>
      </div>
    </article>
  );
}
