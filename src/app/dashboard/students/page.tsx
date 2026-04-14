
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
  MapPin,
  Trash2,
  UserCog,
  AlertTriangle,
  UserCircle,
  CheckSquare,
  Square,
  ChevronDown,
  RefreshCw,
  ArrowUpDown,
  Archive,
  History,
  Target,
  Mail,
  Zap,
  Users,
  Briefcase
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
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { AddLeadDialog } from "@/components/leads/AddLeadDialog";
import { ConvertLeadDialog } from "@/components/leads/ConvertLeadDialog";
import Link from "next/link";
import { Student, StudentStatus, Lead } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

/**
 * Unified Student Hub
 * Central terminal for the entire student lifecycle: from Lead Inflow to Verified Registry.
 */
function StudentHubContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialView = searchParams.get("view") === "leads" ? "leads" : "students";
  
  const { students, loading: studentsLoading, deleteStudent, updateStudent } = useStudents();
  const { leads, loading: leadsLoading, deleteLead } = useLeads();
  const { isAdmin, profile } = useAuth();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<string>(initialView);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [branchFilter, setBranchFilter] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isConvertLeadOpen, setIsConvertLeadOpen] = useState(false);
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [branches, setBranches] = useState<string[]>([]);

  useEffect(() => {
    const fetchBranches = async () => {
      const snap = await getDocs(query(collection(db, "branches")));
      setBranches(Array.from(new Set(snap.docs.map(d => d.data().name))));
    };
    fetchBranches();
  }, []);

  // Update URL on tab change
  const handleTabChange = (val: string) => {
    setActiveTab(val);
    const params = new URLSearchParams(searchParams);
    params.set("view", val);
    router.replace(`?${params.toString()}`);
    setSelectedIds([]);
    setSearchQuery("");
  };

  const filteredStudents = students.filter(student => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = student.name.toLowerCase().includes(queryLower) ||
      student.email.toLowerCase().includes(queryLower) ||
      (student.university || "").toLowerCase().includes(queryLower);
    
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(student.status);
    const matchesBranch = branchFilter.length === 0 || branchFilter.includes(student.branch || "Head Office");

    return matchesSearch && matchesStatus && matchesBranch;
  });

  const filteredLeads = leads.filter(lead => {
    const queryLower = searchQuery.toLowerCase();
    return lead.name.toLowerCase().includes(queryLower) ||
      lead.email.toLowerCase().includes(queryLower) ||
      lead.country.toLowerCase().includes(queryLower);
  });

  const handleSelectAll = () => {
    if (activeTab === 'students') {
      setSelectedIds(selectedIds.length === filteredStudents.length ? [] : filteredStudents.map(s => s.id));
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkStatusUpdate = async (status: StudentStatus) => {
    const promises = selectedIds.map(id => updateStudent(id, { status }));
    await Promise.all(promises);
    toast({ title: "Batch Transition Executed", description: `Synchronized ${selectedIds.length} dossiers to ${status}.` });
    setSelectedIds([]);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Lead': return <Badge variant="outline" className="border-slate-300 text-slate-600 font-black uppercase text-[8px]">Lead</Badge>;
      case 'Contacted': return <Badge className="bg-blue-600 text-white font-black uppercase text-[8px]">Contacted</Badge>;
      case 'Applied': return <Badge className="bg-amber-500 text-white font-black uppercase text-[8px]">Applied</Badge>;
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
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Unified Personnel Command Node</p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'students' ? (
            <Button onClick={() => setIsAddStudentOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Register Student
            </Button>
          ) : (
            <Button onClick={() => setIsAddLeadOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> New Lead Node
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="students" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Verified Registry
            <Badge variant="secondary" className="ml-2 bg-slate-100 text-[8px] h-4 font-black">{students.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="leads" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Lead Inflow
            <Badge variant="secondary" className="ml-2 bg-slate-100 text-[8px] h-4 font-black">{leads.filter(l => l.stage !== 'Converted').length}</Badge>
          </TabsTrigger>
        </TabsList>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder={activeTab === 'students' ? "Search registry by name, university or email..." : "Search leads by candidate, email or region..."} 
              className="pl-10 w-full bg-card h-11 rounded-xl font-bold text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          {activeTab === 'students' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto justify-center font-black uppercase text-[10px] tracking-widest h-11 rounded-xl">
                  <Filter className="w-4 h-4" />
                  Filters {(statusFilter.length > 0 || branchFilter.length > 0) && `(${statusFilter.length + branchFilter.length})`}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[10px] font-black uppercase">Pipeline Stage</DropdownMenuLabel>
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
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[10px] font-black uppercase">Regional Hub</DropdownMenuLabel>
                {['Head Office', ...branches].map(branch => (
                  <DropdownMenuCheckboxItem 
                    key={branch} 
                    checked={branchFilter.includes(branch)}
                    onCheckedChange={() => setBranchFilter(prev => prev.includes(branch) ? prev.filter(i => i !== branch) : [...prev, branch])}
                    className="text-[10px] font-black uppercase"
                  >
                    {branch}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Bulk Action Node */}
        {selectedIds.length > 0 && activeTab === 'students' && (
          <div className="bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between mb-6 shadow-2xl animate-in slide-in-from-top-2">
            <div className="flex items-center gap-4 px-2">
              <CheckSquare className="w-5 h-5 text-primary" />
              <p className="text-[10px] font-black uppercase tracking-widest">{selectedIds.length} Dossiers Selected</p>
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="bg-white/10 hover:bg-white/20 text-[9px] font-black uppercase tracking-widest h-8 px-4">Transition Stage <ChevronDown className="ml-2 w-3 h-3" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'].map(s => (
                    <DropdownMenuItem key={s} className="text-[9px] font-black uppercase" onClick={() => handleBulkStatusUpdate(s as any)}>Move to {s}</DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button size="sm" variant="ghost" className="text-slate-400 hover:text-white text-[9px] font-black uppercase" onClick={() => setSelectedIds([])}>Cancel</Button>
            </div>
          </div>
        )}

        <TabsContent value="students" className="mt-0">
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="w-12 text-center p-0">
                      <button onClick={handleSelectAll} className="p-4"><Square className="w-4 h-4 text-slate-300" /></button>
                    </TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student Dossier</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Academic Path</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Branch Hub</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsLoading ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredStudents.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No registry entries identified.</TableCell></TableRow>
                  ) : filteredStudents.map((student) => (
                    <TableRow key={student.id} className={cn("hover:bg-muted/20 border-b last:border-0", selectedIds.includes(student.id) && "bg-primary/5")}>
                      <TableCell className="text-center p-0">
                        <button onClick={() => handleSelectOne(student.id)} className="p-4">{selectedIds.includes(student.id) ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4 text-slate-200" />}</button>
                      </TableCell>
                      <TableCell>
                        <Link href={`/dashboard/students/profile/?id=${student.id}`} className="group">
                          <p className="font-black text-slate-900 text-sm group-hover:text-primary transition-colors">{student.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ID: {student.id.slice(0, 8)}</p>
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">{getStatusBadge(student.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3 h-3 text-primary/60" />
                          <span className="text-xs font-bold text-slate-700">{student.university || "TBD"}</span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase truncate max-w-[150px] mt-0.5">{student.program}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="text-[8px] font-black uppercase bg-slate-50 border-none">
                          {student.branch || "Head Office"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem asChild className="text-[10px] font-black uppercase"><Link href={`/dashboard/students/profile/?id=${student.id}`}>View Profile</Link></DropdownMenuItem>
                            {isAdmin && (
                              <DropdownMenuItem onClick={() => { setSelectedStudent(student); setIsEditStudentOpen(true); }} className="text-[10px] font-black uppercase">
                                <UserCog className="w-3.5 h-3.5 mr-2" /> Update Metadata
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="mt-0">
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Candidate Identification</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Target Path</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Origin</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leadsLoading ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredLeads.filter(l => l.stage !== 'Converted').length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No lead nodes identified.</TableCell></TableRow>
                  ) : filteredLeads.filter(l => l.stage !== 'Converted').map((lead) => (
                    <TableRow key={lead.id} className="hover:bg-muted/20 border-b last:border-0 group">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary font-black text-xs shrink-0">{lead.name.slice(0, 2).toUpperCase()}</div>
                          <div className="min-w-0">
                            <p className="font-black text-slate-900 text-sm uppercase truncate">{lead.name}</p>
                            <p className="text-[10px] text-slate-400 font-bold truncate">{lead.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={cn("text-[8px] font-black uppercase border-none px-2", lead.stage === 'New' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700')}>
                          {lead.stage}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-xs font-black text-slate-700 uppercase">
                          <MapPin className="w-3 h-3 text-primary/60" /> {lead.country}
                        </div>
                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-1 truncate max-w-[150px]">{lead.studyGoal}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="text-[8px] font-black uppercase border-slate-200 bg-slate-50">{lead.source}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" className="h-8 px-3 text-[9px] font-black uppercase bg-green-600 hover:bg-green-700 gap-2 shadow-lg" onClick={() => { setSelectedLead(lead); setIsConvertLeadOpen(true); }}>
                            <Target className="w-3.5 h-3.5" /> Convert
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-primary"><MoreVertical className="w-4 h-4" /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem className="text-[10px] font-black uppercase">Schedule Follow-up</DropdownMenuItem>
                              <DropdownMenuItem className="text-[10px] font-black uppercase text-destructive" onClick={() => deleteLead(lead.id)}>Archive Lead</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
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
    </div>
  );
}

export default function StudentHubPage() {
  return (
    <Suspense fallback={<div className="h-64 flex items-center justify-center"><RefreshCw className="w-8 h-8 animate-spin text-primary" /></div>}>
      <StudentHubContent />
    </Suspense>
  );
}
