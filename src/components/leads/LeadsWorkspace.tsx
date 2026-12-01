"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowLeftRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleAlert,
  FileUp,
  Flame,
  Flag,
  GraduationCap,
  Mail,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useToast } from "@/hooks/use-toast";
import { useLeadStore } from "@/app/dashboard/leads-management/useLeadStore";
import { leadService, type LeadWithAgent } from "@/app/dashboard/leads-management/leadService";
import type { Lead } from "@/app/dashboard/leads-management/columns";
import { useAuth } from "@/context/AuthContext";
import { useUIStore } from "@/store/useUIStore";
import { EditLeadDialog } from "@/components/layout/edit-lead-dialog";
import { cn } from "@/lib/utils";
import { countLeadsBySource, filterLeads, paginateLeads, type LeadFilters } from "@/lib/leads/lead-query";
import { createLongPressSelection } from "./long-press-selection";

const PAGE_SIZES = [25, 50, 100] as const;
const LEAD_STATUSES: Lead["status"][] = ["New", "Contacted", "Qualified", "Unqualified", "Converted"];

type SourceTab = LeadFilters["sourceCategory"];

function formatCreatedAt(value?: number | string) {
  if (!value) return "—";
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function display(value: unknown) {
  return typeof value === "string" && value.trim() ? value : "—";
}

function LeadField({ icon: Icon, label, value, tone = "cyan" }: { icon: typeof Mail; label: string; value: unknown; tone?: "cyan" | "blue" | "green" | "amber" }) {
  const tones = {
    cyan: "text-cyan-600",
    blue: "text-blue-600",
    green: "text-emerald-600",
    amber: "text-amber-600",
  };
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <Icon className={cn("mt-0.5 size-4 shrink-0", tones[tone])} aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase text-slate-500">{label}</p>
        <p className="mt-1 truncate text-sm text-slate-900">{display(value)}</p>
      </div>
    </div>
  );
}

function LeadCard({
  lead,
  selected,
  selectionMode,
  onOpen,
  onSelect,
  onStatusChange,
}: {
  lead: LeadWithAgent;
  selected: boolean;
  selectionMode: boolean;
  onOpen: () => void;
  onSelect: () => void;
  onStatusChange: (status: Lead["status"]) => void;
}) {
  const contextMenuOpen = useRef(false);
  const suppressReleaseClick = useRef(false);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const longPressSelection = useRef<ReturnType<typeof createLongPressSelection> | null>(null);
  if (!longPressSelection.current) {
    longPressSelection.current = createLongPressSelection(() => onSelectRef.current());
  }
  const name = lead.name || [lead.firstName, lead.lastName].filter(Boolean).join(" ") || "Unnamed lead";
  const initials = name.split(/\s+/).map((part: string) => part[0]).join("").slice(0, 2).toUpperCase();
  const referenceId = lead.referenceId || `LD-${lead.id.slice(0, 5).toUpperCase()}`;

  useEffect(() => () => longPressSelection.current?.dispose(), []);

  return (
    <ContextMenu onOpenChange={(open) => { contextMenuOpen.current = open; }}>
      <ContextMenuTrigger asChild>
        <article
          tabIndex={0}
          onPointerDown={(event) => {
            longPressSelection.current?.pointerDown(event.pointerType, event.clientX, event.clientY);
          }}
          onPointerMove={(event) => {
            longPressSelection.current?.pointerMove(event.pointerType, event.clientX, event.clientY);
          }}
          onPointerCancel={() => longPressSelection.current?.pointerCancel()}
          onPointerLeave={() => longPressSelection.current?.cancelPending()}
          onClick={() => {
            if (longPressSelection.current?.consumeClick()) {
              suppressReleaseClick.current = false;
              return;
            }
            if (suppressReleaseClick.current) {
              suppressReleaseClick.current = false;
              return;
            }
            selectionMode ? onSelect() : onOpen();
          }}
          onPointerUp={() => {
            if (longPressSelection.current?.pointerUp()) return;
            if (contextMenuOpen.current) {
              suppressReleaseClick.current = true;
              window.setTimeout(() => { suppressReleaseClick.current = false; }, 0);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
              event.preventDefault();
              const bounds = event.currentTarget.getBoundingClientRect();
              event.currentTarget.dispatchEvent(new MouseEvent("contextmenu", {
                bubbles: true,
                cancelable: true,
                clientX: bounds.left + Math.min(24, bounds.width / 2),
                clientY: bounds.top + Math.min(24, bounds.height / 2),
              }));
              return;
            }
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              selectionMode ? onSelect() : onOpen();
            }
          }}
          className={cn(
            "group rounded-xl border bg-white p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:p-5",
            selected ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-200" : "border-slate-200 hover:border-slate-300",
          )}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-[#e8eef8] text-lg font-semibold text-[#315486]">{initials}</div>
              <div className="min-w-0 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="max-w-full truncate text-lg font-semibold text-[#183b78]">{name}</h2>
                  {lead.isHot && <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700"><Flame className="size-3.5" />Hot</span>}
                  <Button variant="secondary" size="sm" className="h-8 rounded-md bg-blue-50 px-3 text-xs font-medium text-blue-700 hover:bg-blue-100" onClick={(event) => { event.stopPropagation(); onOpen(); }}><UserRound className="mr-1.5 size-3.5" />Student Details</Button>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                  <span>Student ID: {referenceId}</span><span className="text-slate-300">|</span><span className="rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">{lead.businessType || (lead.businessModel as string) || "B2C"}</span>
                  {lead.assignedStaff?.name && <span className="inline-flex items-center gap-1"><UserRound className="size-3.5" />{lead.assignedStaff.name}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2" onClick={(event) => event.stopPropagation()}>
              {selectionMode && <Checkbox checked={selected} onCheckedChange={onSelect} aria-label={`Select ${name}`} className="size-5 rounded-full" onClick={(event) => event.stopPropagation()} />}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="h-9 max-w-[250px] rounded-md border-0 bg-[#1f3d8f] px-3 text-xs font-bold text-white hover:bg-[#183478] hover:text-white">
                    <span className="truncate">{lead.status || "New"}</span><ChevronsUpDown className="ml-2 size-3.5 shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-md">
                  {LEAD_STATUSES.map((status) => <DropdownMenuItem key={status} onClick={() => onStatusChange(status)}>{status === lead.status && <Check className="mr-2 size-4" />}{status}</DropdownMenuItem>)}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="icon" className="size-9 rounded-md text-slate-500" aria-label={`Open ${name}`} onClick={onOpen}><ChevronRight className="size-5" /></Button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-600">CONTACT</p>
              <LeadField icon={UsersRound} label="Mobile" value={lead.phone || lead.mobile} />
              <LeadField icon={Mail} label="Email" value={lead.email} />
            </div>
            <div className="space-y-3 border-slate-200 sm:border-l sm:pl-4 xl:pl-6">
              <p className="text-xs font-semibold text-slate-600">ACADEMIC</p>
              <LeadField icon={GraduationCap} label="Highest education" value={lead.highestEducation} tone="blue" />
              <LeadField icon={CircleAlert} label="English test score" value={lead.testscore || lead.testScore} tone="amber" />
            </div>
            <div className="space-y-3 border-slate-200 xl:border-l xl:pl-6">
              <p className="text-xs font-semibold text-slate-600">PREFERENCES</p>
              <LeadField icon={GraduationCap} label="Area of interest" value={lead.areaOfInterest} tone="green" />
              <LeadField icon={MapPin} label="Destination country" value={lead.destinationCountry} tone="amber" />
            </div>
            <div className="space-y-3 border-slate-200 sm:border-l sm:pl-4 xl:pl-6">
              <p className="text-xs font-semibold text-slate-600">TAGS / SERVICES</p>
              <p className="min-h-5 text-sm text-slate-700">{Array.isArray(lead.tags) && lead.tags.length ? lead.tags.join(", ") : "—"}</p>
              <p className="text-xs font-semibold text-slate-600">SERVICES</p>
              <p className="text-sm text-slate-400">—</p>
            </div>
          </div>

          <div className="mt-4 border-y border-slate-200 py-3">
            <p className="mb-2 text-xs font-semibold text-slate-600">APPLICATION STATUS</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600">ALL ({Array.isArray(lead.applications) ? lead.applications.length : 0})</span>
              {Array.isArray(lead.applications) && lead.applications.slice(0, 4).map((application: any, index: number) => <span key={application?.id || index} className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600">{display(application?.status || application?.stage || application?.program || "Application")}</span>)}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" />{formatCreatedAt(lead.createdAt)}</span>
              <span className="inline-flex items-center gap-1.5"><UserRound className="size-3.5" />{display(lead.createdByName || lead.createdBy)}</span>
              <span className="max-w-[320px] truncate rounded bg-amber-500 px-2 py-1 text-[10px] font-bold text-white">{display(lead.source || lead.utmSource)}</span>
            </div>
            <div className="flex items-center gap-1" onClick={(event) => event.stopPropagation()}>
              <Button variant="ghost" size="icon" className="size-9 rounded-md text-blue-700" aria-label="Lead notes" onClick={onOpen}><MoreHorizontal className="size-4" /></Button>
              <Button variant="ghost" size="icon" className="size-9 rounded-md text-blue-700" aria-label="Assign lead" onClick={onOpen}><UsersRound className="size-4" /></Button>
              <Button variant="ghost" size="icon" className="size-9 rounded-md text-blue-700" aria-label="More lead actions" onClick={onOpen}><ArrowLeftRight className="size-4" /></Button>
            </div>
          </div>
          <span className="sr-only">Right-click or open the context menu to select this lead.</span>
        </article>
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-44 rounded-md">
        <ContextMenuItem onSelect={onSelect}><Check className="mr-2 size-4" />Select</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={onOpen}><UserRound className="mr-2 size-4" />Student Details</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function LeadsWorkspace() {
  const { leads, setLeads, updateLead, deleteLeads } = useLeadStore();
  const { trustedIdentity } = useAuth();
  const canDeleteLeads = trustedIdentity?.role === "admin" || trustedIdentity?.role === "superadmin";
  const { toast } = useToast();
  const openModal = useUIStore((state) => state.openModal);
  const [query, setQuery] = useState("");
  const [sourceCategory, setSourceCategory] = useState<SourceTab>("all");
  const [stage, setStage] = useState("all");
  const [businessType, setBusinessType] = useState<LeadFilters["businessType"]>("all");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0]);
  const [selection, setSelection] = useState<Record<string, true>>({});
  const [deleteIds, setDeleteIds] = useState<string[] | null>(null);
  const [editingLead, setEditingLead] = useState<LeadWithAgent | null>(null);
  const [compareMode, setCompareMode] = useState(false);

  useEffect(() => {
    let active = true;
    setLeads([]);
    setSelection({});
    if (!trustedIdentity) return () => { active = false; };
    leadService.getLeads().then((records) => active && setLeads(records)).catch(() => {
      toast({ variant: "destructive", title: "Could not load leads", description: "Check local storage availability and try again." });
    });
    return () => { active = false; };
  }, [setLeads, toast, trustedIdentity?.uid, trustedIdentity?.agencyId, trustedIdentity?.role, trustedIdentity?.active]);

  const counts = useMemo(() => countLeadsBySource(leads), [leads]);
  const filtered = useMemo(() => filterLeads(leads, { query, sourceCategory, stage, flaggedOnly, businessType }), [leads, query, sourceCategory, stage, flaggedOnly, businessType]);
  const paginated = useMemo(() => paginateLeads(filtered, page, pageSize), [filtered, page, pageSize]);
  const selectedIds = useMemo(() => filtered.filter((lead) => selection[lead.id]).map((lead) => lead.id), [filtered, selection]);
  const selectedLeads = useMemo(() => filtered.filter((lead) => selection[lead.id]), [filtered, selection]);
  const statusOptions = useMemo(() => [...new Set(leads.map((lead) => lead.status).filter(Boolean))], [leads]);

  useEffect(() => {
    setPage(1);
    setSelection({});
    setCompareMode(false);
  }, [query, sourceCategory, stage, flaggedOnly, businessType]);

  const toggleSelect = useCallback((id: string) => {
    setSelection((current) => {
      const next = { ...current };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }, []);

  const handleStatusChange = async (leadId: string, status: Lead["status"]) => {
    try {
      await leadService.updateLeadStatus(leadId, status);
      updateLead(leadId, { status });
      toast({ title: "Stage updated", description: `${status} saved to this device and queued to sync.` });
    } catch {
      toast({ variant: "destructive", title: "Update failed", description: "The lead was not changed." });
    }
  };

  const exportCsv = () => {
    const rows = selectedIds.length ? selectedLeads : filtered;
    const fields = ["name", "email", "phone", "status", "source", "country", "assignedAgentId"] as const;
    const quote = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [fields.join(","), ...rows.map((lead) => fields.map((field) => quote(lead[field])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "basechan-leads.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const confirmDelete = async () => {
    if (!deleteIds?.length) return;
    try {
      await leadService.batchDeleteLeads(deleteIds);
      deleteLeads(deleteIds);
      setSelection({});
      setDeleteIds(null);
      toast({ title: "Leads deleted", description: `${deleteIds.length} lead${deleteIds.length === 1 ? "" : "s"} removed locally and queued to sync.` });
    } catch {
      toast({ variant: "destructive", title: "Delete failed", description: "No leads were removed." });
    }
  };

  const selectIds = (ids: string[]) => setSelection((current) => ({
    ...current,
    ...Object.fromEntries(ids.map((id) => [id, true as const])),
  }));
  const clearSelection = () => { setSelection({}); setCompareMode(false); };

  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-4 pb-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-medium text-slate-900">Leads</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-10 rounded-md border-slate-300 bg-white px-4 text-sm">Check In</Button>
          <Button variant="outline" size="icon" className="size-10 rounded-md border-slate-300 bg-white" aria-label="Notifications"><CircleAlert className="size-4" /></Button>
          <div className="hidden items-center gap-2 pl-2 sm:flex">
            <div className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">BS</div>
            <div><p className="text-sm font-semibold text-slate-900">Staff workspace</p><p className="text-xs text-slate-500">Admissions team</p></div>
          </div>
        </div>
      </header>

      <section aria-label="Lead tools" className="sticky top-0 z-10 -mx-4 space-y-3 border-b border-slate-200 bg-[#f8f9fb] px-4 pb-2 pt-1 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-10 items-center rounded-md border border-slate-300 bg-white p-1" role="group" aria-label="Lead business type">
            {([ ["all", "All"], ["B2C", "B2C"], ["B2B", "B2B"] ] as const).map(([value, label]) => <button key={value} aria-pressed={businessType === value} onClick={() => setBusinessType(value)} className={cn("h-8 rounded px-3 text-sm transition-colors", businessType === value ? "bg-blue-600 font-medium text-white" : "text-slate-600 hover:bg-slate-100")}>{label}</button>)}
          </div>
          <div className="relative min-w-[220px] flex-1 sm:max-w-[360px]">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Leads" className="h-10 rounded-md border-slate-300 bg-white pl-10" />
          </div>
          <Button variant={flaggedOnly ? "secondary" : "outline"} size="icon" className={cn("size-10 rounded-md bg-white", flaggedOnly && "border-amber-300 bg-amber-50 text-amber-700")} aria-label="Flagged leads only" title="Flagged leads only" aria-pressed={flaggedOnly} onClick={() => setFlaggedOnly((value) => !value)}><Flag className="size-5" /></Button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" className="h-10 rounded-md border-slate-300 bg-white"><Link href="/dashboard/leads-management/import"><FileUp className="mr-2 size-4" />Bulk Import</Link></Button>
            <Button variant="outline" size="icon" className="size-10 rounded-md border-slate-300 bg-white" aria-label="Download CSV" title="Download CSV" onClick={exportCsv}><ArrowDownToLine className="size-4" /></Button>
            <Button className="h-10 rounded-md bg-[#e9f2ff] px-4 font-medium text-blue-700 hover:bg-[#dceaff]" onClick={() => openModal("add-lead")}><Plus className="mr-2 size-4" />Create Lead</Button>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex gap-2 overflow-x-auto">
            {([
              ["all", "All", counts.all],
              ["organic", "Organic", counts.organic],
              ["in_organic", "In Organic", counts.in_organic],
            ] as const).map(([key, label, count]) => (
              <button key={key} onClick={() => key !== "in_organic" && setSourceCategory(key)} disabled={key === "in_organic"} className={cn("flex h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm", sourceCategory === key ? "border-blue-600 font-medium text-blue-700" : "border-transparent text-slate-600", key === "in_organic" && "cursor-not-allowed opacity-50")}>
                {label}{key === "in_organic" && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px]">Planned</span>}<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{count}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-2">
            <label htmlFor="stage-filter" className="sr-only">Filter by lead stage</label>
            <select id="stage-filter" value={stage} onChange={(event) => setStage(event.target.value)} className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800">
              <option value="all">Filter by Lead Stage</option>{statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pb-1">
          {selectedIds.length > 1 && <>
            <Button variant="outline" size="sm" className="h-8 rounded-md bg-white" onClick={() => selectIds(paginated.items.map((lead) => lead.id))}>
              <Checkbox checked={paginated.items.length > 0 && paginated.items.every((lead) => selection[lead.id])} className="mr-2 size-4" aria-hidden="true" />Select all on page
            </Button>
            <Button variant="ghost" size="sm" className="h-8 rounded-md text-slate-600" onClick={() => selectIds(filtered.map((lead) => lead.id))}>Select all matching ({filtered.length.toLocaleString()})</Button>
          </>}
          {(query || stage !== "all" || sourceCategory !== "all" || flaggedOnly || businessType !== "all") && <Button variant="ghost" size="sm" className="h-8 rounded-md" onClick={() => { setQuery(""); setStage("all"); setSourceCategory("all"); setFlaggedOnly(false); setBusinessType("all"); }}>Clear filters</Button>}
        </div>
      </section>

      {selectedIds.length > 0 && (
        <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2">
          <span className="mr-auto text-sm font-medium text-blue-900">{selectedIds.length} selected</span>
          {selectedIds.length === 1 && <Button variant="outline" size="sm" onClick={() => setEditingLead(selectedLeads[0])}><UserRound className="mr-1.5 size-4" />Edit</Button>}
          {selectedIds.length > 1 && <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" size="sm">Batch edit stage</Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">{LEAD_STATUSES.map((status) => <DropdownMenuItem key={status} onClick={async () => {
                try {
                  await leadService.batchUpdateLeadStatus(selectedIds, status);
                  selectedIds.forEach((id) => updateLead(id, { status }));
                  toast({ title: "Leads updated", description: `${selectedIds.length} leads moved to ${status}.` });
                } catch {
                  toast({ variant: "destructive", title: "Batch update failed", description: "The selected leads were not changed." });
                }
              }}>{status}</DropdownMenuItem>)}</DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" size="sm" onClick={() => openModal("assign-leads", { leadIds: selectedIds })}>Assign</Button>
          </>}
          {canDeleteLeads && <Button variant="outline" size="sm" onClick={() => setDeleteIds(selectedIds)}><Trash2 className="mr-1.5 size-4 text-red-600" />{selectedIds.length > 1 ? "Batch delete" : "Delete"}</Button>}
          {selectedIds.length > 1 && <Button variant="outline" size="sm" disabled title="Planned; no delete-all operation is available">Delete all <span className="ml-1 text-xs text-slate-500">Planned</span></Button>}
          {selectedIds.length === 1 && <Button variant="outline" size="sm" onClick={() => { setCompareMode(true); toast({ title: "Choose another lead", description: "Select a second lead to compare the two records." }); }}><ArrowLeftRight className="mr-1.5 size-4" />Compare</Button>}
          <Button variant="ghost" size="icon" className="size-8" aria-label="Clear selection" title="Clear selection" onClick={clearSelection}><X className="size-4" /></Button>
        </div>
      )}

      {compareMode && selectedLeads.length === 2 && <div className="grid gap-3 rounded-md border border-blue-200 bg-white p-4 sm:grid-cols-2">
        {selectedLeads.map((lead) => <div key={lead.id} className="space-y-2"><h3 className="font-semibold">{lead.name}</h3><p className="text-sm text-slate-600">{lead.email || "No email"}</p><p className="text-sm text-slate-600">{lead.country || "No country"}</p><p className="text-sm text-slate-600">Stage: {lead.status}</p></div>)}
        <Button variant="outline" className="sm:col-span-2 sm:justify-self-end" onClick={() => setCompareMode(false)}>Close comparison</Button>
      </div>}

      {paginated.items.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-center">
          <UsersRound className="mb-3 size-8 text-slate-400" />
          <h2 className="font-semibold text-slate-900">No leads found</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">Try another search or filter, or create a lead to begin tracking enquiries.</p>
          <Button className="mt-4 rounded-md" onClick={() => openModal("add-lead")}><Plus className="mr-2 size-4" />Create Lead</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {paginated.items.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              selected={!!selection[lead.id]}
              selectionMode={selectedIds.length > 0 || compareMode}
              onOpen={() => openModal("student-profile", { lead })}
              onSelect={() => {
                toggleSelect(lead.id);
              }}
              onStatusChange={(status) => handleStatusChange(lead.id, status)}
            />
          ))}
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-3 text-sm text-slate-600">
        <span>Showing {filtered.length ? (paginated.page - 1) * pageSize + 1 : 0}–{Math.min(paginated.page * pageSize, filtered.length)} of {filtered.length.toLocaleString()}</span>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="size-9 rounded-md" disabled={paginated.page <= 1} aria-label="Previous page" onClick={() => setPage((value) => value - 1)}><ChevronLeft className="size-4" /></Button>
          <span className="min-w-16 text-center">{paginated.page} / {paginated.pageCount}</span>
          <Button variant="outline" size="icon" className="size-9 rounded-md" disabled={paginated.page >= paginated.pageCount} aria-label="Next page" onClick={() => setPage((value) => value + 1)}><ChevronRight className="size-4" /></Button>
          <select aria-label="Rows per page" value={pageSize} onChange={(event) => { setPage(1); setPageSize(Number(event.target.value)); }} className="ml-2 h-9 rounded-md border border-slate-300 bg-white px-2">
            {PAGE_SIZES.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </div>
      </footer>

      <AlertDialog open={!!deleteIds} onOpenChange={(open) => !open && setDeleteIds(null)}>
        <AlertDialogContent className="rounded-xl">
          <AlertDialogHeader><AlertDialogTitle>Delete {deleteIds?.length || 0} lead{deleteIds?.length === 1 ? "" : "s"}?</AlertDialogTitle><AlertDialogDescription>This removes only the selected leads from this device and queues those changes for sync. This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={confirmDelete}>Delete selected</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <EditLeadDialog
        lead={editingLead}
        open={!!editingLead}
        onOpenChange={(open) => !open && setEditingLead(null)}
        onLeadUpdate={async (updated) => {
          try {
            await leadService.updateLead(updated.id, updated);
            updateLead(updated.id, updated);
            setEditingLead(null);
            toast({ title: "Lead updated", description: "Changes saved to this device and queued to sync." });
          } catch {
            toast({ variant: "destructive", title: "Update failed", description: "The lead was not changed." });
          }
        }}
      />
    </div>
  );
}
