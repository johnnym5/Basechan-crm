"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { Plus, GraduationCap, Search, Filter, MoreHorizontal, Trash2, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUIStore } from "@/store/useUIStore";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { ApplicationDetailsCard } from "@/components/applications/ApplicationDetailsCard";
import type { ApplicationDashboardRecord } from "@/components/applications/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  applicationService,
  type ApplicationWithMeta,
} from "./applicationService";
import { AdmissionsFloatingActionBar } from "./AdmissionsFloatingActionBar";

// ─── Status Badge Config ──────────────────────────────────────────────────────

const statusConfig: Record<string, { label: string; className: string }> = {
  Submitted: { label: "Submitted", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  "Under Review": { label: "Under Review", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300" },
  Conditional: { label: "Conditional Offer", className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300" },
  Accepted: { label: "Accepted", className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  Enrolled: { label: "Enrolled", className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" },
  Rejected: { label: "Rejected", className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" },
  Withdrawn: { label: "Withdrawn", className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  Deferred: { label: "Deferred", className: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300" },
};

const ALL_STATUSES = Object.keys(statusConfig);

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] ?? { label: status, className: "bg-gray-100 text-gray-600" };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
}

// ─── Summary Stat Card ────────────────────────────────────────────────────────

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-card border rounded-2xl p-5 flex flex-col gap-1">
      <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="text-3xl font-black tracking-tighter text-foreground">{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdmissionsManagementPage() {
  const [applications, setApplications] = useState<ApplicationWithMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeApplicationId, setActiveApplicationId] = useState<string | null>(null);
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const { toast } = useToast();
  const { trustedIdentity } = useAuth();
  const canDeleteApplications = trustedIdentity?.role === "admin" || trustedIdentity?.role === "superadmin";
  const canEditApplications = ["admin", "superadmin", "counselor", "operations", "agent", "sub-agent"].includes(trustedIdentity?.role ?? "");
  const canCreateApplications = ["admin", "superadmin", "counselor", "operations"].includes(trustedIdentity?.role ?? "");
  const loadGeneration = useRef(0);
  const openModal = useUIStore((s) => s.openModal);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const loadApplications = useCallback(async () => {
    const generation = ++loadGeneration.current;
    if (!trustedIdentity) {
      setApplications([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(false);
    try {
      const data = await applicationService.getAllApplications();
      if (generation === loadGeneration.current) {
        setApplications(data.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)));
      }
    } catch (err) {
      console.error("[AdmissionsPage] Failed to load applications:", err);
      if (generation === loadGeneration.current) {
        setLoadError(true);
        setApplications([]);
      }
    } finally {
      if (generation === loadGeneration.current) setIsLoading(false);
    }
  }, [trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, trustedIdentity?.active]);

  useEffect(() => {
    setApplications([]);
    setSelectedIds(new Set());
    void loadApplications();
    return () => { loadGeneration.current += 1; };
  }, [loadApplications]);

  useEffect(() => {
    if (!applications.length || activeApplicationId) return;
    const linkedId = new URLSearchParams(window.location.search).get("applicationId");
    if (linkedId && applications.some((application) => application.id === linkedId)) {
      setActiveApplicationId(linkedId);
    }
  }, [applications, activeApplicationId]);

  // ── Filtered data ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        app.university?.toLowerCase().includes(q) ||
        app.program?.toLowerCase().includes(q) ||
        app.studentName?.toLowerCase().includes(q) ||
        app.destinationCountry?.toLowerCase().includes(q);
      const matchesStatus = !statusFilter || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);
  const activeApplication = applications.find((app) => app.id === activeApplicationId) ?? null;
  const detailRecord = useMemo<ApplicationDashboardRecord | null>(() => {
    if (!activeApplication) return null;
    const app = activeApplication as ApplicationWithMeta & Record<string, unknown>;
    const text = (value: unknown, fallback = "—") => typeof value === "string" && value.trim() ? value : fallback;
    const intake = text(app.intake, [text(app.intakeMonth, ""), text(app.intakeYear, "")].filter(Boolean).join(" ") || "—");
    return {
      id: app.id,
      applicationId: app.id,
      studentId: app.studentId,
      studentName: text(app.studentName, "Student"),
      studentEmail: text(app.studentEmail, ""),
      studentPhone: text(app.studentPhone, ""),
      businessModel: app.businessModel === "B2B" ? "B2B" : "B2C",
      institution: text(app.university),
      program: text(app.program),
      intake,
      status: app.status,
      stage: text(app.stage, app.status),
      vendor: text(app.vendor),
      leadSource: text(app.leadSource || app.source),
      leadMedium: text(app.leadMedium || app.medium),
      agentName: text(app.agentName || app.assignedStaff?.name, "Unassigned"),
      createdAt: typeof app.createdAt === "number" ? app.createdAt : 0,
      createdBy: text(app.createdBy),
      updatedAt: typeof app.updatedAt === "number" ? app.updatedAt : 0,
      flagged: app.flagged === true || app.isFlagged === true,
      sourceApplication: activeApplication,
    };
  }, [activeApplication]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total: applications.length,
    accepted: applications.filter((a) => a.status === "Accepted").length,
    enrolled: applications.filter((a) => a.status === "Enrolled").length,
    pending: applications.filter((a) => ["Submitted", "Under Review", "Conditional"].includes(a.status ?? "")).length,
  }), [applications]);

  // ── Selection ──────────────────────────────────────────────────────────────
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((a) => a.id)));
    }
  };

  // ── Status change ──────────────────────────────────────────────────────────
  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const updated = await applicationService.updateApplicationStatus(id, newStatus);
      setApplications((prev) => prev.map((a) => (a.id === id ? updated : a)));
      toast({ title: "Status Updated", description: `Application status changed to "${newStatus}".` });
    } catch {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update application status." });
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = (app: ApplicationWithMeta) => {
    setDeleteIds([app.id]);
  };

  const confirmDelete = async () => {
    if (!deleteIds?.length) return;
    try {
      const removedIds = await applicationService.deleteApplications(deleteIds);
      setApplications((prev) => prev.filter((app) => !removedIds.includes(app.id)));
      setSelectedIds((prev) => new Set([...prev].filter((id) => !removedIds.includes(id))));
      setActiveApplicationId((active) => active && removedIds.includes(active) ? null : active);
      setDeleteIds(null);
      toast({ title: "Applications deleted", description: `${removedIds.length} application${removedIds.length === 1 ? "" : "s"} removed.` });
    } catch {
      toast({ variant: "destructive", title: "Delete Failed", description: "Could not delete the application." });
    }
  };

  // ── Batch Actions ──────────────────────────────────────────────────────────
  const handleBatchStatusChange = async (newStatus: string) => {
    try {
      const ids = Array.from(selectedIds);
      const updatedApplications = await applicationService.updateApplicationsStatus(ids, newStatus);
      const updatedById = new Map(updatedApplications.map((application) => [application.id, application]));
      setApplications((prev) =>
        prev.map((application) => updatedById.get(application.id) ?? application)
      );
      setSelectedIds(new Set());
      toast({ title: "Batch Status Updated", description: `${ids.length} application(s) updated to "${newStatus}".` });
    } catch {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update selected applications." });
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size) setDeleteIds([...selectedIds]);
  };

  // ── Open new application modal ────────────────────────────────────────────
  const handleOpenNew = () => {
    if (!canCreateApplications) return;
    openModal("add-application", {
      // After creation, refresh the list
      onCreate: () => loadApplications(),
    });
  };

  const handleOpenEdit = (application: ApplicationWithMeta) => {
    setActiveApplicationId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("applicationId");
    window.history.replaceState({}, "", url);
    openModal("edit-application", {
      application,
      onUpdate: (updated: ApplicationWithMeta) => setApplications((current) => current.map((item) => item.id === updated.id ? updated : item)),
    });
  };

  const handleOpenApplication = (applicationId: string) => {
    setActiveApplicationId(applicationId);
    const url = new URL(window.location.href);
    url.searchParams.set("applicationId", applicationId);
    window.history.replaceState({}, "", url);
  };

  const handleCloseApplication = () => {
    setActiveApplicationId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("applicationId");
    window.history.replaceState({}, "", url);
  };

  const handleEscalate = async () => {
    if (!activeApplication) return;
    try {
      const updated = await applicationService.updateApplication(activeApplication.id, { flagged: true });
      setApplications((current) => current.map((item) => item.id === updated.id ? updated : item));
      toast({ title: "Application escalated", description: "The flagged status is saved locally and queued to sync." });
    } catch {
      toast({ variant: "destructive", title: "Could not escalate", description: "The application was not changed." });
    }
  };

  const handleUpdateApplicationDetails = async (changes: Partial<ApplicationWithMeta>) => {
    if (!activeApplication || !canEditApplications) throw new Error("Application editing is unavailable to this account.");
    const updated = await applicationService.updateApplication(activeApplication.id, changes);
    setApplications((current) => current.map((item) => item.id === updated.id ? updated : item));
  };

  const handleCopyApplicationLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Application link copied" });
    } catch {
      toast({ variant: "destructive", title: "Could not copy link", description: "Clipboard access is unavailable in this browser." });
    }
  };

  const allSelected = filtered.length > 0 && selectedIds.size === filtered.length;
  const someSelected = selectedIds.size > 0 && !allSelected;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="p-4 md:p-8 space-y-8">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Admissions Management</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage all student applications across institutions.
          </p>
        </div>
        {canCreateApplications && <Button
          onClick={handleOpenNew}
          className="rounded-full shadow-md gap-2 pl-4 pr-5 h-11 bg-primary text-on-primary"
        >
          <Plus className="w-5 h-5" />
          New Application
        </Button>}
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Applications" value={stats.total} />
        <StatCard label="Pending Review" value={stats.pending} sub="Submitted / Under Review / Conditional" />
        <StatCard label="Accepted" value={stats.accepted} />
        <StatCard label="Enrolled" value={stats.enrolled} />
      </div>

      {/* ── Toolbar ── */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search applications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-11 rounded-full border-border/50 bg-background shadow-sm"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-full h-11 gap-2 px-5 border-border/50 shadow-sm">
              <Filter className="w-4 h-4" />
              {statusFilter ?? "All Statuses"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-2xl">
            <DropdownMenuItem onClick={() => setStatusFilter(null)}>All Statuses</DropdownMenuItem>
            <DropdownMenuSeparator />
            {ALL_STATUSES.map((s) => (
              <DropdownMenuItem key={s} onClick={() => setStatusFilter(s)}>
                {statusConfig[s].label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {selectedIds.size > 0 && (
          <Badge className="h-11 px-5 text-sm rounded-full bg-primary text-primary-foreground font-bold shadow-md">
            {selectedIds.size} selected
          </Badge>
        )}
      </div>

      {/* ══ Pill Grid Layout ══ */}
      <div className="space-y-0">

        {/* ── Header Pills ── */}
        <div className="grid grid-cols-[2rem_2fr_2fr_1.5fr_1fr_1fr_1fr_2.5rem] gap-3 items-center px-4 mb-3">
          <div />
          {[
            "Student",
            "University",
            "Programme",
            "Intake",
            "Country",
            "Status",
          ].map((label) => (
            <div
              key={label}
              className="bg-muted/60 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-full px-4 py-2 text-center shadow-sm border border-border/30"
            >
              {label}
            </div>
          ))}
          {/* Select-all pill */}
          <div className="flex justify-center">
            <Checkbox
              checked={allSelected ? true : someSelected ? "indeterminate" : false}
              onCheckedChange={toggleSelectAll}
              aria-label="Select all"
            />
          </div>
        </div>

        {/* ── Body ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-muted-foreground">
            <GraduationCap className="w-10 h-10 opacity-20 animate-pulse" />
            <p className="text-sm font-semibold">Loading applications…</p>
          </div>
        ) : loadError ? (
          <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl bg-amber-50 px-8 py-12 text-center text-amber-950">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
              <AlertTriangle className="h-7 w-7 text-amber-700" aria-hidden="true" />
            </div>
            <div>
              <p className="font-semibold">Applications could not be loaded</p>
              <p className="mt-1 text-sm text-amber-900/75">Check your connection or try again. Your application data has not been changed.</p>
            </div>
            <Button onClick={() => void loadApplications()} variant="outline" className="gap-2 rounded-full border-amber-300 bg-white text-amber-950 hover:bg-amber-100">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex justify-center py-16">
            <div className="bg-background border border-border/40 rounded-[2rem] shadow-lg p-10 flex flex-col items-center gap-4 max-w-sm w-full text-center">
              <div className="w-16 h-16 rounded-full bg-muted/60 flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <div>
                <p className="font-bold text-foreground">No applications found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {search || statusFilter
                    ? "Try adjusting your search or filters."
                    : "Create your first application to get started."}
                </p>
              </div>
              {!search && !statusFilter && canCreateApplications && (
                <Button
                  onClick={handleOpenNew}
                  className="rounded-full mt-1 gap-2 px-6 h-10 bg-primary text-primary-foreground shadow-md"
                >
                  <Plus className="w-4 h-4" /> New Application
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((app) => {
              const studentLabel =
                app.studentName ||
                (typeof app.studentId === "string" ? app.studentId.slice(0, 8) : "—");
              const initials = studentLabel
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const isSelected = selectedIds.has(app.id);

              return (
                <div
                  key={app.id}
                  onClick={() => handleOpenApplication(app.id)}
                  className={`
                    grid grid-cols-[2rem_2fr_2fr_1.5fr_1fr_1fr_1fr_2.5rem] gap-3 items-center
                    p-3.5 rounded-[1.75rem] border transition-all duration-200 cursor-pointer group
                    ${
                      isSelected
                        ? "bg-primary/5 border-primary/30 shadow-md"
                        : "bg-background border-border/30 shadow-sm hover:shadow-md hover:bg-muted/30 hover:border-border/60"
                    }
                  `}
                >
                  {/* Checkbox */}
                  <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleSelect(app.id)}
                      aria-label="Select row"
                    />
                  </div>

                  {/* Student */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-black text-[11px] flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <span className="text-sm font-semibold text-foreground truncate">{studentLabel}</span>
                  </div>

                  {/* University */}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate">{app.university ?? "—"}</div>
                    {app.campus && <div className="text-[11px] text-muted-foreground truncate">{app.campus}</div>}
                  </div>

                  {/* Programme */}
                  <div className="min-w-0">
                    <div className="text-sm text-foreground truncate">{app.program ?? "—"}</div>
                    {app.studyLevel && (
                      <div className="text-[11px] text-muted-foreground truncate">{app.studyLevel}</div>
                    )}
                  </div>

                  {/* Intake */}
                  <div className="text-xs text-muted-foreground font-medium">
                    {(app as any).intake ?? "—"}
                  </div>

                  {/* Country */}
                  <div className="text-xs text-muted-foreground font-medium">
                    {app.destinationCountry ?? "—"}
                  </div>

                  {/* Status — clickable badge opens status change menu */}
                  <div onClick={(e) => e.stopPropagation()}>
                    {canEditApplications ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="w-full text-left">
                          <StatusBadge status={app.status ?? "Submitted"} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-52 rounded-2xl">
                        <DropdownMenuLabel className="text-xs text-muted-foreground">Change Status</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {ALL_STATUSES.map((s) => (
                          <DropdownMenuItem
                            key={s}
                            onClick={() => handleStatusChange(app.id, s)}
                            className="text-sm"
                          >
                            {statusConfig[s].label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    ) : <StatusBadge status={app.status ?? "Submitted"} />}
                  </div>

                  {/* Actions ⋯ */}
                  <div className="flex justify-center" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-2xl">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleOpenApplication(app.id)}
                        >
                          View Profile
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {canDeleteApplications && <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(app)}
                        ><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Footer count ── */}
      {!isLoading && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground text-right">
          Showing {filtered.length} of {applications.length} application{applications.length !== 1 ? "s" : ""}
        </p>
      )}

      {/* ── Floating Action Bar ── */}
      <AdmissionsFloatingActionBar
        selectedCount={selectedIds.size}
        selectedApps={applications.filter((a) => selectedIds.has(a.id))}
        allStatuses={ALL_STATUSES}
        statusConfig={statusConfig}
        onStatusChange={handleBatchStatusChange}
        onDelete={handleBatchDelete}
        onClearSelection={() => setSelectedIds(new Set())}
        canDelete={canDeleteApplications}
        canEdit={canEditApplications}
        onEdit={handleOpenEdit}
      />
      <ApplicationDetailsCard
        record={detailRecord}
        open={!!activeApplicationId}
        onOpenChange={(open) => !open && handleCloseApplication()}
        onEdit={activeApplication && canEditApplications ? () => handleOpenEdit(activeApplication) : undefined}
        onEscalate={canEditApplications ? handleEscalate : undefined}
        onDelete={activeApplication && canDeleteApplications ? () => {
          setDeleteIds([activeApplication.id]);
          handleCloseApplication();
        } : undefined}
        canDelete={canDeleteApplications}
        onDeepLink={handleCopyApplicationLink}
        onUpdateApplication={canEditApplications ? handleUpdateApplicationDetails : undefined}
      />
      <AlertDialog open={!!deleteIds} onOpenChange={(open) => !open && setDeleteIds(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteIds?.length ?? 0} application{deleteIds?.length === 1 ? "" : "s"}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the selected application records and unlinks them from their student profiles. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={confirmDelete}>Delete selected</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
