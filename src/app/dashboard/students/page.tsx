"use client";

import { useState, useMemo, Suspense } from "react";
import { useStudents } from "@/hooks/useStudents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Building2,
  Trash2,
  UserCog,
  RefreshCw,
  Target,
  Users,
  Eye,
  Share2,
  Columns,
  ChevronDown,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Pencil,
  ArrowRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { Badge } from "@/components/ui/badge";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { Student } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/hooks/useSettings";
import { CompareModal } from "@/components/CompareModal";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/useUIStore";

// ── Status Groupings ───────────────────────────────────────────────────────
const LEAD_STATUSES = ["Lead", "Contacted"];
const ADMISSION_STATUSES = ["Applied", "Reviewing", "Accepted", "Enrolled", "Withdrawn"];

// ── Pagination Bar ─────────────────────────────────────────────────────────
const PaginationBar = ({
  page,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: any) => (
  <div className="flex items-center justify-between pt-6 border-t border-border mt-6">
    <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
      Showing {Math.min((page - 1) * pageSize + 1, totalItems)} –{" "}
      {Math.min(page * pageSize, totalItems)} of {totalItems}
    </div>
    <div className="flex items-center gap-2">
      <Select
        value={pageSize.toString()}
        onValueChange={(v) => onPageSizeChange(Number(v))}
      >
        <SelectTrigger className="w-[80px] h-9 text-[10px] font-black uppercase border-border">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {pageSizeOptions.map((opt: number) => (
            <SelectItem
              key={opt}
              value={opt.toString()}
              className="text-[10px] font-black uppercase"
            >
              {opt} / pg
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex bg-card border rounded-lg overflow-hidden">
        <Button
          variant="ghost"
          className="h-9 w-9 p-0"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center px-3 text-[10px] font-black">
          {page} / {totalPages}
        </div>
        <Button
          variant="ghost"
          className="h-9 w-9 p-0"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  </div>
);

// ── Status badge helper ────────────────────────────────────────────────────
function getStatusBadge(status: string) {
  const map: Record<string, { label: string; className: string }> = {
    Lead:      { label: "Lead",      className: "bg-slate-100 text-slate-600 border-slate-300" },
    Contacted: { label: "Contacted", className: "bg-blue-100 text-blue-700 border-blue-200" },
    Applied:   { label: "Applied",   className: "bg-amber-100 text-amber-700 border-amber-200" },
    Reviewing: { label: "Reviewing", className: "bg-orange-100 text-orange-700 border-orange-200" },
    Accepted:  { label: "Accepted",  className: "bg-green-100 text-green-700 border-green-200" },
    Enrolled:  { label: "Enrolled",  className: "bg-purple-100 text-purple-700 border-purple-200" },
    Withdrawn: { label: "Withdrawn", className: "bg-red-100 text-red-700 border-red-200" },
  };
  const cfg = map[status] || { label: status, className: "bg-muted text-muted-foreground" };
  return (
    <Badge
      variant="outline"
      className={cn("text-[8px] font-black uppercase border", cfg.className)}
    >
      {cfg.label}
    </Badge>
  );
}

function getModelBadge(model: string | undefined) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[7px] font-black uppercase px-1.5 h-3.5 border-none",
        model === "B2B" ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"
      )}
    >
      {model === "B2B" ? "Partner" : "Direct"}
    </Badge>
  );
}

// ── Unified Hub ────────────────────────────────────────────────────────────
function StudentHubContent() {
  const { students, loading, deleteStudent, updateStudent } = useStudents();
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  const { openStudentProfile } = useUIStore();
  const { pipelineStages } = useSettings();

  // ── View modes: 'all' | 'leads' | 'admissions'
  const [viewMode, setViewMode] = useState<"all" | "leads" | "admissions">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [modelFilter, setModelFilter] = useState("all");

  const PAGE_SIZE_OPTIONS = [12, 24, 48] as const;
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(24);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [selectedItems, setSelectedItems] = useState<Student[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // ── Filtering ──────────────────────────────────────────────────────────
  const baseList = useMemo(() => {
    if (viewMode === "leads") return students.filter(s => LEAD_STATUSES.includes(s.status));
    if (viewMode === "admissions") return students.filter(s => ADMISSION_STATUSES.includes(s.status));
    return students;
  }, [students, viewMode]);

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return baseList.filter((s) => {
      const matchesSearch =
        (s.name || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.university || "").toLowerCase().includes(q) ||
        (s.country || "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter.length === 0 || statusFilter.includes(s.status);
      const matchesModel =
        modelFilter === "all" || s.businessModel === modelFilter;
      return matchesSearch && matchesStatus && matchesModel;
    });
  }, [baseList, searchQuery, statusFilter, modelFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  // ── Copy share link ────────────────────────────────────────────────────
  const copyPublicLink = async (source: string) => {
    try {
      const link = `${window.location.origin}/apply?source=${encodeURIComponent(source)}`;
      await navigator.clipboard.writeText(link);
      toast({ title: "Link Copied", description: `${source} referral link copied.` });
    } catch {
      toast({ variant: "destructive", title: "Clipboard Error", description: "Copy manually." });
    }
  };

  // ── Promote a lead → next stage ──────────────────────────────────────
  const promoteToAdmission = async (student: Student) => {
    const nextStatus = student.status === "Lead" ? "Contacted" : "Applied";
    await updateStudent(student.id, { status: nextStatus });
    toast({ title: "Stage Updated", description: `${student.name} moved to ${nextStatus}.` });
  };

  // ── Selection helpers ─────────────────────────────────────────────────
  const toggleItem = (s: Student) => {
    setSelectedItems(prev =>
      prev.find(p => p.id === s.id) ? prev.filter(p => p.id !== s.id) : [...prev, s]
    );
  };

  const handleBatchDelete = async () => {
    if (!confirm(`Delete ${selectedItems.length} records? Cannot be undone.`)) return;
    await Promise.all(selectedItems.map(s => deleteStudent(s.id)));
    setSelectedItems([]);
    toast({ title: "Deleted", description: `${selectedItems.length} records removed.` });
  };

  const handleCompare = () => {
    if (selectedItems.length < 2 || selectedItems.length > 4) {
      toast({ variant: "destructive", title: "Select 2–4 profiles to compare." });
      return;
    }
    setIsCompareModalOpen(true);
  };

  // ── View mode tabs ────────────────────────────────────────────────────
  const viewTabs: { key: "all" | "leads" | "admissions"; label: string }[] = [
    { key: "all",        label: "All Contacts" },
    { key: "leads",      label: "Inflow Leads" },
    { key: "admissions", label: "Admissions" },
  ];

  const stageOptions = pipelineStages;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Users className="w-7 h-7 text-primary" />
            Student Hub
          </h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">
            Unified Registry — Leads & Admissions
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Share link */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-border flex-1 sm:flex-none">
                <Share2 className="w-4 h-4 text-primary" />
                Share Link
                <ChevronDown className="w-3.5 h-3.5 opacity-40" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
              <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Select Source</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {["Instagram", "WhatsApp", "Facebook", "Direct Share"].map(src => (
                <DropdownMenuItem key={src} onSelect={e => { e.preventDefault(); copyPublicLink(src); }} className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer">
                  {src}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/dashboard/students/import">
            <Button variant="outline" className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-border flex-1 sm:flex-none">
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              Import
            </Button>
          </Link>

          <Button onClick={() => setIsAddOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg flex-1 sm:flex-none">
            <Plus className="w-4 h-4" /> Add Contact
          </Button>
        </div>
      </div>

      {/* ── View Mode Tabs ────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-border pb-0 overflow-x-auto scrollbar-hide">
        {viewTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => { setViewMode(tab.key); setPage(1); setStatusFilter([]); setSelectedItems([]); }}
            className={cn(
              "relative flex items-center gap-2 px-4 py-3 text-[10px] font-black uppercase tracking-widest whitespace-nowrap border-b-2 transition-all",
              viewMode === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            <Badge variant="secondary" className="bg-muted text-[8px] h-4 font-black">
              {tab.key === "all" ? students.length : tab.key === "leads" ? students.filter(s => LEAD_STATUSES.includes(s.status)).length : students.filter(s => ADMISSION_STATUSES.includes(s.status)).length}
            </Badge>
          </button>
        ))}
      </div>

      {/* ── Filters & Actions ─────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, university, country..."
            className="pl-10 w-full bg-input h-11 rounded-xl font-bold text-sm border-none"
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setPage(1); }}
          />
        </div>

        <div className="flex items-center gap-2 w-full lg:w-auto">
          {/* Batch Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={selectedItems.length === 0} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border-border text-[10px] font-black uppercase tracking-widest lg:w-auto">
                <MoreVertical className="w-4 h-4" />
                Actions
                {selectedItems.length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-4 bg-primary/15 px-1.5 text-[8px] font-black text-primary">
                    {selectedItems.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60 p-2 rounded-xl">
              <DropdownMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Actions</DropdownMenuLabel>
              <DropdownMenuItem onSelect={e => { e.preventDefault(); if (selectedItems.length === 1) { setSelectedStudent(selectedItems[0]); setIsEditOpen(true); }}} disabled={selectedItems.length !== 1} className="gap-2 text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer">
                <Pencil className="w-4 h-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={e => { e.preventDefault(); handleCompare(); }} disabled={selectedItems.length < 2} className="gap-2 text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer">
                <Columns className="w-4 h-4" /> Compare
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={e => { e.preventDefault(); handleBatchDelete(); }} className="gap-2 text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer text-destructive focus:text-destructive">
                <Trash2 className="w-4 h-4" /> Delete Selected
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={e => { e.preventDefault(); setSelectedItems([]); }} className="gap-2 text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer">
                <Circle className="w-4 h-4" /> Clear Selection
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Stage / Status filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2 flex-1 lg:w-auto justify-center font-black uppercase text-[10px] tracking-widest h-11 rounded-xl border-border">
                <Filter className="w-4 h-4" />
                Stage {statusFilter.length > 0 && <Badge className="ml-1 h-4 text-[8px] font-black">{statusFilter.length}</Badge>}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="text-[10px] font-black uppercase">Filter by Stage</DropdownMenuLabel>
              {stageOptions.map(stage => (
                <DropdownMenuCheckboxItem
                  key={stage}
                  checked={statusFilter.includes(stage)}
                  onCheckedChange={checked => {
                    setStatusFilter(prev => checked ? [...prev, stage] : prev.filter(s => s !== stage));
                    setPage(1);
                  }}
                  className="text-[10px] font-black uppercase"
                >
                  {stage}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Model filter */}
          <Select value={modelFilter} onValueChange={v => { setModelFilter(v); setPage(1); }}>
            <SelectTrigger className="h-11 flex-1 lg:w-36 font-black uppercase text-[10px] rounded-xl border-border bg-background">
              <SelectValue placeholder="Model" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-[10px] font-black uppercase">All Models</SelectItem>
              <SelectItem value="B2C" className="text-[10px] font-black uppercase">Direct (B2C)</SelectItem>
              <SelectItem value="B2B" className="text-[10px] font-black uppercase text-blue-600">Partner (B2B)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Grid ─────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="h-64 flex items-center justify-center bg-card rounded-2xl border shadow-sm">
          <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center bg-card rounded-2xl border shadow-sm gap-3">
          <Users className="w-10 h-10 text-muted-foreground/30" />
          <p className="text-muted-foreground font-black uppercase text-[10px]">No contacts match the current filters.</p>
          <Button variant="outline" size="sm" onClick={() => { setSearchQuery(""); setStatusFilter([]); setModelFilter("all"); }} className="text-[10px] font-black uppercase">
            Clear Filters
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {paged.map(student => {
              const isLead = LEAD_STATUSES.includes(student.status);
              const isSelected = selectedItems.some(s => s.id === student.id);

              return (
                <ContextMenuActionWrapper
                  key={student.id}
                  as="div"
                  className={cn(
                    "relative bg-card hover:bg-muted/30 border shadow-sm rounded-2xl p-5 cursor-pointer transition-all hover:shadow-md hover:-translate-y-1 group",
                    isSelected && "border-primary bg-primary/5 ring-2 ring-primary/20",
                    isLead && "border-amber-200/60"
                  )}
                  onClick={() => openStudentProfile(student.id)}
                  content={
                    <>
                      <ContextMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">
                        Selection
                      </ContextMenuLabel>
                      <ContextMenuItem onClick={() => toggleItem(student)} className="flex items-center gap-2 text-[10px] font-black uppercase">
                        {isSelected ? <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> : <Circle className="w-3.5 h-3.5" />}
                        {isSelected ? "Unselect" : "Select"}
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuLabel className="text-[10px] font-black uppercase text-muted-foreground">Actions</ContextMenuLabel>
                      <ContextMenuItem asChild>
                        <Link href={`/dashboard/students/profile/?id=${student.id}`} className="flex items-center gap-2">
                          <Eye className="w-3.5 h-3.5" /> View Profile
                        </Link>
                      </ContextMenuItem>
                      <ContextMenuItem onClick={() => { setSelectedStudent(student); setIsEditOpen(true); }} className="flex items-center gap-2">
                        <UserCog className="w-3.5 h-3.5" /> Edit Profile
                      </ContextMenuItem>
                      {isLead && (
                        <ContextMenuItem onClick={() => promoteToAdmission(student)} className="flex items-center gap-2 text-green-600 font-bold">
                          <ArrowRight className="w-3.5 h-3.5" /> Promote to Admission
                        </ContextMenuItem>
                      )}
                      <ContextMenuSeparator />
                      <ContextMenuItem className="text-destructive flex items-center gap-2" onClick={() => deleteStudent(student.id)}>
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </ContextMenuItem>
                    </>
                  }
                >
                  {/* Lead accent bar */}
                  {isLead && (
                    <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r from-amber-400 to-orange-400" />
                  )}

                  <div className="flex items-start justify-between mb-4 mt-1">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0",
                      isLead ? "bg-amber-500/10 text-amber-600" : "bg-primary/10 text-primary"
                    )}>
                      {(student.name || "ST").slice(0, 2).toUpperCase()}
                    </div>
                    {getStatusBadge(student.status)}
                  </div>

                  <h3 className={cn("font-black text-foreground text-base group-hover:text-primary transition-colors uppercase truncate mb-1", isLead && "group-hover:text-amber-600")}>
                    {student.name}
                  </h3>
                  <p className="text-[10px] text-muted-foreground font-bold truncate mb-3">{student.email}</p>

                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="w-3 h-3 text-primary/60 shrink-0" />
                    <span className="text-xs font-bold text-foreground uppercase truncate">
                      {student.university || student.country || "TBD"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                    {getModelBadge(student.businessModel)}
                    <Badge variant="secondary" className="text-[8px] font-black uppercase bg-muted/50 border-none">
                      {student.branch || "Head Office"}
                    </Badge>
                  </div>

                  {/* Selection overlay dot */}
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                  )}
                </ContextMenuActionWrapper>
              );
            })}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageChange={setPage}
            onPageSizeChange={(s: number) => { setPageSize(s); setPage(1); }}
          />
        </div>
      )}

      {/* ── Dialogs ────────────────────────────────────────────────── */}
      <AddStudentDialog open={isAddOpen} onOpenChange={setIsAddOpen} />
      <EditStudentDialog student={selectedStudent} open={isEditOpen} onOpenChange={setIsEditOpen} />

      <CompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        items={selectedItems}
        type="student"
      />
    </div>
  );
}

export default function StudentHubPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 flex items-center justify-center">
          <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <StudentHubContent />
    </Suspense>
  );
}
