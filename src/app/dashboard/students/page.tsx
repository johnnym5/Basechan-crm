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
  ChevronDown,
  RefreshCw,
  Target,
  Users,
  Eye,
  Calendar,
  MessageSquare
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
import { ContextMenuActionWrapper } from "@/components/ContextMenuActionWrapper";
import Link from "next/link";
import { Student, StudentStatus, Lead } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

/**
 * Student Management Hub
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

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    const params = new URLSearchParams(searchParams);
    params.set("view", val);
    router.replace(`?${params.toString()}`);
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Lead': return <Badge variant="outline" className="border-slate-300 text-slate-600 font-black uppercase text-[8px]">New</Badge>;
      case 'Contacted': return <Badge className="bg-blue-600 text-white font-black uppercase text-[8px]">Active</Badge>;
      case 'Applied': return <Badge className="bg-amber-500 text-white font-black uppercase text-[8px]">Processing</Badge>;
      case 'Accepted': return <Badge className="bg-green-600 text-white font-black uppercase text-[8px]">Accepted</Badge>;
      case 'Enrolled': return <Badge className="bg-purple-600 text-white font-black uppercase text-[8px]">Completed</Badge>;
      default: return <Badge variant="secondary" className="font-black uppercase text-[8px]">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase flex items-center gap-3">
            <Users className="w-7 h-7 text-primary" />
            Student Management
          </h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Manage leads and enrolled students</p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'students' ? (
            <Button onClick={() => setIsAddStudentOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Add Student
            </Button>
          ) : (
            <Button onClick={() => setIsAddLeadOpen(true)} className="gap-2 font-black uppercase text-[10px] tracking-widest h-11 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Add Lead
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-6 overflow-x-auto scrollbar-hide flex">
          <TabsTrigger value="students" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Student List
            <Badge variant="secondary" className="ml-2 bg-slate-100 text-[8px] h-4 font-black">{students.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="leads" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
            Incoming Leads
            <Badge variant="secondary" className="ml-2 bg-slate-100 text-[8px] h-4 font-black">{leads.filter(l => l.stage !== 'Converted').length}</Badge>
          </TabsTrigger>
        </TabsList>

        <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by name, email, or school..." 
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
                  Filters
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[10px] font-black uppercase">Status</DropdownMenuLabel>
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
          )}
        </div>

        <TabsContent value="students" className="mt-0">
          <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Student Name</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Applied Course</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Branch</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentsLoading ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredStudents.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No students found.</TableCell></TableRow>
                  ) : filteredStudents.map((student) => (
                    <ContextMenuActionWrapper 
                      key={student.id} 
                      as="tr"
                      className="hover:bg-muted/20 border-b last:border-0 group"
                      content={
                        <>
                          <DropdownMenuLabel className="text-[10px] font-black uppercase px-2 py-1">Quick Actions</DropdownMenuLabel>
                          <ContextMenuItem asChild>
                            <Link href={`/dashboard/students/profile/?id=${student.id}`} className="flex items-center gap-2">
                              <Eye className="w-3.5 h-3.5" /> View Profile
                            </Link>
                          </ContextMenuItem>
                          <ContextMenuItem onClick={() => { setSelectedStudent(student); setIsEditStudentOpen(true); }} className="flex items-center gap-2">
                            <UserCog className="w-3.5 h-3.5" /> Edit Details
                          </ContextMenuItem>
                          <ContextMenuSeparator />
                          <ContextMenuItem className="text-destructive flex items-center gap-2" onClick={() => deleteStudent(student.id)}>
                            <Trash2 className="w-3.5 h-3.5" /> Delete Profile
                          </ContextMenuItem>
                        </>
                      }
                    >
                      <TableCell>
                        <Link href={`/dashboard/students/profile/?id=${student.id}`} className="group">
                          <p className="font-black text-slate-900 text-sm group-hover:text-primary transition-colors">{student.name}</p>
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{student.email}</p>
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
                                <UserCog className="w-3.5 h-3.5 mr-2" /> Edit Details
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
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Candidate</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-14">Interest</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center h-14">Source</TableHead>
                    <TableHead className="text-right text-[10px] font-black uppercase tracking-widest h-14">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leadsLoading ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary" /></TableCell></TableRow>
                  ) : filteredLeads.filter(l => l.stage !== 'Converted').length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="h-32 text-center text-slate-400 font-black uppercase text-[10px]">No new leads.</TableCell></TableRow>
                  ) : filteredLeads.filter(l => l.stage !== 'Converted').map((lead) => (
                    <ContextMenuActionWrapper 
                      key={lead.id} 
                      as="tr"
                      className="hover:bg-muted/20 border-b last:border-0 group"
                      content={
                        <>
                          <DropdownMenuLabel className="text-[10px] font-black uppercase px-2 py-1">Lead Actions</DropdownMenuLabel>
                          <ContextMenuItem onClick={() => { setSelectedLead(lead); setIsConvertLeadOpen(true); }} className="flex items-center gap-2 text-green-600 font-bold">
                            <Target className="w-3.5 h-3.5" /> Convert to Student
                          </ContextMenuItem>
                          <ContextMenuItem className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5" /> Schedule Call
                          </ContextMenuItem>
                          <ContextMenuItem className="flex items-center gap-2">
                            <MessageSquare className="w-3.5 h-3.5" /> Send Message
                          </ContextMenuItem>
                          <ContextMenuSeparator />
                          <ContextMenuItem className="text-destructive flex items-center gap-2" onClick={() => deleteLead(lead.id)}>
                            <Trash2 className="w-3.5 h-3.5" /> Archive Lead
                          </ContextMenuItem>
                        </>
                      }
                    >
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
                          <span className="text-primary/60">{lead.country}</span>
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
                              <DropdownMenuItem className="text-[10px] font-black uppercase text-destructive" onClick={() => deleteLead(lead.id)}>Archive Lead</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
