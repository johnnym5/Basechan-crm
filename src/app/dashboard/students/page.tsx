"use client";

import { useState, useEffect, Suspense } from "react";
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
  ChevronDown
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
import Link from "next/link";
import { Student, Lead } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
  
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isConvertLeadOpen, setIsConvertLeadOpen] = useState(false);
  const [isViewLeadOpen, setIsViewLeadOpen] = useState(false);
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  useEffect(() => {
    const view = searchParams.get("view");
    if (view === "leads" || view === "students") {
      setActiveTab(view);
    }
  }, [searchParams]);

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", val);
    router.replace(`?${params.toString()}`);
    setSearchQuery("");
  };

  const filteredStudents = students.filter(student => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = (student.name || "").toLowerCase().includes(queryLower) ||
      (student.email || "").toLowerCase().includes(queryLower) ||
      (student.university || "").toLowerCase().includes(queryLower);
    
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(student.status);
    const matchesModel = modelFilter === 'all' || student.businessModel === modelFilter;
    return matchesSearch && matchesStatus && matchesModel;
  });

  const filteredLeads = leads.filter(lead => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = (lead.name || "").toLowerCase().includes(queryLower) ||
      (lead.email || "").toLowerCase().includes(queryLower) ||
      (lead.country || "").toLowerCase().includes(queryLower);
    const matchesModel = modelFilter === 'all' || lead.businessModel === modelFilter;
    return matchesSearch && matchesModel;
  });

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
                className="text-[10px) font-black uppercase p-3 rounded-lg cursor-pointer"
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
            <Badge variant="secondary" className="ml-2 bg-muted text-[8px] h-4 font-black">{students.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="leads" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Incoming Leads
            <Badge variant="secondary" className="ml-2 bg-muted text-[8px] h-4 font-black">{leads.filter(l => l.stage !== 'Converted').length}</Badge>
          </TabsTrigger>
        </TabsList>

        <div className="flex flex-col lg:flex-row items-center gap-4 mb-6">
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
                  Status
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[10px] font-black uppercase">Filter Status</DropdownMenuLabel>
                {['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'].map(status => (
                  <DropdownMenuCheckboxItem 
                    key={status} 
                    checked={statusFilter.includes(status)}
                    onCheckedChange={() => setStatusFilter(prev => prev.includes(status) ? prev.filter(i => i !== status) : [...prev, status])}
                    className="text-[10px] font-black uppercase"
                  >
                    {status}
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
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto relative">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Full Name</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Academic Path</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Branch</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsLoading ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredStudents.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-black uppercase text-[10px]">No registry records found.</TableCell></TableRow>
                  ) : filteredStudents.map((student) => (
                    <ContextMenuActionWrapper 
                      key={student.id} 
                      as="tr"
                      className="hover:bg-muted/20 border-b last:border-0 group"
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
                      <TableCell className="py-4">
                        <Link href={`/dashboard/students/profile/?id=${student.id}`} className="group">
                          <div className="flex items-center gap-4 hover:bg-muted/50 p-2 rounded-xl transition-all">
                            <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs shrink-0">
                              {(student.name || "ST").slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-black text-foreground text-sm group-hover:text-primary transition-colors uppercase truncate">{student.name}</p>
                              <div className="flex items-center gap-2">
                                <p className="text-[10px] text-muted-foreground font-bold truncate">{student.email}</p>
                                {getModelBadge(student.businessModel)}
                              </div>
                            </div>
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">{getStatusBadge(student.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3 h-3 text-primary/60" />
                          <span className="text-xs font-bold text-foreground uppercase truncate max-w-[200px]">{student.university || "TBD"}</span>
                        </div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase truncate max-w-[150px] mt-0.5">{student.program}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="text-[8px] font-black uppercase bg-muted/50 border-none">
                          {student.branch || "Head Office"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem asChild className="text-[10px] font-black uppercase"><Link href={`/dashboard/students/profile/?id=${student.id}`}>View Profile</Link></DropdownMenuItem>
                            {isAdmin && (
                              <DropdownMenuItem onClick={() => { setSelectedStudent(student); setIsEditStudentOpen(true); }} className="text-[10px] font-black uppercase">
                                <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Metadata
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </ContextMenuActionWrapper>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="mt-0">
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto relative">
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Candidate</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Interest Area</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Source</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leadsLoading ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredLeads.filter(l => l.stage !== 'Converted').length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-black uppercase text-[10px]">No active leads identified.</TableCell></TableRow>
                  ) : filteredLeads.filter(l => l.stage !== 'Converted').map((lead) => (
                    <ContextMenuActionWrapper 
                      key={lead.id} 
                      as="tr"
                      className="hover:bg-muted/20 border-b last:border-0 group"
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
                      <TableCell className="py-4" onClick={() => { setSelectedLead(lead); setIsViewLeadOpen(true); }}>
                        <div className="flex items-center gap-4 cursor-pointer hover:bg-muted/50 p-2 rounded-xl transition-all">
                          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs shrink-0">{(lead.name || "LD").slice(0, 2).toUpperCase()}</div>
                          <div className="min-w-0">
                            <p className="font-black text-foreground text-sm uppercase truncate">{lead.name}</p>
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] text-muted-foreground font-bold truncate">{lead.email}</p>
                              {getModelBadge(lead.businessModel)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={cn("text-[8px] font-black uppercase border-none px-2", lead.stage === 'New' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700')}>
                          {lead.stage}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-xs font-black text-foreground uppercase">
                          <span className="text-primary/60">{lead.country}</span>
                        </div>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase mt-1 truncate max-w-[150px]">{lead.studyGoal}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="text-[8px] font-black uppercase border-border bg-muted/50">{lead.source}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="ghost" className="h-8 px-3 text-[9px] font-black uppercase gap-2 hidden sm:flex" onClick={() => { setSelectedLead(lead); setIsViewLeadOpen(true); }}>
                            <Eye className="w-3.5 h-3.5" /> Details
                          </Button>
                          <Button size="sm" className="h-8 px-3 text-[9px] font-black uppercase bg-green-600 hover:bg-green-700 gap-2 shadow-lg" onClick={() => { setSelectedLead(lead); setIsConvertLeadOpen(true); }}>
                            <Target className="w-3.5 h-3.5" /> Convert
                          </Button>
                        </div>
                      </TableCell>
                    </ContextMenuActionWrapper>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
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
