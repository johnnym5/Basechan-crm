"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useStudents } from "@/hooks/useStudents";
import { useLeads } from "@/hooks/useLeads";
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
  ChevronRight
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { AddLeadDialog } from "@/components/leads/AddLeadDialog";
import { ConvertLeadDialog } from "@/components/leads/ConvertLeadDialog";
import { ViewLeadDialog } from "@/components/leads/ViewLeadDialog";
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { Student, Lead } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/hooks/useSettings";
import { CompareModal } from "@/components/CompareModal";
import { cn } from "@/lib/utils";

/**
 * Pagination Component
 */
const PaginationBar = ({ page, totalPages, totalItems, pageSize, pageSizeOptions, onPageChange, onPageSizeChange }: any) => (
  <div className="flex items-center justify-between pt-6 border-t border-border mt-6">
    <div className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
      Showing {Math.min((page - 1) * pageSize + 1, totalItems)} - {Math.min(page * pageSize, totalItems)} of {totalItems}
    </div>
    <div className="flex items-center gap-2">
      <Select value={pageSize.toString()} onValueChange={(v) => onPageSizeChange(Number(v))}>
        <SelectTrigger className="w-[80px] h-9 text-[10px] font-black uppercase border-border">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {pageSizeOptions.map((opt: number) => <SelectItem key={opt} value={opt.toString()} className="text-[10px] font-black uppercase">{opt} / pg</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="flex bg-card border rounded-lg overflow-hidden">
        <Button variant="ghost" className="h-9 w-9 p-0" disabled={page === 1} onClick={() => onPageChange(page - 1)}><ChevronLeft className="w-4 h-4" /></Button>
        <div className="flex items-center px-3 text-[10px] font-black">{page} / {totalPages}</div>
        <Button variant="ghost" className="h-9 w-9 p-0" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}><ChevronRight className="w-4 h-4" /></Button>
      </div>
    </div>
  </div>
);

/**
 * Student Hub
 * Unified management for Student Profiles and Incoming Leads.
 */
function StudentHubContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const { students, loading: studentsLoading, deleteStudent } = useStudents();
  const { leads, loading: leadsLoading, deleteLead } = useLeads();
  const { isAdmin } = useAuth();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<string>("students");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [modelFilter, setModelFilter] = useState<string>("all");

  // ── Pagination state ──────────────────────────────────────────────────────
  const PAGE_SIZE_OPTIONS = [12, 24, 48] as const;
  const [studentPage, setStudentPage] = useState(1);
  const [leadPage, setLeadPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(24);
  
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isConvertLeadOpen, setIsConvertLeadOpen] = useState(false);
  const [isViewLeadOpen, setIsViewLeadOpen] = useState(false);
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const { pipelineStages } = useSettings();
  
  // Selection States
  const [selectedItems, setSelectedItems] = useState<(Student | Lead)[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const currentCompareType = activeTab === 'students' ? 'student' : 'lead';

  const toggleSelection = (item: any) => {
    setSelectedItems(prev => {
      const exists = prev.find(p => p.id === item.id);
      if (exists) return prev.filter(p => p.id !== item.id);
      return [...prev, item];
    });
  };

  const handleSelectAll = (checked: boolean) => {
    const itemsToSelect = activeTab === 'students' ? pagedStudents : pagedLeads;
    if (checked) {
      const allIds = new Set(selectedItems.map(i => i.id));
      const newItems = itemsToSelect.filter(i => !allIds.has(i.id));
      setSelectedItems(prev => [...prev, ...newItems]);
    } else {
      const currentIds = new Set(itemsToSelect.map(i => i.id));
      setSelectedItems(prev => prev.filter(p => !currentIds.has(p.id)));
    }
  };

  const handleBatchDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedItems.length} items? This action cannot be undone.`)) return;
    try {
      if (activeTab === 'students') {
        await Promise.all(selectedItems.map(item => deleteStudent(item.id)));
      } else {
        await Promise.all(selectedItems.map(item => deleteLead(item.id)));
      }
      setSelectedItems([]);
      toast({ title: 'Success', description: `${selectedItems.length} items deleted successfully.` });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete some items.' });
    }
  };

  useEffect(() => {
    const view = searchParams.get("view");
    if (view === "leads" || view === "students") {
      setActiveTab(view);
    }
  }, [searchParams]);

  useEffect(() => {
    setStatusFilter([]);
    setSelectedItems([]);
  }, [activeTab]);

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", val);
    router.replace(`?${params.toString()}`);
    setSearchQuery("");
    setStatusFilter([]);
    setSelectedItems([]);
    setStudentPage(1);
    setLeadPage(1);
  };

  const stageOptions = activeTab === 'students'
    ? pipelineStages
    : Array.from(new Set(leads.map((lead) => lead.stage)));

  const filteredStudents = useMemo(() => students.filter(student => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = (student.name || "").toLowerCase().includes(queryLower) ||
      (student.email || "").toLowerCase().includes(queryLower) ||
      (student.university || "").toLowerCase().includes(queryLower);
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(student.status);
    const matchesModel = modelFilter === 'all' || student.businessModel === modelFilter;
    return matchesSearch && matchesStatus && matchesModel;
  }), [students, searchQuery, statusFilter, modelFilter]);

  const filteredLeads = useMemo(() => leads.filter(lead => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = (lead.name || "").toLowerCase().includes(queryLower) ||
      (lead.email || "").toLowerCase().includes(queryLower) ||
      (lead.country || "").toLowerCase().includes(queryLower);
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(lead.stage);
    const matchesModel = modelFilter === 'all' || lead.businessModel === modelFilter;
    return matchesSearch && matchesStatus && matchesModel && lead.stage !== 'Converted';
  }), [leads, searchQuery, statusFilter, modelFilter]);

  // Reset pages when filters change
  useEffect(() => { setStudentPage(1); }, [searchQuery, statusFilter, modelFilter]);
  useEffect(() => { setLeadPage(1); }, [searchQuery, statusFilter, modelFilter]);

  // ── Paginated slices ───────────────────────────────────────────────────────
  const studentTotalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const leadTotalPages    = Math.max(1, Math.ceil(filteredLeads.length / pageSize));

  const pagedStudents = useMemo(() => {
    const start = (studentPage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, studentPage, pageSize]);

  const pagedLeads = useMemo(() => {
    const start = (leadPage - 1) * pageSize;
    return filteredLeads.slice(start, start + pageSize);
  }, [filteredLeads, leadPage, pageSize]);

  const copyPublicLink = async (source: string) => {
    try {
      const origin = window.location.origin;
      const link = `${origin}/apply?source=${encodeURIComponent(source)}`;
      
      let success = false;
      
      // Modern Clipboard API Protocol
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
        success = true;
      } else {
        // Clinical Fallback Protocol
        const textArea = document.createElement("textarea");
        textArea.value = link;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
          success = document.execCommand('copy');
        } catch (err) {
          success = false;
        }
        document.body.removeChild(textArea);
      }
      
      if (success) {
        toast({
          title: "Transmission Link Generated",
          description: `${source} entry record copied to clipboard.`,
        });
      } else {
        throw new Error("Copy permission denied");
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Clipboard Fault",
        description: "Failed to generate entry record. Manual copy required.",
      });
    }
  };

  const getModelBadge = (model: string | undefined) => {
    const label = model === 'B2B' ? 'Partner' : 'Direct';
    return (
      <Badge variant="outline" className={cn(
        "text-[7px] font-black uppercase px-1.5 h-3.5 border-none",
        model === 'B2B' ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"
      )}>
        {label}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Lead': return <Badge variant="outline" className="border-slate-300 text-slate-600 font-black uppercase text-[8px]">New</Badge>;
      case 'Contacted': return <Badge className="bg-blue-600 text-white font-black uppercase text-[8px]">Active</Badge>;
      case 'Applied': return <Badge className="bg-amber-500 text-white font-black uppercase text-[8px]">Processing</Badge>;
      case 'Accepted': return <Badge className="bg-green-600 text-white font-black uppercase text-[8px]">Accepted</Badge>;
      case 'Enrolled': return <Badge className="bg-purple-600 text-white font-black uppercase text-[8px]">Enrolled</Badge>;
      default: return <Badge variant="secondary" className="font-black uppercase text-[8px]">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Users className="w-7 h-7 text-primary" />
            Student Hub
          </h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Unified Registry Center</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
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
              <DropdownMenuItem 
                onSelect={(e) => { e.preventDefault(); copyPublicLink("Instagram"); }} 
                className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer"
              >
                Instagram
              </DropdownMenuItem>
              <DropdownMenuItem 
                onSelect={(e) => { e.preventDefault(); copyPublicLink("WhatsApp"); }} 
                className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer"
              >
                WhatsApp
              </DropdownMenuItem>
              <DropdownMenuItem 
                onSelect={(e) => { e.preventDefault(); copyPublicLink("Facebook"); }} 
                className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer"
              >
                Facebook
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onSelect={(e) => { e.preventDefault(); copyPublicLink("Direct Share"); }} 
                className="text-[10px] font-black uppercase p-3 rounded-lg cursor-pointer"
              >
                Generic Link
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/dashboard/students/import">
            <Button
              id="import-leads-btn"
              variant="outline"
              className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 border-border flex-1 sm:flex-none"
            >
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              Import Leads
            </Button>
          </Link>

          {activeTab === 'students' ? (
            <Button onClick={() => setIsAddStudentOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg flex-1 sm:flex-none">
              <Plus className="w-4 h-4" /> Add Profile
            </Button>
          ) : (
            <Button onClick={() => setIsAddLeadOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg flex-1 sm:flex-none">
              <Plus className="w-4 h-4" /> Add Lead
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="students" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Student Profiles
            <Badge variant="secondary" className="ml-2 bg-muted text-[8px] h-4 font-black">{filteredStudents.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="leads" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Incoming Leads
            <Badge variant="secondary" className="ml-2 bg-muted text-[8px] h-4 font-black">{filteredLeads.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <div className="flex flex-col lg:flex-row items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 h-11 bg-card border rounded-xl shadow-sm">
              <Checkbox 
                id="select-all" 
                checked={
                  (activeTab === 'students' && pagedStudents.length > 0 && pagedStudents.every(s => selectedItems.find(i => i.id === s.id))) ||
                  (activeTab === 'leads' && pagedLeads.length > 0 && pagedLeads.every(l => selectedItems.find(i => i.id === l.id)))
                }
                onCheckedChange={handleSelectAll}
              />
              <label htmlFor="select-all" className="text-[10px] font-black uppercase whitespace-nowrap cursor-pointer">
                Select Page
              </label>
            </div>
          </div>
          
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search registry database..." 
              className="pl-10 w-full bg-input h-11 rounded-xl font-bold text-sm border-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 flex-1 lg:w-auto justify-center font-black uppercase text-[10px] tracking-widest h-11 rounded-xl border-border">
                  <Filter className="w-4 h-4" />
                  {activeTab === 'students' ? 'Status' : 'Stage'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[10px] font-black uppercase">{activeTab === 'students' ? 'Filter Status' : 'Filter Lead Stage'}</DropdownMenuLabel>
                {stageOptions.map(stage => (
                  <DropdownMenuCheckboxItem 
                    key={stage}
                    checked={statusFilter.includes(stage)}
                    onCheckedChange={(checked) => {
                      if (checked) setStatusFilter([...statusFilter, stage]);
                      else setStatusFilter(statusFilter.filter(s => s !== stage));
                    }}
                    className="text-[10px] font-black uppercase"
                  >
                    {stage}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Select value={modelFilter} onValueChange={setModelFilter}>
              <SelectTrigger className="h-11 flex-1 lg:w-40 font-black uppercase text-[10px] rounded-xl border-border bg-background">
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

        <TabsContent value="students" className="mt-0">
          {studentsLoading ? (
            <div className="h-64 flex items-center justify-center bg-card rounded-2xl border shadow-sm"><RefreshCw className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filteredStudents.length === 0 ? (
            <div className="h-64 flex items-center justify-center bg-card rounded-2xl border shadow-sm text-muted-foreground font-black uppercase text-[10px]">No registry records found.</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {pagedStudents.map((student) => (
                  <ContextMenuActionWrapper
                    key={student.id}
                    as="div"
                    className="relative bg-card hover:bg-muted/30 border shadow-sm rounded-2xl p-5 cursor-pointer transition-all hover:shadow-md hover:-translate-y-1 group"
                    onClick={() => router.push(`/dashboard/students/profile/?id=${student.id}`)}
                    content={
                      <>
                        <DropdownMenuLabel className="text-[10px] font-black uppercase px-2 py-1">Quick Action</DropdownMenuLabel>
                        <ContextMenuItem asChild>
                          <Link href={`/dashboard/students/profile/?id=${student.id}`} className="flex items-center gap-2">
                            <Eye className="w-3.5 h-3.5" /> View Profile
                          </Link>
                        </ContextMenuItem>
                        <ContextMenuItem onClick={() => { setSelectedStudent(student); setIsEditStudentOpen(true); }} className="flex items-center gap-2">
                          <UserCog className="w-3.5 h-3.5" /> Edit Metadata
                        </ContextMenuItem>
                        <ContextMenuSeparator />
                        <ContextMenuItem className="text-destructive flex items-center gap-2" onClick={() => deleteStudent(student.id)}>
                          <Trash2 className="w-3.5 h-3.5" /> Delete Profile
                        </ContextMenuItem>
                      </>
                    }
                  >
                    <div className="absolute top-5 right-5 z-10">
                      <div className="bg-background/80 backdrop-blur-sm p-1 rounded-md border shadow-sm" onClick={(e) => e.stopPropagation()}>
                        <Checkbox 
                          checked={selectedItems.some((item) => item.id === student.id)}
                          onCheckedChange={() => toggleSelection(student)}
                        />
                      </div>
                    </div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-sm shrink-0">
                        {(student.name || "ST").slice(0, 2).toUpperCase()}
                      </div>
                      {getStatusBadge(student.status)}
                    </div>
                    <h3 className="font-black text-foreground text-lg group-hover:text-primary transition-colors uppercase truncate mb-1">{student.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold truncate mb-3">{student.email}</p>
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-3 h-3 text-primary/60" />
                      <span className="text-xs font-bold text-foreground uppercase truncate">{student.university || "TBD"}</span>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                      {getModelBadge(student.businessModel)}
                      <Badge variant="secondary" className="text-[8px] font-black uppercase bg-muted/50 border-none">{student.branch || "Head Office"}</Badge>
                    </div>
                  </ContextMenuActionWrapper>
                ))}
              </div>
              <PaginationBar
                page={studentPage}
                totalPages={studentTotalPages}
                totalItems={filteredStudents.length}
                pageSize={pageSize}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPageChange={setStudentPage}
                onPageSizeChange={(s) => { setPageSize(s); setStudentPage(1); }}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="leads" className="mt-0">
          {leadsLoading ? (
            <div className="h-64 flex items-center justify-center bg-card rounded-2xl border shadow-sm"><RefreshCw className="w-8 h-8 animate-spin text-primary" /></div>
          ) : filteredLeads.length === 0 ? (
            <div className="h-64 flex items-center justify-center bg-card rounded-2xl border shadow-sm text-muted-foreground font-black uppercase text-[10px]">No active leads identified.</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {pagedLeads.map((lead) => (
                    <ContextMenuActionWrapper 
                      key={lead.id} 
                      as="div"
                      className="relative bg-card hover:bg-muted/30 border shadow-sm rounded-2xl p-5 cursor-pointer transition-all hover:shadow-md hover:-translate-y-1 group overflow-hidden"
                      onClick={() => { setSelectedLead(lead); setIsViewLeadOpen(true); }}
                      content={
                        <>
                          <DropdownMenuLabel className="text-[10px] font-black uppercase px-2 py-1">Lead Review</DropdownMenuLabel>
                          <ContextMenuItem onClick={() => { setSelectedLead(lead); setIsViewLeadOpen(true); }} className="flex items-center gap-2">
                            <Eye className="w-3.5 h-3.5" /> View Details
                          </ContextMenuItem>
                          <ContextMenuItem onClick={() => { setSelectedLead(lead); setIsConvertLeadOpen(true); }} className="flex items-center gap-2 text-green-600 font-bold">
                            <Target className="w-3.5 h-3.5" /> Convert to Student
                          </ContextMenuItem>
                          <ContextMenuSeparator />
                          <ContextMenuItem className="text-destructive flex items-center gap-2" onClick={() => deleteLead(lead.id)}>
                            <Trash2 className="w-3.5 h-3.5" /> Archive Lead
                          </ContextMenuItem>
                        </>
                      }
                    >
                      <div className="absolute top-5 right-5 z-10">
                        <div className="bg-background/80 backdrop-blur-sm p-1 rounded-md border shadow-sm" onClick={(e) => e.stopPropagation()}>
                          <Checkbox 
                            checked={selectedItems.some((item) => item.id === lead.id)}
                            onCheckedChange={() => toggleSelection(lead)}
                          />
                        </div>
                      </div>
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <Target className="w-16 h-16" />
                      </div>
                      <div className="flex items-start justify-between mb-4 relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 font-black text-sm shrink-0">
                          {(lead.name || "LD").slice(0, 2).toUpperCase()}
                        </div>
                        <Badge className={cn("text-[8px] font-black uppercase border-none", lead.stage === 'New' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700')}>{lead.stage}</Badge>
                      </div>
                      <h3 className="font-black text-foreground text-lg group-hover:text-amber-600 transition-colors uppercase truncate mb-1 relative z-10">{lead.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-bold truncate mb-3 relative z-10">{lead.email}</p>
                    <div className="flex items-center gap-2 mb-2 relative z-10">
                      <span className="text-xs font-black text-primary/80 uppercase truncate">{lead.country || "Unknown Location"}</span>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50 relative z-10">
                      <p className="text-[9px] font-bold text-muted-foreground uppercase truncate max-w-[120px]">{lead.studyGoal || "General Interest"}</p>
                      <Badge variant="outline" className="text-[8px] font-black uppercase border-border bg-muted/50">{lead.source}</Badge>
                    </div>
                  </ContextMenuActionWrapper>
                ))}
              </div>
              <PaginationBar
                page={leadPage}
                totalPages={leadTotalPages}
                totalItems={filteredLeads.length}
                pageSize={pageSize}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPageChange={setLeadPage}
                onPageSizeChange={(s) => { setPageSize(s); setLeadPage(1); }}
              />
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AddStudentDialog open={isAddStudentOpen} onOpenChange={setIsAddStudentOpen} />
      <EditStudentDialog student={selectedStudent} open={isEditStudentOpen} onOpenChange={setIsEditStudentOpen} />
      <AddLeadDialog open={isAddLeadOpen} onOpenChange={setIsAddLeadOpen} />
      <ConvertLeadDialog lead={selectedLead} open={isConvertLeadOpen} onOpenChange={setIsConvertLeadOpen} />
      <ViewLeadDialog 
        lead={selectedLead} 
        open={isViewLeadOpen} 
        onOpenChange={setIsViewLeadOpen} 
        onConvert={() => {
          setIsViewLeadOpen(false);
          setIsConvertLeadOpen(true);
        }}
        onArchive={() => {
          if (selectedLead && confirm("Are you sure you want to archive this lead?")) {
            deleteLead(selectedLead.id);
            setIsViewLeadOpen(false);
          }
        }}
      />
      


      {selectedItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 px-4 pb-4">
          <div className="mx-auto max-w-7xl rounded-3xl border border-border bg-background/95 backdrop-blur-xl shadow-2xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <Badge variant="secondary" className="bg-primary/20 text-primary text-[10px] uppercase font-black">{selectedItems.length} selected</Badge>
              <p className="text-sm font-black uppercase tracking-widest text-foreground">
                Batch actions available
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button 
                variant="outline"
                onClick={() => {
                  if (selectedItems.length > 4) {
                    toast({ variant: 'destructive', title: 'Limit Exceeded', description: 'Max 4 items allowed for compare.' });
                    return;
                  }
                  setIsCompareModalOpen(true);
                }}
                disabled={selectedItems.length < 2}
                className="gap-2 font-black uppercase text-[10px] tracking-widest h-11"
              >
                <Columns className="w-4 h-4" />
                Compare {selectedItems.length <= 4 ? selectedItems.length : '(Max 4)'}
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleBatchDelete} 
                className="gap-2 font-black uppercase text-[10px] tracking-widest h-11"
              >
                <Trash2 className="w-4 h-4" />
                Delete Selected
              </Button>
              <Button variant="ghost" onClick={() => setSelectedItems([])} className="font-black uppercase text-[10px] tracking-widest h-11">
                Clear Selection
              </Button>
            </div>
          </div>
        </div>
      )}

      <CompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        items={selectedItems}
        type={activeTab === 'students' ? 'student' : 'lead'}
      />
    </div>
  );
}

export default function StudentHubPage() {
  return (
    <Suspense fallback={
      <div className="h-64 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
      </div>
    }>
      <StudentHubContent />
    </Suspense>
  );
}
