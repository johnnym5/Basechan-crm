"use client";

import { useState, useEffect } from "react";
import { useStudents } from "@/hooks/useStudents";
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
  History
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
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import Link from "next/link";
import { Student, StudentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

/**
 * Student Registry Sector
 * Central terminal for personnel command and bulk dossier management.
 */
export default function StudentsPage() {
  const { students, loading, deleteStudent, updateStudent } = useStudents();
  const { isAdmin, profile } = useAuth();
  const { toast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [branchFilter, setBranchFilter] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [branches, setBranches] = useState<string[]>([]);

  useEffect(() => {
    const fetchBranches = async () => {
      const snap = await getDocs(query(collection(db, "branches")));
      setBranches(Array.from(new Set(snap.docs.map(d => d.data().name))));
    };
    fetchBranches();
  }, []);

  const filteredStudents = students.filter(student => {
    const queryLower = searchQuery.toLowerCase();
    const matchesSearch = student.name.toLowerCase().includes(queryLower) ||
      student.email.toLowerCase().includes(queryLower) ||
      (student.university || "").toLowerCase().includes(queryLower) ||
      (student.counselorName || "").toLowerCase().includes(queryLower);
    
    const matchesStatus = statusFilter.length === 0 || statusFilter.includes(student.status);
    const matchesBranch = branchFilter.length === 0 || branchFilter.includes(student.branch || "Head Office");

    return matchesSearch && matchesStatus && matchesBranch;
  });

  const handleSelectAll = () => {
    if (selectedIds.length === filteredStudents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredStudents.map(s => s.id));
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBulkStatusUpdate = async (status: StudentStatus) => {
    const promises = selectedIds.map(id => updateStudent({ id, updates: { status } }));
    await Promise.all(promises);
    toast({
      title: "Batch Transition Executed",
      description: `Synchronized ${selectedIds.length} dossiers to ${status}.`,
    });
    setSelectedIds([]);
  };

  const handleBulkPurge = async () => {
    if (!confirm(`CAUTION: Confirm permanent purge of ${selectedIds.length} dossiers?`)) return;
    const promises = selectedIds.map(id => deleteStudent(id));
    await Promise.all(promises);
    toast({
      variant: "destructive",
      title: "Batch Purge Complete",
      description: `Registry nodes disconnected for ${selectedIds.length} records.`,
    });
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

  const isStale = (updatedAt: number) => {
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    return Date.now() - updatedAt > SEVEN_DAYS_MS;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Student Registry</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Personnel Command & Bulk Dossier Management</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="flex items-center gap-2 w-full sm:w-auto justify-center font-black uppercase tracking-widest text-[10px] h-11 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          Register Student
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search by name, university, counselor or email..." 
            className="pl-10 w-full bg-card h-11 rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto justify-center font-black uppercase text-[10px] tracking-widest h-11 rounded-xl">
              <Filter className="w-4 h-4" />
              Filter Registry {(statusFilter.length > 0 || branchFilter.length > 0) && `(${statusFilter.length + branchFilter.length})`}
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
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              className="text-[10px] font-black uppercase text-center justify-center text-primary"
              onClick={() => { setStatusFilter([]); setBranchFilter([]); }}
            >
              Clear All Filters
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bulk Action Command Node */}
      {selectedIds.length > 0 && (
        <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-top-2 duration-300 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="bg-primary p-2 rounded-lg">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest">{selectedIds.length} Dossiers Selected</p>
              <p className="text-[9px] text-slate-400 font-bold uppercase">Batch operational command active</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="bg-white/10 hover:bg-white/20 border-none text-[10px] font-black uppercase tracking-widest h-9 flex-1 sm:flex-none">
                  Transition Status <ChevronDown className="ml-2 w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'].map(status => (
                  <DropdownMenuItem key={status} className="text-[10px] font-black uppercase" onClick={() => handleBulkStatusUpdate(status as any)}>
                    Move to {status}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            {isAdmin && (
              <Button size="sm" variant="destructive" className="h-9 px-4 text-[10px] font-black uppercase tracking-widest flex-1 sm:flex-none" onClick={handleBulkPurge}>
                <Trash2 className="w-3.5 h-3.5 mr-2" /> Purge Batch
              </Button>
            )}
            <Button size="sm" variant="ghost" className="h-9 px-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white" onClick={() => setSelectedIds([])}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="w-12 text-center p-0">
                  <button onClick={handleSelectAll} className="p-4 hover:bg-muted transition-colors">
                    {selectedIds.length === filteredStudents.length && filteredStudents.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-primary" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300" />
                    )}
                  </button>
                </TableHead>
                <TableHead className="min-w-[200px]">
                  <div className="flex items-center gap-2 font-black uppercase text-[9px] tracking-widest">
                    Student Dossier
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest text-center">Status</TableHead>
                <TableHead className="min-w-[180px] font-black uppercase text-[9px] tracking-widest">Academic Path</TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest text-center">Branch Hub</TableHead>
                <TableHead className="text-right font-black uppercase text-[9px] tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin text-primary" />
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Accessing Registry...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground font-bold uppercase text-[10px] tracking-widest">
                    No matching dossiers identified.
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student) => {
                  const stale = isStale(student.updatedAt);
                  const isSelected = selectedIds.includes(student.id);
                  
                  return (
                    <TableRow key={student.id} className={cn(
                      "group transition-colors border-b last:border-0",
                      isSelected ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-muted/20"
                    )}>
                      <TableCell className="text-center p-0">
                        <button onClick={() => handleSelectOne(student.id)} className="p-4 w-full h-full flex items-center justify-center">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-primary" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-200 group-hover:text-slate-300" />
                          )}
                        </button>
                      </TableCell>
                      <TableCell>
                        <Link href={`/dashboard/students/profile/?id=${student.id}`} className="block">
                          <div className="flex items-center gap-2">
                            <div className="font-black text-foreground group-hover:text-primary transition-colors text-sm">{student.name}</div>
                            {stale && (
                              <div className="flex items-center gap-1 text-[7px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 animate-pulse">
                                <AlertTriangle className="w-2 h-2" />
                                STALE
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[8px] font-black text-muted-foreground uppercase tracking-tighter">ID: {student.id.slice(0, 8)}</span>
                            {(student.tags || []).map(tag => (
                              <Badge key={tag} variant="outline" className="text-[7px] px-1.5 py-0 h-3.5 border-muted text-muted-foreground font-black uppercase">{tag}</Badge>
                            ))}
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(student.status)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-black text-foreground flex items-center gap-1.5">
                          <Building2 className="w-3 h-3 text-primary" />
                          {student.university || "TBD"}
                        </div>
                        <div className="text-[10px] font-bold text-muted-foreground truncate max-w-[180px] mt-0.5 uppercase">{student.program || student.course}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="text-[8px] font-black uppercase tracking-widest bg-muted/50 border-none">
                          <MapPin className="w-2 h-2 mr-1" />
                          {student.branch || "Head Office"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem asChild className="text-[10px] font-black uppercase tracking-widest">
                              <Link href={`/dashboard/students/profile/?id=${student.id}`}>View Dossier</Link>
                            </DropdownMenuItem>
                            {isAdmin && (
                              <>
                                <DropdownMenuItem onClick={() => { setSelectedStudent(student); setIsEditDialogOpen(true); }} className="text-[10px] font-black uppercase tracking-widest">
                                  <UserCog className="w-3.5 h-3.5 mr-2" />
                                  Update Metadata
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-destructive focus:text-destructive text-[10px] font-black uppercase tracking-widest"
                                  onClick={() => deleteStudent(student.id)}
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-2" />
                                  Purge Record
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <AddStudentDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />
      <EditStudentDialog student={selectedStudent} open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen} />
    </div>
  );
}
