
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
  Building2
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

export default function StudentsPage() {
  const { students, loading, deleteStudent } = useStudents();
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.program || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.university || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.country || "").toLowerCase().includes(searchQuery.toLowerCase())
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Student Registry</h1>
          <p className="text-muted-foreground text-sm font-medium">Manage all student dossiers across the lifecycle.</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} className="flex items-center gap-2 w-full sm:w-auto justify-center font-bold uppercase tracking-widest text-[10px]">
          <Plus className="w-4 h-4" />
          Add Student
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, university, email or program..." 
            className="pl-10 w-full bg-card"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto justify-center font-bold uppercase text-[10px] tracking-widest">
          <Filter className="w-4 h-4" />
          Filter
        </Button>
      </div>

      <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="min-w-[200px]">
                  <div className="flex items-center gap-2 cursor-pointer hover:text-foreground font-black uppercase text-[10px] tracking-widest">
                    Name
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Status</TableHead>
                <TableHead className="min-w-[200px] font-black uppercase text-[10px] tracking-widest">Academic Path</TableHead>
                <TableHead className="font-black uppercase text-[10px] tracking-widest">Region</TableHead>
                <TableHead className="min-w-[180px] font-black uppercase text-[10px] tracking-widest">Contact</TableHead>
                <TableHead className="text-right font-black uppercase text-[10px] tracking-widest">Actions</TableHead>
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
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground italic font-medium">
                    No dossiers identified in the registry.
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student) => (
                  <TableRow key={student.id} className="group hover:bg-muted/30 transition-colors cursor-pointer border-b last:border-0">
                    <TableCell>
                      <Link href={`/dashboard/students/profile/?id=${student.id}`} className="block">
                        <div className="font-black text-foreground group-hover:text-primary transition-colors text-sm">{student.name}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] font-black text-muted-foreground uppercase tracking-tighter">ID: {student.id.slice(0, 8)}</span>
                          {(student.tags || []).map(tag => (
                            <Badge key={tag} variant="outline" className="text-[8px] px-1.5 py-0 h-4 border-muted text-muted-foreground font-bold">{tag}</Badge>
                          ))}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(student.status)}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-bold text-foreground flex items-center gap-1.5">
                        <Building2 className="w-3 h-3 text-primary" />
                        {student.university || "TBD"}
                      </div>
                      <div className="text-[11px] font-medium text-muted-foreground truncate max-w-[200px]">{student.program || student.course}</div>
                      <div className="text-[9px] font-black text-slate-400 uppercase mt-0.5">{student.intake}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
                        <Globe className="w-3 h-3 text-muted-foreground" />
                        {student.country}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
                          <Mail className="w-3 h-3" />
                          {student.email}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-medium">
                          <Phone className="w-3 h-3" />
                          {student.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem asChild className="text-[10px] font-black uppercase tracking-widest">
                            <Link href={`/dashboard/students/profile/?id=${student.id}`}>View Dossier</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditClick(student)} className="text-[10px] font-black uppercase tracking-widest">Update Metadata</DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive text-[10px] font-black uppercase tracking-widest"
                            onClick={() => deleteStudent(student.id)}
                          >
                            Purge Record
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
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
