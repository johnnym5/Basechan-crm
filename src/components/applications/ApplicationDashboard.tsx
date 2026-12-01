"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  FilePlus2,
  Flag,
  GraduationCap,
  LayoutGrid,
  List,
  Mail,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MaterialPopUpCard,
  MaterialPopUpCardBody,
  MaterialPopUpCardContent,
  MaterialPopUpCardDescription,
  MaterialPopUpCardFooter,
  MaterialPopUpCardHeader,
  MaterialPopUpCardTitle,
} from "@/components/ui/material-pop-up-card";
import { cn, formatDateSafe } from "@/lib/utils";
import type { Application, BusinessModel, Student } from "@/lib/types";
import { ApplicationDetailsCard } from "./ApplicationDetailsCard";
import { ApplicationTrackerCard } from "./ApplicationTrackerCard";
import type { ApplicationBusinessFilter, ApplicationDashboardRecord } from "./types";
import {
  APPLICATION_EXCEPTION_STAGE_LABELS,
  APPLICATION_PIPELINE_STAGES,
} from "./types";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { applicationService, type ApplicationWithMeta } from "@/app/dashboard/admissions-management/applicationService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ApplicationDashboardProps {
  students: Student[];
}

function normalizeStage(status?: string) {
  const value = (status || "").toLowerCase();

  const exact = APPLICATION_PIPELINE_STAGES.find((stage) => stage.label.toLowerCase() === value);
  if (exact) return exact.label;

  if (value.includes("withdraw")) return "Cancel Withdrawn";
  if (value.includes("refund") && value.includes("closed")) return "Refund & Closed";
  if (value.includes("refund")) return "Refund Required";
  if (value.includes("expired")) return "Offer Letter Expired";
  if (value.includes("reject")) return "Rejection From Institution";
  if (value.includes("visa approved")) return "Visa Approved";
  if (value.includes("enroll") || value.includes("closed")) return "Enrolled & Closed";
  if (value.includes("cas")) return "CAS Received";
  if (value.includes("tuition")) return "Tuition Fee Paid";
  if (value.includes("offer") || value.includes("loa") || value.includes("ol")) return "LOA/OL";
  if (value.includes("submitted")) return "Submitted";
  if (value.includes("fee")) return "Application Fee Paid";
  if (value.includes("review")) return "Review And Course Finalization";
  if (value.includes("pending") || value.includes("started")) return "Started & Submitted For Options";

  return "Started & Submitted For Options";
}

function getString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function getNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function flattenApplications(students: Student[], applications: ApplicationWithMeta[]): ApplicationDashboardRecord[] {
  const studentById = new Map(students.map((student) => [student.id, student]));
  return applications.flatMap((application, appIndex) => {
      const student = studentById.get(application.studentId);
      if (!student) return [];
      const appAny = application as Record<string, unknown>;
      const status = getString(application.status, "Pending");
      const stage = getString(appAny.stage, normalizeStage(status));
      const createdAt = getNumber(appAny.createdAt, student.createdAt || application.updatedAt || 0);
      const updatedAt = getNumber(application.updatedAt, student.updatedAt || createdAt);
      const businessModel: BusinessModel = student.businessModel === "B2B" ? "B2B" : "B2C";
      const flagged = Boolean(appAny.flagged) || APPLICATION_EXCEPTION_STAGE_LABELS.has(stage);

      return [{
        id: `${student.id}-${application.id}`,
        applicationId: application.id,
        studentId: student.id,
        studentName: student.name,
        studentEmail: student.email,
        studentPhone: student.phone,
        businessModel,
        institution: getString(application.university, student.university || "Institution pending"),
        program: getString(application.program, student.program || student.course || "Program pending"),
        intake: getString(appAny.intake, student.intake || student.preferredIntakeYear || "—"),
        status,
        stage,
        vendor: getString(appAny.vendor, "—"),
        leadSource: getString(appAny.leadSource, student.utmSource || "—"),
        leadMedium: getString(
          appAny.leadMedium || appAny.utmMedium,
          "—"
        ),
        agentName: getString(appAny.agentName, student.counselorName || student.assignedAgentId || "Unassigned"),
        createdAt,
        createdBy: getString(appAny.createdBy, student.counselorName || "—"),
        updatedAt,
        flagged,
        preferenceOrder: getNumber(appAny.preferenceOrder, appIndex + 1),
        uiTag: typeof appAny.uiTag === "string" ? appAny.uiTag : undefined,
        taTag: typeof appAny.taTag === "string" ? appAny.taTag : undefined,
        sourceApplication: application,
      }];
  });
}

function csvEscape(value: string | number | boolean) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function downloadRecords(records: ApplicationDashboardRecord[]) {
  const headers = [
    "Student",
    "Email",
    "Business Model",
    "Institution",
    "Program",
    "Stage",
    "Vendor",
    "Lead Source",
    "Lead Medium",
    "Agent",
    "Created By",
    "Created On",
    "Flagged",
  ];

  const rows = records.map((record) => [
    record.studentName,
    record.studentEmail,
    record.businessModel,
    record.institution,
    record.program,
    record.stage,
    record.vendor,
    record.leadSource,
    record.leadMedium,
    record.agentName,
    record.createdBy,
    formatDateSafe(record.createdAt, "yyyy-MM-dd"),
    record.flagged,
  ]);

  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "applications-export.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function AddApplicationShell({
  open,
  onOpenChange,
  students,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: Student[];
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [university, setUniversity] = useState("");
  const [program, setProgram] = useState("");
  const [intake, setIntake] = useState("");
  const [status, setStatus] = useState("Pending");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !university || !program) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select a student and fill in the University and Program fields.",
      });
      return;
    }

    const student = students.find((s) => s.id === selectedStudentId);
    if (!student) return;

    try {
      await applicationService.createApplication(student.id, {
        university,
        program,
        status,
        stage: normalizeStage(status),
        intake: intake || "Next Intake",
      });
      await queryClient.invalidateQueries({ queryKey: ["students"] });
      await queryClient.invalidateQueries({ queryKey: ["applications"] });

      toast({
        title: "Application Added",
        description: `Successfully added application for ${program} at ${university} to ${student.name}.`,
      });

      // Reset form
      setSelectedStudentId("");
      setUniversity("");
      setProgram("");
      setIntake("");
      setStatus("Pending");
      onOpenChange(false);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: "Could not add application to database.",
      });
    }
  };

  return (
    <MaterialPopUpCard open={open} onOpenChange={onOpenChange}>
      <MaterialPopUpCardContent size="md">
        <MaterialPopUpCardHeader>
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#EADDFF] text-[#4F378B]">
            <FilePlus2 className="h-6 w-6" />
          </div>
          <MaterialPopUpCardTitle>Add New Application</MaterialPopUpCardTitle>
          <MaterialPopUpCardDescription>
            Register a new academic application record for an existing student profile.
          </MaterialPopUpCardDescription>
        </MaterialPopUpCardHeader>
        <form onSubmit={handleSubmit}>
          <MaterialPopUpCardBody className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="student-select">Select Student *</Label>
              <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                <SelectTrigger id="student-select" className="w-full bg-[#F7F2FA] border-0 h-12 rounded-xl px-4">
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} ({student.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="university">University / Institution *</Label>
              <Input
                id="university"
                placeholder="e.g. University of Oxford"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="bg-[#F7F2FA] border-0 h-12 rounded-xl px-4"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="program">Program / Course *</Label>
              <Input
                id="program"
                placeholder="e.g. MSc in Computer Science"
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="bg-[#F7F2FA] border-0 h-12 rounded-xl px-4"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="intake">Intake</Label>
                <Input
                  id="intake"
                  placeholder="e.g. Fall 2026"
                  value={intake}
                  onChange={(e) => setIntake(e.target.value)}
                  className="bg-[#F7F2FA] border-0 h-12 rounded-xl px-4"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger id="status" className="w-full bg-[#F7F2FA] border-0 h-12 rounded-xl px-4">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Submitted">Submitted</SelectItem>
                    <SelectItem value="Accepted">Accepted</SelectItem>
                    <SelectItem value="Enrolled">Enrolled</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </MaterialPopUpCardBody>
          <MaterialPopUpCardFooter className="flex justify-end gap-3">
            <Button type="button" variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="rounded-full bg-[#4F378B] hover:bg-[#3D286F] text-white">
              Save Application
            </Button>
          </MaterialPopUpCardFooter>
        </form>
      </MaterialPopUpCardContent>
    </MaterialPopUpCard>
  );
}

export function ApplicationDashboard({ students }: ApplicationDashboardProps) {
  const queryClient = useQueryClient();
  const { trustedIdentity } = useAuth();
  const { data: applications = [], isLoading: applicationsLoading, isError: applicationsFailed, refetch: refreshApplications } = useQuery({
    queryKey: ["applications", trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role],
    queryFn: () => applicationService.getAllApplications(),
    enabled: Boolean(trustedIdentity),
  });
  const { toast } = useToast();
  const canCreateApplications = ["admin", "superadmin", "counselor", "operations"].includes(trustedIdentity?.role ?? "");
  const [businessFilter, setBusinessFilter] = useState<ApplicationBusinessFilter>("all");
  const [activeStage, setActiveStage] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ApplicationDashboardRecord | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [compactView, setCompactView] = useState(false);
  const [page, setPage] = useState(1);

  const records = useMemo(() => flattenApplications(students, applications), [students, applications]);

  const counts = useMemo(
    () => ({
      all: records.length,
      B2B: records.filter((record) => record.businessModel === "B2B").length,
      B2C: records.filter((record) => record.businessModel === "B2C").length,
    }),
    [records]
  );

  const stageCounts = useMemo(() => {
    const map = new Map<string, number>();
    records.forEach((record) => map.set(record.stage, (map.get(record.stage) ?? 0) + 1));
    return map;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return records.filter((record) => {
      if (businessFilter !== "all" && record.businessModel !== businessFilter) return false;
      if (activeStage !== "all" && record.stage !== activeStage) return false;
      if (flaggedOnly && !record.flagged) return false;

      if (!query) return true;

      return [
        record.studentName,
        record.studentEmail,
        record.institution,
        record.program,
        record.vendor,
        record.leadSource,
        record.leadMedium,
        record.agentName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [activeStage, businessFilter, flaggedOnly, records, searchQuery]);
  const pageSize = 25;
  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => setPage(1), [activeStage, businessFilter, flaggedOnly, searchQuery]);

  const handleStageChange = async (record: ApplicationDashboardRecord, stage: string) => {
    try {
      const saved = await applicationService.updateApplicationStatus(record.applicationId, stage);
      await queryClient.invalidateQueries({ queryKey: ["students"] });
      await queryClient.invalidateQueries({ queryKey: ["applications"] });
      if (selectedRecord?.id === record.id) setSelectedRecord({
        ...selectedRecord,
        status: saved.status,
        stage: typeof saved.stage === "string" ? saved.stage : stage,
        sourceApplication: saved,
        flagged: APPLICATION_EXCEPTION_STAGE_LABELS.has(stage),
      });
      toast({ title: "Application stage updated", description: `Moved to ${stage}.` });
    } catch {
      toast({ variant: "destructive", title: "Stage update failed", description: "The application was not changed." });
    }
  };

  const handleApplicationUpdate = async (record: ApplicationDashboardRecord, changes: Partial<Application>) => {
    const updatedApplication = await applicationService.updateApplication(record.applicationId, changes);
    await queryClient.invalidateQueries({ queryKey: ["students"] });
    await queryClient.invalidateQueries({ queryKey: ["applications"] });
    const updatedAt = updatedApplication.updatedAt;
    setSelectedRecord((current) => current?.id !== record.id ? current : {
      ...current,
      sourceApplication: updatedApplication,
      updatedAt,
      agentName: typeof changes.assignedStaff === "object" && changes.assignedStaff && "name" in changes.assignedStaff
        ? String(changes.assignedStaff.name)
        : current.agentName,
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] px-4 py-3 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1800px] space-y-4">
        <div className="sticky top-0 z-30 -mx-4 bg-[#F7F2FA]/95 px-4 pb-4 pt-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <header className="border-b border-slate-200 bg-white px-4 py-3 sm:px-5">
            <h1 className="text-2xl font-medium text-slate-900">Applications</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1 sm:max-w-[360px]"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><Input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search" className="h-10 rounded-md border-slate-300 bg-slate-50 pl-10" /></div>
              <select aria-label="Filter by application stage" value={activeStage} onChange={(event) => setActiveStage(event.target.value)} className="h-10 max-w-[240px] rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700"><option value="all">Filter by Application Stage</option>{APPLICATION_PIPELINE_STAGES.map((stage) => <option key={stage.id} value={stage.label}>{stage.label}</option>)}</select>
              <Button type="button" variant={flaggedOnly ? "secondary" : "ghost"} size="icon" className="size-10 rounded-md" aria-label="Flagged only" aria-pressed={flaggedOnly} onClick={() => setFlaggedOnly((value) => !value)}><Flag className="size-4" /></Button>
              <div className="ml-auto flex items-center gap-2">
                <Button type="button" variant="outline" size="icon" className="size-10 rounded-md" aria-label={compactView ? "Show full cards" : "Show compact cards"} title={compactView ? "Show full cards" : "Show compact cards"} onClick={() => setCompactView((value) => !value)}>{compactView ? <LayoutGrid className="size-4" /> : <List className="size-4" />}</Button>
                <Button type="button" variant="outline" className="h-10 rounded-md" onClick={() => downloadRecords(filteredRecords)}><ArrowDownToLine className="mr-2 size-4" /><span className="hidden sm:inline">Download CSV</span></Button>
                {canCreateApplications && <Button type="button" className="h-10 rounded-md bg-blue-600 px-4 text-white hover:bg-blue-700" onClick={() => setIsAddOpen(true)}><Plus className="mr-2 size-4" />New application</Button>}
              </div>
            </div>
            <div className="mt-2 flex items-end gap-1 overflow-x-auto border-b border-slate-200">
              {[
                { value: "all" as const, label: "All", count: counts.all },
                { value: "B2B" as const, label: "B2B", count: counts.B2B },
                { value: "B2C" as const, label: "B2C", count: counts.B2C },
              ].map((item) => <button key={item.value} type="button" onClick={() => setBusinessFilter(item.value)} className={cn("flex h-10 shrink-0 items-center gap-2 border-b-2 px-4 text-sm", businessFilter === item.value ? "border-blue-600 font-medium text-blue-700" : "border-transparent text-slate-600")}>{item.label}<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{item.count}</span></button>)}
              {activeStage !== "all" && <span className="mb-1 ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{activeStage} · {stageCounts.get(activeStage) || 0}</span>}
            </div>
          </header>
        </div>

        <section className="grid gap-4 xl:grid-cols-3">
          {applicationsLoading ? (
            <div className="col-span-full rounded-[28px] bg-white p-10 text-center text-sm text-slate-600 ring-1 ring-slate-200">Loading application records…</div>
          ) : applicationsFailed ? (
            <div className="col-span-full space-y-3 rounded-[28px] bg-white p-10 text-center ring-1 ring-slate-200"><p className="text-sm text-slate-600">Applications could not be loaded.</p><Button variant="outline" onClick={() => void refreshApplications()} className="rounded-full">Retry</Button></div>
          ) : filteredRecords.length === 0 ? (
            <div className="col-span-full rounded-[32px] bg-[#FFFBFE] p-10 text-center ring-1 ring-[#E7E0EC]">
              <SlidersHorizontal className="mx-auto mb-4 h-10 w-10 text-slate-300" />
              <h2 className="text-xl font-semibold text-slate-950">No applications found</h2>
              <p className="mt-2 text-sm text-slate-500">
                Adjust the filters or add application records to students.
              </p>
            </div>
          ) : (
            <div className="col-span-full grid gap-4 lg:grid-cols-1">
              {visibleRecords.map((record) => (
                <ApplicationTrackerCard
                  key={record.id}
                  record={record}
                  onClick={() => setSelectedRecord(record)}
                  onStageChange={handleStageChange}
                  compact={compactView}
                />
              ))}
            </div>
          )}
        </section>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          <span>Showing {filteredRecords.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredRecords.length)} of {filteredRecords.length.toLocaleString()}</span>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" className="size-9 rounded-md" disabled={page <= 1} aria-label="Previous page" onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft className="size-4" /></Button>
            <span className="min-w-16 text-center">{page} / {pageCount}</span>
            <Button variant="outline" size="icon" className="size-9 rounded-md" disabled={page >= pageCount} aria-label="Next page" onClick={() => setPage((value) => Math.min(pageCount, value + 1))}><ChevronRight className="size-4" /></Button>
            <span className="ml-2 rounded-md border border-slate-200 px-3 py-2 text-xs">{pageSize}</span>
          </div>
        </footer>
      </div>

      <ApplicationDetailsCard
        record={selectedRecord}
        onUpdateApplication={selectedRecord ? (changes) => handleApplicationUpdate(selectedRecord, changes) : undefined}
        open={Boolean(selectedRecord)}
        onOpenChange={(open) => {
          if (!open) setSelectedRecord(null);
        }}
      />
      <AddApplicationShell open={isAddOpen} onOpenChange={setIsAddOpen} students={students} />
    </div>
  );
}
