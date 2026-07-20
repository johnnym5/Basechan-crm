"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  Building2,
  CalendarDays,
  CheckCircle2,
  FilePlus2,
  Flag,
  GraduationCap,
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
import { Switch } from "@/components/ui/switch";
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
import { useStudents } from "@/hooks/useStudents";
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

const vendorFallbacks = ["CRIZAC", "SIUK", "ApplyBoard", "Direct", "Internal"];
const sourceFallbacks = ["Website", "Referral", "Agent Portal", "Walk-in", "Campaign"];

function normalizeStage(status?: string) {
  const value = (status || "").toLowerCase();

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

function flattenApplications(students: Student[]): ApplicationDashboardRecord[] {
  return students.flatMap((student, studentIndex) => {
    const applications = student.applications ?? [];

    return applications.map((application: Application, appIndex) => {
      const appAny = application as Record<string, unknown>;
      const status = getString(application.status, "Pending");
      const stage = getString(appAny.stage, normalizeStage(status));
      const createdAt = getNumber(appAny.createdAt, student.createdAt || application.updatedAt || Date.now());
      const updatedAt = getNumber(application.updatedAt, student.updatedAt || createdAt);
      const businessModel: BusinessModel = student.businessModel === "B2B" ? "B2B" : "B2C";
      const flagged =
        Boolean(appAny.flagged) ||
        APPLICATION_EXCEPTION_STAGE_LABELS.has(stage) ||
        stage === "Review And Course Finalization";

      return {
        id: `${student.id}-${application.id}`,
        applicationId: application.id,
        studentId: student.id,
        studentName: student.name,
        studentEmail: student.email,
        studentPhone: student.phone,
        businessModel,
        institution: getString(application.university, student.university || "Institution pending"),
        program: getString(application.program, student.program || student.course || "Program pending"),
        intake: getString(appAny.intake, student.intake || student.preferredIntakeYear || "Next Intake"),
        status,
        stage,
        vendor: getString(appAny.vendor, vendorFallbacks[(studentIndex + appIndex) % vendorFallbacks.length]),
        leadSource: getString(appAny.leadSource, student.utmSource || sourceFallbacks[studentIndex % sourceFallbacks.length]),
        leadMedium: getString(
          appAny.leadMedium,
          businessModel === "B2B" ? "Partner Referral" : "Direct Web"
        ),
        agentName: getString(appAny.agentName, student.counselorName || student.assignedAgentId || "Unassigned Agent"),
        createdAt,
        createdBy: getString(appAny.createdBy, student.counselorName || "Admissions Team"),
        updatedAt,
        flagged,
      };
    });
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
  const { updateStudent } = useStudents();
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

    const newApp: Application = {
      id: crypto.randomUUID(),
      university,
      program,
      status,
      stage: normalizeStage(status),
      intake: intake || "Next Intake",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    try {
      const existingApps = student.applications || [];
      await updateStudent(student.id, {
        applications: [...existingApps, newApp],
      });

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
  const [businessFilter, setBusinessFilter] = useState<ApplicationBusinessFilter>("all");
  const [activeStage, setActiveStage] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<ApplicationDashboardRecord | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const records = useMemo(() => flattenApplications(students), [students]);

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

  const hasFilters = businessFilter !== "all" || activeStage !== "all" || flaggedOnly || searchQuery;

  return (
    <div className="min-h-screen bg-[#F7F2FA] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="sticky top-0 z-30 -mx-4 bg-[#F7F2FA]/95 px-4 pb-4 pt-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <header className="rounded-[32px] bg-[#FFFBFE] p-5 ring-1 ring-[#E7E0EC]">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#EADDFF] px-4 py-2 text-xs font-semibold text-[#4F378B]">
                  <Sparkles className="h-4 w-4" />
                  Application Management
                </div>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
                  Processing Dashboard
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                  Track applications from submission to enrollment with Material pipeline filters, metadata, and pop-up card details.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 rounded-full bg-[#F1ECF4] p-1">
                {[
                  { value: "all" as const, label: "All Applications", count: counts.all },
                  { value: "B2B" as const, label: "B2B Applications", count: counts.B2B },
                  { value: "B2C" as const, label: "B2C Applications", count: counts.B2C },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setBusinessFilter(item.value)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition",
                      businessFilter === item.value
                        ? "bg-white text-[#4F378B] ring-1 ring-[#E7E0EC]"
                        : "text-slate-600 hover:bg-white/60"
                    )}
                  >
                    {item.label} ({item.count})
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveStage("all")}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition",
                  activeStage === "all"
                    ? "bg-[#21005D] text-white"
                    : "bg-[#F7F2FA] text-slate-700 hover:bg-[#EADDFF]"
                )}
              >
                All Stages ({records.length})
              </button>
              {APPLICATION_PIPELINE_STAGES.map((stage) => {
                const isActive = activeStage === stage.label;
                const count = stageCounts.get(stage.label) ?? 0;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStage(stage.label)}
                    className={cn(
                      "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition",
                      stage.kind === "exception"
                        ? isActive
                          ? "bg-[#B3261E] text-white"
                          : "bg-[#F9DEDC] text-[#B3261E] hover:bg-[#F2B8B5]"
                        : isActive
                          ? "bg-[#4F378B] text-white"
                          : "bg-[#F7F2FA] text-slate-700 hover:bg-[#EADDFF]"
                    )}
                  >
                    {stage.label} ({count})
                  </button>
                );
              })}
            </div>
          </header>
        </div>

        <section className="rounded-[32px] bg-[#FFFBFE] p-4 ring-1 ring-[#E7E0EC]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search student, institution, program, vendor, source, medium, or agent"
                className="h-12 rounded-full border-0 bg-[#F7F2FA] pl-11 pr-4 text-sm ring-1 ring-[#E7E0EC] focus-visible:ring-[#4F378B]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex h-12 items-center gap-3 rounded-full bg-[#F7F2FA] px-4 text-sm font-semibold text-slate-700 ring-1 ring-[#E7E0EC]">
                <Flag className="h-4 w-4 text-[#B3261E]" />
                Flagged Only
                <Switch checked={flaggedOnly} onCheckedChange={setFlaggedOnly} />
              </label>

              <Button
                type="button"
                variant="outline"
                onClick={() => downloadRecords(filteredRecords)}
                className="h-12 rounded-full border-[#E7E0EC] bg-white px-4"
                aria-label="Download CSV"
              >
                <ArrowDownToLine className="h-4 w-4" />
                <span className="hidden sm:inline">Download CSV</span>
              </Button>

              {hasFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setBusinessFilter("all");
                    setActiveStage("all");
                    setFlaggedOnly(false);
                    setSearchQuery("");
                  }}
                  className="h-12 rounded-full px-4"
                >
                  <X className="h-4 w-4" />
                  Clear
                </Button>
              )}

              <Button
                type="button"
                onClick={() => setIsAddOpen(true)}
                className="h-14 w-14 rounded-full bg-[#4F378B] p-0 text-white hover:bg-[#3D286F]"
                aria-label="Add New Application"
              >
                <Plus className="h-6 w-6" />
              </Button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          {filteredRecords.length === 0 ? (
            <div className="col-span-full rounded-[32px] bg-[#FFFBFE] p-10 text-center ring-1 ring-[#E7E0EC]">
              <SlidersHorizontal className="mx-auto mb-4 h-10 w-10 text-slate-300" />
              <h2 className="text-xl font-semibold text-slate-950">No applications found</h2>
              <p className="mt-2 text-sm text-slate-500">
                Adjust the filters or add application records to students.
              </p>
            </div>
          ) : (
            <div className="col-span-full grid gap-4 lg:grid-cols-1">
              {filteredRecords.map((record) => (
                <ApplicationTrackerCard
                  key={record.id}
                  record={record}
                  onClick={() => setSelectedRecord(record)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <ApplicationDetailsCard
        record={selectedRecord}
        open={Boolean(selectedRecord)}
        onOpenChange={(open) => {
          if (!open) setSelectedRecord(null);
        }}
      />
      <AddApplicationShell open={isAddOpen} onOpenChange={setIsAddOpen} students={students} />
    </div>
  );
}
