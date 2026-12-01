"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CalendarDays, CheckCircle2, Clock3, MessageSquare, Video } from "lucide-react";
import type { Student } from "@/lib/types";
import { useCounsellingStore } from "@/store/useCounsellingStore";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getStudentCounsellingSessions, getUpcomingCounsellingSessions } from "@/lib/student-portal/counselling";
import { useAuth } from "@/context/AuthContext";

const statusTone = {
  scheduled: "bg-blue-50 text-blue-800",
  completed: "bg-emerald-50 text-emerald-800",
  "no-show": "bg-amber-50 text-amber-800",
  cancelled: "bg-slate-100 text-slate-600",
} as const;

export function StudentCounsellingWorkspace({ student }: { student: Student }) {
  const allSessions = useCounsellingStore((state) => state.sessions);
  const isLoading = useCounsellingStore((state) => state.isLoading);
  const loadStudentSessions = useCounsellingStore((state) => state.loadStudentSessions);
  const { trustedIdentity } = useAuth();
  useEffect(() => { void loadStudentSessions(student.id, trustedIdentity); }, [loadStudentSessions, student.id, trustedIdentity]);
  const sessions = getStudentCounsellingSessions(allSessions, student.id, student.agencyId);
  const upcoming = getUpcomingCounsellingSessions(sessions);
  const completed = sessions.filter((session) => session.status === "completed");

  return <div className="mx-auto w-full max-w-[1400px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Counselling</h1><p className="mt-1 text-sm text-slate-600">Keep track of your conversations with the study adviser.</p></div>
      <div className="flex gap-2 text-xs"><span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-600">{upcoming.length} upcoming</span><span className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">{completed.length} completed</span></div>
    </header>

    <section className="grid gap-4 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5">
      <div className="flex gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-blue-700"><CalendarDays className="size-5" /></span><div><h2 className="text-sm font-semibold text-slate-950">Need to speak with an adviser?</h2><p className="mt-1 text-xs leading-5 text-slate-600">Message your adviser to agree on a suitable time and discussion topic.</p></div></div>
      <Button asChild className="h-9 rounded-lg bg-blue-700 px-3 text-xs text-white hover:bg-blue-800"><Link href="/dashboard/messages"><MessageSquare className="mr-2 size-4" />Message adviser</Link></Button>
    </section>

    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-3 sm:px-5"><h2 className="text-sm font-semibold text-slate-950">Your sessions</h2><p className="mt-0.5 text-xs text-slate-500">Scheduled sessions and adviser updates linked to your student record.</p></div>
      {isLoading ? <div className="flex min-h-44 items-center justify-center text-sm text-slate-500">Loading your sessions…</div> : sessions.length ? <div className="divide-y divide-slate-100 px-4 sm:px-5">{sessions.map((session) => <article key={session.id} className="flex flex-wrap items-center gap-3 py-4">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", session.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700")}>{session.status === "completed" ? <CheckCircle2 className="size-5" /> : <Video className="size-5" />}</span>
        <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-medium text-slate-900">{session.topic || "Counselling session"}</h3><p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500"><span>{session.date}</span><span aria-hidden="true">·</span><span>{session.time}</span></p><p className="mt-1 text-xs text-slate-500">{session.counselorName || (session.counselorId ? "Assigned adviser" : "Adviser to be confirmed")}</p>{session.outcomeNotes && <p className="mt-2 text-xs leading-5 text-slate-600">{session.outcomeNotes}</p>}</div>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize", statusTone[session.status])}><Clock3 className="size-3.5" />{session.status}</span>
      </article>)}</div> : <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center"><span className="flex size-12 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"><CalendarDays className="size-5" /></span><h3 className="mt-3 text-sm font-semibold text-slate-900">No sessions recorded</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Contact your adviser to request a counselling session. Your scheduled sessions will show here.</p><Button asChild variant="outline" className="mt-4 h-9 rounded-lg border-slate-200 text-xs"><Link href="/dashboard/messages"><MessageSquare className="mr-2 size-4" />Contact adviser</Link></Button></div>}
    </section>
  </div>;
}
