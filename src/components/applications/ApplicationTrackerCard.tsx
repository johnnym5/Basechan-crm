"use client";

import { useMemo } from "react";
import { Building2, ChevronRight, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MaterialTimelineStepper } from "./MaterialTimelineStepper";
import { APPLICATION_EXCEPTION_STAGE_LABELS } from "./types";
import type { ApplicationDashboardRecord } from "./types";
import { cn } from "@/lib/utils";

interface ApplicationTrackerCardProps {
  record: ApplicationDashboardRecord;
  onClick: (record: ApplicationDashboardRecord) => void;
}

export function ApplicationTrackerCard({ record, onClick }: ApplicationTrackerCardProps) {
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
    <div
      onClick={() => onClick(record)}
      className="group rounded-[28px] bg-[#FFFBFE] p-5 ring-1 ring-[#E7E0EC] transition-all hover:bg-white hover:ring-[#D0C4D8] cursor-pointer"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        
        {/* Left Side: Identity */}
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px] bg-[#F1ECF4] text-lg font-semibold text-[#4F378B]">
            {initials}
          </div>
          <div>
            <h3 className="text-base font-medium text-slate-900 capitalize tracking-tight">
              {record.studentName.toLowerCase()}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="truncate max-w-[180px]">{record.studentEmail}</span>
              {record.studentPhone && (
                <>
                  <span className="text-slate-300">•</span>
                  <span>{record.studentPhone}</span>
                </>
              )}
            </div>
            
            {/* Metadata Badges */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge className="rounded-full border-0 bg-[#F1ECF4] px-3 py-0.5 text-xs font-medium text-slate-600">
                {record.businessModel}
              </Badge>
              <Badge className="rounded-full border-0 bg-[#F1ECF4] px-3 py-0.5 text-xs font-medium text-slate-600">
                Pref. Order: 1
              </Badge>
              <Badge className={cn("rounded-full border-0 px-3 py-0.5 text-xs font-medium", badgeColor)}>
                {record.stage}
              </Badge>
            </div>
          </div>
        </div>

        {/* Right Side: Academic Intent & Actions */}
        <div className="flex flex-col items-start gap-3 lg:items-end lg:text-right">
          <div className="flex items-start gap-3 lg:flex-row-reverse">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[#EADDFF]/50 text-[#4F378B]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">{record.institution}</p>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 lg:justify-end">
                <GraduationCap className="h-4 w-4 text-slate-400" />
                <span className="truncate max-w-[220px]">{record.program}</span>
              </div>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            className="mt-2 h-9 rounded-full px-4 text-sm font-semibold text-[#4F378B] hover:bg-[#EADDFF]/50 lg:mt-0"
          >
            View Actions
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stepper (Only render for primary flow) */}
      {!isException && (
        <div className="mt-6 pt-4 border-t border-[#E7E0EC]/60">
          <MaterialTimelineStepper 
            currentStage={record.stage} 
            createdAt={record.createdAt} 
            updatedAt={record.updatedAt} 
          />
        </div>
      )}
    </div>
  );
}
