"use client";

import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, Check, FileText, MessageSquare } from "lucide-react";
import type { Application, Student } from "@/lib/types";
import { APPLICATION_PRIMARY_STAGES } from "@/components/applications/types";
import { classifyStudentApplicationStage, getStudentApplicationStatusLabel, summarizeStudentApplications } from "@/lib/student-portal/application-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatDateSafe } from "@/lib/utils";

function StudentApplicationCard({ application, index }: { application: Application; index: number }) {
  const stage = classifyStudentApplicationStage(application);
  const reference = application.referenceId || application.id.slice(0, 8).toUpperCase();
  const status = getStudentApplicationStatusLabel(application);
  const offerReceived = stage.kind === "primary" && stage.label === "LOA/OL";
  const exception = stage.kind === "exception";

  return <article className="overflow-hidden rounded-xl border border-slate-200 bg-white">
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-5">
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><Building2 className="size-5" /></span>
        <div className="min-w-0"><p className="truncate text-base font-semibold text-slate-950">{application.university || "Institution not provided"}</p><p className="mt-1 truncate text-sm text-slate-600">{application.program || "Program not provided"}</p><p className="mt-2 text-xs text-slate-500">Application ID <span className="font-medium text-slate-800">{reference}</span></p></div>
      </div>
      <Badge className={cn("rounded-full border-0 px-3 py-1 text-xs font-medium", exception ? "bg-rose-50 text-rose-700" : offerReceived ? "bg-emerald-50 text-emerald-700" : stage.kind === "unknown" ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-blue-700")}>{status}</Badge>
    </div>

    <div className="grid gap-3 px-4 py-4 text-sm sm:grid-cols-3 sm:px-5">
      <div className="flex items-center gap-2 text-slate-600"><CalendarDays className="size-4 text-slate-400" /><span>Intake: <strong className="font-medium text-slate-900">{String(application.intake || "Not set")}</strong></span></div>
      <div className="flex items-center gap-2 text-slate-600"><FileText className="size-4 text-slate-400" /><span>Last updated: <strong className="font-medium text-slate-900">{formatDateSafe(application.updatedAt, "dd MMM yyyy")}</strong></span></div>
      {application.schoolId && <div className="truncate text-slate-600">Institution ref: <strong className="font-medium text-slate-900">{application.schoolId}</strong></div>}
    </div>

    {stage.kind === "primary" ? <div className="mx-4 mb-4 overflow-x-auto rounded-lg border border-slate-200 px-3 py-4 sm:mx-5">
      <div className="min-w-[760px]">
        <div className="mb-3 flex items-center justify-between"><h3 className="text-xs font-semibold text-slate-800">Application journey</h3><span className="text-[11px] text-slate-500">Step {stage.index + 1} of {APPLICATION_PRIMARY_STAGES.length}</span></div>
        <div className="grid grid-cols-9 gap-0">
          {APPLICATION_PRIMARY_STAGES.map((pipelineStage, stageIndex) => {
            const done = stageIndex < stage.index;
            const active = stageIndex === stage.index;
            const code = ["SO", "RF", "AP", "S", "L", "TP", "CR", "VA", "EC"][stageIndex];
            return <div key={pipelineStage.id} className="relative flex min-w-0 flex-col items-center gap-2 text-center">
              {stageIndex > 0 && <span className={cn("absolute right-1/2 top-4 h-0.5 w-full", done || active ? "bg-emerald-500" : "bg-slate-200")} />}
              <span className={cn("z-10 flex size-8 items-center justify-center rounded-full text-[10px] font-semibold", done || active ? "bg-emerald-500 text-white" : "border border-dashed border-slate-300 bg-white text-slate-500")}>{done ? <Check className="size-4" /> : code}</span>
              <span className={cn("max-w-[75px] text-[9px] leading-3", active ? "font-semibold text-slate-900" : "text-slate-500")}>{pipelineStage.label}</span>
            </div>;
          })}
        </div>
      </div>
    </div> : <div className={cn("mx-4 mb-4 rounded-lg px-4 py-3 text-sm sm:mx-5", exception ? "bg-rose-50 text-rose-800" : "bg-slate-50 text-slate-600")}>
      <p className="font-medium">{exception ? stage.label : "Progress not available"}</p>
      <p className="mt-1 text-xs opacity-80">{exception ? "This application is outside the standard admission journey. Contact your adviser for details." : `Current status: ${stage.label}. Your adviser can provide an update.`}</p>
    </div>}

    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5">
      <span className="text-xs text-slate-500">Preference {index + 1}</span>
      <div className="flex flex-wrap gap-2"><Button asChild size="sm" variant="outline" className="h-8 rounded-md bg-white text-xs"><Link href="/dashboard/documents">Documents</Link></Button><Button asChild size="sm" className="h-8 rounded-md bg-blue-600 text-xs text-white hover:bg-blue-700"><Link href="/dashboard/messages"><MessageSquare className="mr-1.5 size-3.5" />Contact adviser<ArrowRight className="ml-1 size-3.5" /></Link></Button></div>
    </div>
  </article>;
}

export function StudentApplicationsWorkspace({ student }: { student: Student }) {
  const applications = student.applications || [];
  const summary = summarizeStudentApplications(applications);

  return <div className="mx-auto w-full max-w-[1400px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">My Applications</h1><p className="mt-1 text-sm text-slate-600">Track your university applications and admission progress.</p></div>
      <div className="flex gap-2 text-xs"><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">{summary.total} total</span><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">{summary.active} active</span><span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700">{summary.offers} offers</span></div>
    </header>

    {applications.length ? <div className="space-y-4">{applications.map((application, index) => <StudentApplicationCard key={application.id} application={application} index={index} />)}</div> : <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Building2 className="size-6" /></span><h2 className="mt-4 text-lg font-semibold text-slate-900">No applications yet</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-600">Your adviser will add applications after you choose a course and institution.</p><Button asChild className="mt-4 h-9 rounded-md bg-blue-600 text-white hover:bg-blue-700"><Link href="/dashboard/programs">Explore programs<ArrowRight className="ml-2 size-4" /></Link></Button></section>}
  </div>;
}
