"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  Headphones,
  House,
  Loader2,
  MapPin,
  Plane,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useDocuments } from "@/hooks/useDocuments";
import { useTasks } from "@/hooks/useTasks";
import type { Student } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn, formatDateSafe } from "@/lib/utils";
import { getLinkedPortalStudents, getOverviewNextAction } from "@/lib/student-portal/overview";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function PortalPanel({ title, action, href, children, className }: {
  title: string;
  action?: string;
  href?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={cn("min-w-0 rounded-xl border border-slate-200 bg-white", className)}>
    <div className="flex min-h-12 items-center justify-between border-b border-slate-100 px-4 py-3">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      {action && href && <Link href={href} className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">{action}<ArrowRight className="size-3.5" /></Link>}
    </div>
    <div className="p-4">{children}</div>
  </section>;
}

function StudentPortalContent({ student }: { student: Student }) {
  const { documents, loading: documentsLoading } = useDocuments(student.id);
  const { tasks, loading: tasksLoading } = useTasks(student.id);
  const apps = student.applications || [];
  const pendingTasks = tasks.filter((task) => task.status === "pending");
  const hasProfile = Boolean(student.name && student.email && student.phone);
  const hasDocuments = documents.length > 0;
  const hasApplication = apps.length > 0;
  const hasOffer = apps.some((application) => /offer|loa|accepted/i.test(application.status));
  const completedSteps = [hasProfile, hasDocuments, hasApplication, hasOffer].filter(Boolean).length;
  const nextAction = getOverviewNextAction({ hasProfile, hasDocuments, hasApplication, hasOffer });
  const NextIcon = {
    profile: CheckCircle2,
    documents: FileText,
    programs: BookOpen,
    applications: GraduationCap,
    visa: Plane,
  }[nextAction.icon];

  const services = [
    { title: "Counselling", href: "/dashboard/counsellings", icon: Headphones, tone: "bg-blue-50 text-blue-700" },
    { title: "Course search", href: "/dashboard/programs", icon: BookOpen, tone: "bg-violet-50 text-violet-700" },
    { title: "Document vault", href: "/dashboard/documents", icon: FileText, tone: "bg-cyan-50 text-cyan-700" },
    { title: "Visa guidance", href: "/dashboard/visa", icon: ShieldCheck, tone: "bg-emerald-50 text-emerald-700" },
    { title: "Payments", href: "/dashboard/finance", icon: WalletCards, tone: "bg-amber-50 text-amber-700" },
    { title: "Accommodation", href: "/dashboard/services", icon: House, tone: "bg-rose-50 text-rose-700" },
  ];

  return <div className="mx-auto w-full max-w-[1600px] space-y-4 pb-8">
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="relative h-20 bg-[#dbe6ff] sm:h-24">
        <div className="absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-[10px] font-semibold text-blue-800 sm:right-6">STUDENT ID: {student.id.slice(0, 8).toUpperCase()}</div>
      </div>
      <div className="relative flex min-w-0 flex-wrap items-end justify-between gap-4 px-4 pb-4 sm:px-6">
        <div className="-mt-8 flex min-w-0 items-end gap-3">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl border-4 border-white bg-blue-700 text-xl font-semibold text-white">{student.name.split(/\s+/).map((name) => name[0]).join("").slice(0, 2).toUpperCase()}</div>
          <div className="min-w-0 pb-1"><h1 className="truncate text-lg font-semibold text-slate-950">{student.name}</h1><div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600"><span>{student.phone}</span><span className="truncate">{student.email}</span></div></div>
        </div>
        <div className="flex items-center gap-3 pb-1 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><FileText className="size-4 text-violet-600" />{documentsLoading ? "…" : documents.length} documents</span><span className="inline-flex items-center gap-1.5"><GraduationCap className="size-4 text-cyan-600" />{apps.length} applications</span></div>
      </div>
    </section>

    <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-700">Study abroad portal</p>
        <h2 className="mt-1 text-xl font-semibold text-slate-950">Welcome back, <span className="text-blue-700">{student.name.split(" ")[0]}</span></h2>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs"><span className="font-semibold text-slate-800">{completedSteps}/4 steps</span><span className="text-slate-500">Next: {nextAction.title}</span></div>
        <div className="mt-2 h-2 max-w-lg overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500 transition-[width]" style={{ width: `${completedSteps * 25}%` }} /></div>
        <div className="mt-3 flex flex-wrap gap-2"><Button asChild size="sm" className="h-8 rounded-md bg-violet-600 px-3 text-xs hover:bg-violet-700"><Link href="/dashboard/documents"><FileText className="mr-1.5 size-3.5" />Review documents</Link></Button><Button asChild size="sm" variant="secondary" className="h-8 rounded-md bg-emerald-50 px-3 text-xs text-emerald-800 hover:bg-emerald-100"><Link href="/dashboard/counsellings"><CalendarDays className="mr-1.5 size-3.5" />Request session</Link></Button></div>
      </div>
      <div className="flex min-w-[190px] items-center gap-3 rounded-lg bg-slate-50 p-3"><div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700"><NextIcon className="size-5" /></div><div className="min-w-0"><p className="text-[10px] font-semibold uppercase text-emerald-700">Next step</p><p className="text-sm font-semibold text-slate-900">{nextAction.title}</p><p className="text-xs text-slate-500">{nextAction.detail}</p></div><Button asChild size="icon" className="ml-auto size-9 shrink-0 rounded-full bg-emerald-600 text-white hover:bg-emerald-700" aria-label={nextAction.label}><Link href={nextAction.href}><ArrowRight className="size-4" /></Link></Button></div>
    </section>

    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-sm font-semibold text-slate-900">Your study abroad journey</h2><span className="rounded-full border border-slate-200 px-2.5 py-1 text-[10px] font-medium text-slate-600">{completedSteps}/4 complete</span></div>
      <div className="grid grid-cols-4 gap-1">
        {[{ label: "Profile", done: hasProfile }, { label: "Documents", done: hasDocuments }, { label: "Applied", done: hasApplication }, { label: "Offer", done: hasOffer }].map((item, index) => <div key={item.label} className="relative flex min-w-0 flex-col items-center gap-2 text-center">
          {index < 3 && <span className={cn("absolute left-[calc(50%+18px)] right-[-50%] top-[17px] h-0.5", item.done ? "bg-blue-500" : "bg-slate-200")} />}
          <span className={cn("z-10 flex size-9 items-center justify-center rounded-full text-xs font-semibold", item.done ? index === 0 ? "bg-blue-500 text-white" : index === 1 ? "bg-violet-500 text-white" : "bg-cyan-500 text-white" : "border-2 border-emerald-500 bg-white text-emerald-700")}>{item.done ? <Check className="size-4" /> : String(index + 1).padStart(2, "0")}</span>
          <span className="text-[11px] font-medium text-slate-700">{item.label}</span>
        </div>)}
      </div>
    </section>

    <div className="grid gap-4 xl:grid-cols-[1fr_1.35fr_1fr]">
      <PortalPanel title="Counselling support" action="Request session" href="/dashboard/counsellings">
        <div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center"><span className="flex size-9 items-center justify-center rounded-full bg-blue-50 text-blue-700"><CalendarDays className="size-4" /></span><p className="text-xs text-slate-600">Ask your adviser to arrange a session or review your counselling details.</p><Button asChild variant="link" className="h-7 text-xs text-emerald-700"><Link href="/dashboard/counsellings">View counselling</Link></Button></div>
      </PortalPanel>

      <PortalPanel title="Recent documents" action="View all" href="/dashboard/documents">
        {documentsLoading ? <Loader2 className="mx-auto size-5 animate-spin text-blue-600" /> : documents.length ? <div className="space-y-2">{documents.slice(0, 3).map((document) => <div key={document.id} className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><FileText className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-900">{document.fileName}</p><p className="text-[11px] text-slate-500">{document.documentType} · {formatDateSafe(document.createdAt, "dd MMM yyyy")}</p></div><span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">{document.status}</span></div>)}</div> : <div className="flex min-h-32 flex-col items-center justify-center gap-2 text-center"><span className="flex size-9 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"><FileText className="size-4" /></span><p className="text-xs text-slate-500">No documents uploaded yet</p><Button asChild variant="link" className="h-7 text-xs"><Link href="/dashboard/documents">Open document vault</Link></Button></div>}
      </PortalPanel>

      <PortalPanel title="Pending tasks" action="View all" href="/dashboard/tasks">
        {tasksLoading ? <Loader2 className="mx-auto size-5 animate-spin text-blue-600" /> : pendingTasks.length ? <div className="space-y-2">{pendingTasks.slice(0, 4).map((task) => <div key={task.id} className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3"><Clock3 className="mt-0.5 size-4 shrink-0 text-amber-600" /><div className="min-w-0"><p className="text-sm font-medium text-slate-900">{task.title}</p><p className="mt-1 text-xs text-slate-500">Due {formatDateSafe(task.dueDate, "dd MMM yyyy")}</p></div></div>)}</div> : <div className="flex min-h-32 items-center justify-center gap-2 text-xs text-emerald-700"><CheckCircle2 className="size-4" />All caught up</div>}
      </PortalPanel>
    </div>

    <PortalPanel title="Available services">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">{services.map((service) => { const Icon = service.icon; return <Link key={service.title} href={service.href} className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-center transition-colors hover:bg-blue-50"><span className={cn("flex size-9 items-center justify-center rounded-lg", service.tone)}><Icon className="size-4" /></span><span className="text-[11px] font-medium text-slate-800">{service.title}</span></Link>; })}</div>
    </PortalPanel>
  </div>;
}

export function StudentPortalDashboard() {
  const { trustedIdentity, loading: authLoading, accessState } = useAuth();
  const { students, loading } = useStudents();
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const linkedStudents = getLinkedPortalStudents(students, trustedIdentity);
  const student = linkedStudents.find((record) => record.id === selectedStudentId) || linkedStudents[0] || null;

  useEffect(() => {
    if (student && !linkedStudents.some((record) => record.id === selectedStudentId)) setSelectedStudentId(student.id);
  }, [linkedStudents, selectedStudentId, student]);

  if (authLoading || loading || accessState === "claimsLoading") return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="size-7 animate-spin text-blue-600" /></div>;
  if (accessState !== "ready" || !trustedIdentity) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><ShieldCheck className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Portal access unavailable</h1><p className="mt-2 text-sm text-slate-600">Sign in with an active student or parent account to view this portal.</p></div>;
  if (!student) return <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center"><MapPin className="mx-auto size-8 text-slate-400" /><h1 className="mt-3 text-lg font-semibold text-slate-900">Student profile not linked</h1><p className="mt-2 text-sm text-slate-600">Your account is not linked to a student record yet. Please contact your adviser.</p></div>;

  return <div className="space-y-4">
    {trustedIdentity.role === "parent" && linkedStudents.length > 1 && <div className="flex justify-end"><Select value={student.id} onValueChange={setSelectedStudentId}><SelectTrigger className="h-9 w-full rounded-lg border-slate-200 bg-white text-xs sm:w-64"><SelectValue placeholder="Choose student" /></SelectTrigger><SelectContent>{linkedStudents.map((record) => <SelectItem key={record.id} value={record.id}>{record.name}</SelectItem>)}</SelectContent></Select></div>}
    <StudentPortalContent student={student} />
  </div>;
}
