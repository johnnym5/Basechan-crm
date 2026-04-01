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
  Mail, 
  Phone,
  ArrowUpDown,
  Building2,
  MapPin,
  ChevronRight,
  Trash2,
  UserCog,
  Check,
  AlertTriangle,
  UserCircle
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

/**
 * Student Registry Sector
 * Central terminal for personnel command and dossier lifecycle management.
 */
export default function StudentsPage() {
  const { students, loading, deleteStudent } = useStudents();
  const { isAdmin } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [branchFilter, setBranchFilter] = useState<string[]>([]);
  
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Lead': return <Badge variant="outline" className="border-slate-300 text-slate-600">Lead</Badge>;
      case 'Contacted': return <Badge className="bg-blue-600 text-white">Contacted</Badge>;
      case 'Applied': return <Badge className="bg-amber-500 text-white">Applied</Badge>;
      case 'Accepted': return <Badge className="bg-green-600 text-white">Accepted</Badge>;
      case 'Enrolled': return <Badge className="bg-purple-600 text-white">Enrolled</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const toggleFilter = (list: string[], setList: (l: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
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
          <h1 className="text-2xl font-black tracking-tighter text-foreground">Student Registry</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Personnel Command & Dossier Lifecycle Management</p>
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
                onCheckedChange={() => toggleFilter(statusFilter, setStatusFilter, status)}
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
                onCheckedChange={() => toggleFilter(branchFilter, setBranchFilter, branch)}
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

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="min-w-[200px]">
                  <div className="flex items-center gap-2 font-black uppercase text-[9px] tracking-widest">
                    Student Dossier
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest">Status</TableHead>
                <TableHead className="min-w-[180px] font-black uppercase text-[9px] tracking-widest">Academic Path</TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest">Personnel</TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest">Regional Hub</TableHead>
                <TableHead className="text-right font-black uppercase text-[9px] tracking-widest">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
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
                  return (
                    <TableRow key={student.id} className="group hover:bg-muted/20 transition-colors border-b last:border-0">
                      <TableCell>
                        <Link href={`/dashboard/students/profile/?id=${student.id}`} className="block">
                          <div className="flex items-center gap-2">
                            <div className="font-black text-foreground group-hover:text-primary transition-colors text-sm">{student.name}</div>
                            {stale && (
                              <div className="flex items-center gap-1 text-[8px] font-black text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 animate-pulse">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                STALE NODE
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
                      <TableCell>
                        {getStatusBadge(student.status)}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-black text-foreground flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-primary" />
                          {student.university || "TBD"}
                        </div>
                        <div className="text-[10px] font-bold text-muted-foreground truncate max-w-[180px] mt-0.5">{student.program || student.course}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-[10px] text-foreground font-black uppercase">
                          <UserCircle className="w-3.5 h-3.5 text-slate-400" />
                          {student.counselorName || "Unassigned"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-[10px] text-foreground font-black uppercase">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {student.branch || "Head Office"}
                        </div>
                        <div className="text-[8px] font-bold text-muted-foreground uppercase mt-0.5">{student.country}</div>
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

      <AddStudentDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />

      <EditStudentDialog
        student={selectedStudent}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
    </div>
  );
}
