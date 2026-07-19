"use client";

import { Student } from "@/lib/types";
import { getInitials, cn } from "@/lib/utils";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";

interface MaterialLeadRowItemProps {
  student: Student;
  onClick: () => void;
  isSelected?: boolean;
}

// ── Badge Helpers ────────────────────────────────────────────────────────
function getStatusConfig(status: string) {
  const map: Record<string, { label: string; bg: string; text: string }> = {
    Lead:      { label: "Lead",      bg: "bg-slate-100",   text: "text-slate-600" },
    Contacted: { label: "Contacted", bg: "bg-blue-100",    text: "text-blue-700" },
    Applied:   { label: "Applied",   bg: "bg-amber-100",   text: "text-amber-700" },
    Reviewing: { label: "Reviewing", bg: "bg-orange-100",  text: "text-orange-700" },
    Accepted:  { label: "Accepted",  bg: "bg-green-100",   text: "text-green-700" },
    Enrolled:  { label: "Enrolled",  bg: "bg-purple-100",  text: "text-purple-700" },
    Withdrawn: { label: "Withdrawn", bg: "bg-red-100",     text: "text-red-700" },
  };
  return map[status] || { label: status, bg: "bg-muted", text: "text-muted-foreground" };
}

function getModelConfig(model: string | undefined) {
  if (model === "B2B") return { label: "Partner", bg: "bg-blue-50", text: "text-blue-600" };
  return { label: "Direct", bg: "bg-slate-100", text: "text-slate-500" };
}

export function MaterialLeadRowItem({ student, onClick, isSelected }: MaterialLeadRowItemProps) {
  const statusCfg = getStatusConfig(student.status);
  const modelCfg = getModelConfig(student.businessModel);

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-3xl cursor-pointer transition-all duration-200",
        "bg-surface hover:bg-surface-variant hover:shadow-md",
        isSelected ? "ring-2 ring-primary bg-primary/5" : "border border-border/50"
      )}
    >
      {/* 1. Avatar & Basic Info */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary text-lg">
          {getInitials(student.name)}
        </div>
        <div className="flex flex-col min-w-0">
          <h3 className="text-base font-semibold text-foreground truncate">{student.name}</h3>
          <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
            {student.email && (
              <span className="flex items-center gap-1.5 truncate">
                <Mail className="w-3.5 h-3.5" />
                <span className="truncate">{student.email}</span>
              </span>
            )}
            {student.phone && (
              <span className="flex items-center gap-1.5 shrink-0 hidden md:flex">
                <Phone className="w-3.5 h-3.5" />
                {student.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 2. Target Info (University/Course) */}
      <div className="flex-1 min-w-0 hidden sm:flex flex-col gap-1.5 text-sm text-muted-foreground">
        {student.university && (
          <span className="flex items-center gap-1.5 truncate">
            <GraduationCap className="w-3.5 h-3.5 shrink-0 text-primary/70" />
            <span className="truncate">{student.university}</span>
          </span>
        )}
        {student.country && (
          <span className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-amber-500/70" />
            <span className="truncate">{student.country}</span>
          </span>
        )}
      </div>

      {/* 3. Soft Badge Chips */}
      <div className="flex items-center gap-2 shrink-0 mt-3 sm:mt-0">
        <span className={cn(
          "px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase transition-colors",
          statusCfg.bg,
          statusCfg.text
        )}>
          {statusCfg.label}
        </span>
        <span className={cn(
          "px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase transition-colors",
          modelCfg.bg,
          modelCfg.text
        )}>
          {modelCfg.label}
        </span>
      </div>
    </div>
  );
}
