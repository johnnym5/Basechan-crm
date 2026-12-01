"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, BookOpen, Building2, CalendarDays, GraduationCap, Loader2, MessageSquare, Search } from "lucide-react";
import type { Student } from "@/lib/types";
import { useInstitutes } from "@/hooks/useInstitutes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { filterStudentPrograms, normalizeStudentPrograms } from "@/lib/student-portal/programs";

type ProgramView = "all" | "shortlisted";

export function StudentProgramsWorkspace({
  student,
  onToggleShortlist,
  readOnly = false,
}: {
  student: Student;
  onToggleShortlist: (programId: string) => Promise<void>;
  readOnly?: boolean;
}) {
  const { institutes, loading } = useInstitutes();
  const [view, setView] = useState<ProgramView>("all");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [level, setLevel] = useState("all");
  const [intake, setIntake] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const programs = useMemo(() => normalizeStudentPrograms(institutes), [institutes]);
  const shortlistedIds = student.shortlistedProgramIds || [];
  const countries = useMemo(() => Array.from(new Set(programs.map((program) => program.country).filter(Boolean)).values()).sort(), [programs]);
  const levels = useMemo(() => Array.from(new Set(programs.map((program) => program.level).filter(Boolean)).values()).sort(), [programs]);
  const intakes = useMemo(() => Array.from(new Set(programs.flatMap((program) => program.intakeMonths)).values()).sort(), [programs]);
  const visiblePrograms = useMemo(() => {
    const pool = view === "shortlisted" ? programs.filter((program) => shortlistedIds.includes(program.id)) : programs;
    return filterStudentPrograms(pool, { query, country, level, intake });
  }, [programs, shortlistedIds, view, query, country, level, intake]);

  const toggleShortlist = async (id: string) => {
    setSavingId(id);
    try {
      await onToggleShortlist(id);
    } finally {
      setSavingId(null);
    }
  };

  const clearFilters = () => {
    setQuery("");
    setCountry("all");
    setLevel("all");
    setIntake("all");
  };

  return <div className="mx-auto w-full max-w-[1400px] space-y-5 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Study options</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Program Finder</h1><p className="mt-1 text-sm text-slate-600">Explore available courses and save options to discuss with your adviser.</p></div>
      <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">{shortlistedIds.length} shortlisted</span>
    </header>

    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-1 border-b border-slate-100 px-3 pt-3 sm:px-5">
        {(["all", "shortlisted"] as const).map((item) => <button key={item} type="button" onClick={() => setView(item)} className={cn("-mb-px flex min-h-10 items-center gap-2 border-b-2 px-3 text-sm font-medium", view === item ? "border-blue-700 text-blue-800" : "border-transparent text-slate-500 hover:text-slate-800")}>
          {item === "all" ? "All programs" : "Shortlisted"}<span className={cn("rounded-full px-2 py-0.5 text-[10px]", view === item ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-600")}>{item === "all" ? programs.length : shortlistedIds.length}</span>
        </button>)}
      </div>

      <div className="grid gap-3 border-b border-slate-100 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-[minmax(220px,1.5fr)_repeat(3,minmax(140px,1fr))_auto]">
        <label className="relative sm:col-span-2 lg:col-span-1"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search courses, institutions, locations" className="h-10 rounded-lg border-slate-200 bg-slate-50 pl-9 text-sm" /></label>
        <Select value={country} onValueChange={setCountry}><SelectTrigger className="h-10 rounded-lg border-slate-200 text-sm"><SelectValue placeholder="Destination" /></SelectTrigger><SelectContent><SelectItem value="all">All destinations</SelectItem>{countries.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
        <Select value={level} onValueChange={setLevel}><SelectTrigger className="h-10 rounded-lg border-slate-200 text-sm"><SelectValue placeholder="Study level" /></SelectTrigger><SelectContent><SelectItem value="all">All study levels</SelectItem>{levels.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
        <Select value={intake} onValueChange={setIntake}><SelectTrigger className="h-10 rounded-lg border-slate-200 text-sm"><SelectValue placeholder="Intake" /></SelectTrigger><SelectContent><SelectItem value="all">All intakes</SelectItem>{intakes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
        <Button type="button" variant="ghost" onClick={clearFilters} className="h-10 rounded-lg px-3 text-xs text-slate-600">Clear filters</Button>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"><p className="text-xs text-slate-500">{loading ? "Loading program registry…" : `${visiblePrograms.length} ${visiblePrograms.length === 1 ? "program" : "programs"}`}</p><p className="hidden text-[11px] text-slate-500 sm:block">{readOnly ? "Shortlist changes are managed by the student." : "Shortlist changes save locally and sync when online."}</p></div>

      {loading ? <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />Loading programs</div>
        : visiblePrograms.length ? <div className="divide-y divide-slate-100">{visiblePrograms.map((program) => {
          const isShortlisted = shortlistedIds.includes(program.id);
          const isSaving = savingId === program.id;
          return <article key={program.id} className="grid gap-4 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="flex min-w-0 gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><GraduationCap className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-sm font-semibold text-slate-950">{program.title}</h2>
                <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-slate-600"><Building2 className="size-3.5 shrink-0 text-slate-400" /><span>{program.institution}</span>{program.city && <><span aria-hidden="true">·</span><span>{program.city}</span></>}{program.country && <><span aria-hidden="true">·</span><span>{program.country}</span></>}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
                  {program.level && <span className="inline-flex items-center gap-1.5"><BookOpen className="size-3.5 text-slate-400" />{program.level}</span>}
                  {program.duration && <span>{program.duration}</span>}
                  {program.intakeMonths.length > 0 && <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5 text-slate-400" />{program.intakeMonths.join(", ")}</span>}
                  {program.tuitionFee && <span>Tuition: {program.tuitionFee}</span>}
                  {program.applicationFee && <span>Application fee: {program.applicationFee}</span>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              {!readOnly && <Button type="button" variant={isShortlisted ? "secondary" : "outline"} disabled={isSaving} aria-pressed={isShortlisted} onClick={() => void toggleShortlist(program.id)} className="h-9 rounded-lg border-slate-200 px-3 text-xs">
                {isSaving ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <Bookmark className={cn("mr-2 size-3.5", isShortlisted && "fill-current")} />}{isShortlisted ? "Shortlisted" : "Shortlist"}
              </Button>}
              <Button asChild variant="ghost" className="h-9 rounded-lg px-3 text-xs text-blue-700"><Link href="/dashboard/messages"><MessageSquare className="mr-2 size-3.5" />Discuss with adviser</Link></Button>
            </div>
          </article>;
        })}</div>
        : <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center"><span className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500"><BookOpen className="size-5" /></span><h2 className="mt-3 text-sm font-semibold text-slate-900">{view === "shortlisted" ? "No programs shortlisted" : programs.length ? "No matching programs" : "No programs in the registry yet"}</h2><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">{view === "shortlisted" ? "Save programs you would like to review with your adviser." : programs.length ? "Adjust your search or filters and try again." : "Your adviser can help you explore study options while the registry is being prepared."}</p></div>}
    </section>
  </div>;
}
