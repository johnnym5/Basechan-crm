
"use client";

import { useState, useEffect } from "react";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp,
  addDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, StudentStatus } from "@/lib/types";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Plus, 
  MoreVertical, 
  Globe, 
  Calendar, 
  Mail,
  Filter
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile } = useAuth();

  // Student Form State
  const [newStudent, setNewStudent] = useState({
    name: "",
    email: "",
    country: "",
    status: "Prospect" as StudentStatus
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "students"), orderBy("lastContacted", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const studentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Student[];
      setStudents(studentsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: StudentStatus) => {
    try {
      await updateDoc(doc(db, "students", id), {
        status: newStatus,
        lastContacted: Timestamp.now()
      });
      toast({ title: "Status updated successfully" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Update failed", description: error.message });
    }
  };

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.email) return;
    try {
      await addDoc(collection(db, "students"), {
        ...newStudent,
        lastContacted: Timestamp.now(),
        counselorId: profile?.uid || "anonymous",
        counselorName: profile?.name || "Staff"
      });
      setIsDialogOpen(false);
      setNewStudent({ name: "", email: "", country: "", status: "Prospect" });
      toast({ title: "Student added successfully" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Failed to add student", description: error.message });
    }
  };

  const exportToCSV = () => {
    const headers = ["ID", "Name", "Email", "Status", "Country", "Last Contacted", "Counselor"];
    const rows = students.map(s => [
      s.id,
      s.name,
      s.email,
      s.status,
      s.country,
      s.lastContacted ? format(s.lastContacted.toDate(), 'yyyy-MM-dd') : 'N/A',
      s.counselorName || "Unassigned"
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `BSIhub_Students_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredStudents = students.filter(s => {
    const search = searchTerm.toLowerCase();
    const nameStr = (s.name || "").toString().toLowerCase();
    const emailStr = (s.email || "").toString().toLowerCase();
    const countryStr = (s.country || "").toString().toLowerCase();
    return nameStr.includes(search) || emailStr.includes(search) || countryStr.includes(search);
  });

  const getStatusColor = (status: StudentStatus) => {
    switch (status) {
      case 'Prospect': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Applied': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'Visa': return 'bg-amber-50 text-amber-600 border-amber-200';
      case 'Travelled': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      default: return 'bg-slate-100';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-slate-500 text-sm font-medium">Manage and track student application progress.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={exportToCSV} className="gap-2 border-slate-200">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Student Prospect</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    value={newStudent.name} 
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})} 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email"
                    value={newStudent.email} 
                    onChange={e => setNewStudent({...newStudent, email: e.target.value})} 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="country">Target Country</Label>
                  <Input 
                    id="country" 
                    value={newStudent.country} 
                    onChange={e => setNewStudent({...newStudent, country: e.target.value})} 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Initial Status</Label>
                  <Select value={newStudent.status} onValueChange={(v: any) => setNewStudent({...newStudent, status: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Prospect">Prospect</SelectItem>
                      <SelectItem value="Applied">Applied</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddStudent}>Create Profile</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b bg-slate-50/50 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search by name, email or country..." 
              className="pl-10 border-slate-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <p className="text-xs text-slate-400 font-medium">Showing {filteredStudents.length} of {students.length} students</p>
        </div>
        
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="font-semibold text-slate-700">Student Info</TableHead>
              <TableHead className="font-semibold text-slate-700">Status</TableHead>
              <TableHead className="font-semibold text-slate-700">Country</TableHead>
              <TableHead className="font-semibold text-slate-700">Last Contacted</TableHead>
              <TableHead className="font-semibold text-slate-700">Counselor</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-400">Loading records...</TableCell>
              </TableRow>
            ) : filteredStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-400">No students found.</TableCell>
              </TableRow>
            ) : filteredStudents.map((student) => (
              <TableRow key={student.id} className="hover:bg-slate-50/80 transition-bsi">
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800">{student.name}</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {student.email}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge className={cn("px-2 py-0.5 border font-medium", getStatusColor(student.status))}>
                    {student.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm font-medium flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    {student.country}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {student.lastContacted ? format(student.lastContacted.toDate(), 'MMM d, yyyy') : 'N/A'}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded text-slate-600">
                    {student.counselorName || "Staff"}
                  </span>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-primary">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Prospect')}>Set as Prospect</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Applied')}>Set as Applied</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Visa')}>Set as Visa</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(student.id, 'Travelled')}>Set as Travelled</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
