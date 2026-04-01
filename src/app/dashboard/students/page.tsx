"use client";

import { useState } from "react";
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
  Globe,
  Building2,
  MapPin,
  ChevronRight,
  ShieldAlert,
  Trash2,
  UserCog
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
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import Link from "next/link";
import { Student } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

/**
 * Student Registry Sector
 * Central terminal for personnel command and dossier lifecycle management.
 * Hardened with Role-Based Access Control (RBAC).
 */
export default function StudentsPage() {
  const { students, loading, deleteStudent } = useStudents();
  const { isAdmin } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.program || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.university || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.country || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.branch || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Lead': return <Badge variant="outline" className="border-slate-300 text-slate-600 dark:text-slate-300">Lead</Badge>;
      case 'Contacted': return <Badge className="bg-blue-600 text-white hover:bg-blue-700">Contacted</Badge>;
      case 'Applied': return <Badge className="bg-amber-500 text-white hover:bg-amber-600">Applied</Badge>;
      case 'Accepted': return <Badge className="bg-green-600 text-white hover:bg-green-700">Accepted</Badge>;
      case 'Enrolled': return <Badge className="bg-purple-600 text-white hover:bg-purple-700">Enrolled</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleEditClick = (student: Student) => {
    setSelectedStudent(student);
    setIsEditDialogOpen(true);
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
            placeholder="Search dossiers by name, university, email or branch..." 
            className="pl-10 w-full bg-card h-11 rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto justify-center font-black uppercase text-[10px] tracking-widest h-11 rounded-xl">
          <Filter className="w-4 h-4" />
          Filter Node
        </Button>
      </div>

      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead className="min-w-[200px]">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-foreground font-black uppercase text-[9px] tracking-widest">
                    Student Dossier
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest">Status</TableHead>
                <TableHead className="min-w-[200px] font-black uppercase text-[9px] tracking-widest">Academic Path</TableHead>
                <TableHead className="font-black uppercase text-[9px] tracking-widest">Regional Hub</TableHead>
                <TableHead className="min-w-[180px] font-black uppercase text-[9px] tracking-widest">Transmission</TableHead>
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
                filteredStudents.map((student) => (
                  <TableRow key={student.id} className="group hover:bg-muted/20 transition-colors border-b last:border-0">
                    <TableCell>
                      <Link href={`/dashboard/students/profile/?id=${student.id}`} className="block">
                        <div className="font-black text-foreground group-hover:text-primary transition-colors text-sm">{student.name}</div>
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
                      <div className="text-[10px] font-bold text-muted-foreground truncate max-w-[200px] mt-0.5">{student.program || student.course}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase mt-0.5">{student.intake}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-[10px] text-foreground font-black uppercase">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {student.branch || "Head Office"}
                      </div>
                      <div className="text-[8px] font-bold text-muted-foreground uppercase mt-0.5">{student.country}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold">
                          <Mail className="w-3 h-3" />
                          {student.email}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold">
                          <Phone className="w-3 h-3" />
                          {student.phone}
                        </div>
                      </div>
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
                              <DropdownMenuItem onClick={() => handleEditClick(student)} className="text-[10px] font-black uppercase tracking-widest">
                                <UserCog className="w-3.5 h-3.5 mr-2" />
                                Update Metadata
                              </DropdownMenuItem>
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
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Mobile/Tablet Card View */}
        <div className="lg:hidden p-4 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-slate-400 font-black uppercase text-[10px] tracking-widest animate-pulse">Synchronizing Node...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="py-12 text-center text-slate-400 italic text-sm">No dossiers found.</div>
          ) : (
            filteredStudents.map((student) => (
              <div key={student.id} className="p-4 rounded-xl border bg-background space-y-4 hover:border-primary/30 transition-all shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <Link href={`/dashboard/students/profile/?id=${student.id}`} className="min-w-0 flex-1">
                    <p className="font-black text-slate-900 truncate">{student.name}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">ID: {student.id.slice(0, 8)}</p>
                  </Link>
                  {getStatusBadge(student.status)}
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">University</p>
                    <p className="text-xs font-black truncate text-slate-700">{student.university || "TBD"}</p>
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Regional Hub</p>
                    <p className="text-xs font-black truncate text-slate-700">{student.branch || "Head Office"}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400" asChild>
                      <a href={`mailto:${student.email}`}><Mail className="w-4 h-4" /></a>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg bg-slate-50 text-slate-400" asChild>
                      <a href={`tel:${student.phone}`}><Phone className="w-4 h-4" /></a>
                    </Button>
                  </div>
                  <Button variant="outline" size="sm" className="h-8 px-4 font-black uppercase text-[9px] tracking-widest gap-2" asChild>
                    <Link href={`/dashboard/students/profile/?id=${student.id}`}>
                      Dossier Hub
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))
          )}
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
