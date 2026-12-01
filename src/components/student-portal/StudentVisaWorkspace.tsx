"use client";

import Link from "next/link";
import { AlertTriangle, CalendarDays, CheckCircle2, Clock3, FileCheck2, MessageSquare, Plane, ShieldCheck } from "lucide-react";
import type { Student } from "@/lib/types";
import { getVisaMilestones, type VisaMilestone } from "@/lib/student-portal/visa";
import { Button } from "@/components/ui/button";
import { cn, formatDateSafe } from "@/lib/utils";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const milestoneTone: Record<VisaMilestone["state"], string> = {
  complete: "bg-emerald-50 text-emerald-800",
  pending: "bg-amber-50 text-amber-800",
  scheduled: "bg-blue-50 text-blue-800",
  exception: "bg-rose-50 text-rose-800",
  unknown: "bg-slate-100 text-slate-600",
};

export function StudentVisaWorkspace({ students }: { students: Student[] }) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || "");
  const student = students.find((record) => record.id === selectedStudentId) || students[0];
  if (!student) return null;
  const milestones = getVisaMilestones(student);
  const hasRecordedMilestone = milestones.some((milestone) => milestone.state !== "unknown");
  const hasException = milestones.some((milestone) => milestone.state === "exception");

  return <div className="mx-auto w-full max-w-[1200px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Visa guidance</h1><p className="mt-1 text-sm text-slate-600">Recorded visa-related milestones linked to your profile.</p></div>
      {students.length > 1 && <Select value={student.id} onValueChange={setSelectedStudentId}><SelectTrigger className="h-9 w-full rounded-lg border-slate-200 text-xs sm:w-64"><SelectValue placeholder="Choose student" /></SelectTrigger><SelectContent>{students.map((record) => <SelectItem key={record.id} value={record.id}>{record.name}</SelectItem>)}</SelectContent></Select>}
      <Button asChild className="h-9 rounded-lg bg-blue-700 px-3 text-xs text-white hover:bg-blue-800"><Link href="/dashboard/messages"><MessageSquare className="mr-2 size-4" />Contact adviser</Link></Button>
    </header>

    <section className={cn("flex items-start gap-3 rounded-xl p-4", hasException ? "bg-rose-50 text-rose-900" : "bg-blue-50 text-blue-900")}>
      {hasException ? <AlertTriangle className="mt-0.5 size-5 shrink-0" /> : <ShieldCheck className="mt-0.5 size-5 shrink-0" />}
      <div><h2 className="text-sm font-semibold">{hasException ? "Please speak with your adviser" : "General information only"}</h2><p className="mt-1 text-xs leading-5 opacity-80">This page is not legal or immigration advice. Requirements depend on your circumstances; follow instructions from the relevant official authority and confirm next steps with your adviser.</p></div>
    </section>

    {hasRecordedMilestone ? <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{milestones.map((milestone) => {
      const Icon = milestone.id === "cas" ? FileCheck2 : milestone.id === "ihs" ? ShieldCheck : milestone.id === "biometrics" ? CalendarDays : Plane;
      return <article key={milestone.id} className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><Icon className="size-4" /></span><span className={cn("rounded-full px-2.5 py-1 text-[10px] font-medium capitalize", milestoneTone[milestone.state])}>{milestone.state === "unknown" ? "Not recorded" : milestone.state}</span></div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">{milestone.label}</h3><p className="mt-1 text-sm text-slate-700">{milestone.value}</p>
        {milestone.date && <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><Clock3 className="size-3.5" />{formatDateSafe(milestone.date, "dd MMM yyyy")}</p>}
      </article>;
    })}</section> : <section className="flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-5 text-center"><span className="flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-700"><Plane className="size-5" /></span><h2 className="mt-3 text-sm font-semibold text-slate-900">No visa milestones recorded</h2><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">When your adviser records CAS, IHS, biometrics, or decision updates, they will appear here.</p><Button asChild variant="outline" className="mt-4 h-9 rounded-lg border-slate-200 text-xs"><Link href="/dashboard/messages"><MessageSquare className="mr-2 size-4" />Ask your adviser</Link></Button></section>}

    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"><h2 className="text-sm font-semibold text-slate-900">Preparation reminders</h2><div className="mt-3 grid gap-3 sm:grid-cols-3"><p className="text-xs leading-5 text-slate-600">Check your personal instructions with your adviser before taking action.</p><p className="text-xs leading-5 text-slate-600">Keep copies of documents and official correspondence for your records.</p><p className="text-xs leading-5 text-slate-600">Use current guidance from the relevant government or immigration authority.</p></div></section>
  </div>;
}
