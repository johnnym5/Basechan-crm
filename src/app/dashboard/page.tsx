"use client";

import { useEffect, useState } from "react";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  updateDoc,
  doc,
  Timestamp,
  addDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  Briefcase, 
  LayoutDashboard, 
  Settings,
  Search,
  CheckCircle2,
  TrendingUp,
  Wallet,
  Globe,
  Plus,
  MoreVertical,
  Download,
  FileText,
  PieChart
} from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const { profile } = useAuth();

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-slate-50">
      {/* Global Header */}
      <header className="flex items-center justify-between bg-white px-6 py-4 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-3">
          <div className="text-primary flex items-center justify-center p-2 rounded-lg bg-primary/10">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Basechan</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search..." 
              className="pl-10 h-10 bg-slate-100 border-none rounded-full focus-visible:ring-primary/20"
            />
          </div>
          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm ring-1 ring-slate-100">
            {profile?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto w-full">
        {/* Profile Block */}
        <section className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {profile?.name || "Staff User"}
            </h2>
            <p className="text-sm text-slate-500 capitalize">{profile?.role || "Counselor"} • Basechan International</p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Active</span>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-8 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setActiveTab("overview")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 transition-bsi border-b-2",
              activeTab === "overview" ? "border-primary text-primary font-bold" : "border-transparent text-slate-500 font-medium"
            )}
          >
            <p className="text-sm">Overview</p>
          </button>
          <button 
            onClick={() => setActiveTab("students")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 transition-bsi border-b-2",
              activeTab === "students" ? "border-primary text-primary font-bold" : "border-transparent text-slate-500 font-medium"
            )}
          >
            <p className="text-sm">Students CRM</p>
          </button>
          <button 
            onClick={() => setActiveTab("pof")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 transition-bsi border-b-2",
              activeTab === "pof" ? "border-primary text-primary font-bold" : "border-transparent text-slate-500 font-medium"
            )}
          >
            <p className="text-sm">Financial Tracking</p>
          </button>
          <button 
            onClick={() => setActiveTab("reports")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 transition-bsi border-b-2",
              activeTab === "reports" ? "border-primary text-primary font-bold" : "border-transparent text-slate-500 font-medium"
            )}
          >
            <p className="text-sm">Reports</p>
          </button>
        </div>

        {/* Dynamic Views */}
        <div className="pb-24 md:pb-6">
          {activeTab === "overview" && <OverviewView />}
          {activeTab === "students" && <StudentsView />}
          {activeTab === "pof" && <POFView />}
          {activeTab === "reports" && <div className="text-center py-20 text-slate-400 font-medium">Reporting engine coming soon...</div>}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden flex border-t border-slate-200 bg-white px-6 pb-8 pt-3 fixed bottom-0 left-0 right-0 z-50">
        <button onClick={() => setActiveTab("overview")} className={cn("flex flex-1 flex-col items-center gap-1", activeTab === "overview" ? "text-primary" : "text-slate-400")}>
          <LayoutDashboard className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Home</p>
        </button>
        <button onClick={() => setActiveTab("students")} className={cn("flex flex-1 flex-col items-center gap-1", activeTab === "students" ? "text-primary" : "text-slate-400")}>
          <Users className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">CRM</p>
        </button>
        <button onClick={() => setActiveTab("pof")} className={cn("flex flex-1 flex-col items-center gap-1", activeTab === "pof" ? "text-primary" : "text-slate-400")}>
          <Wallet className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">POF</p>
        </button>
        <button onClick={() => setActiveTab("reports")} className={cn("flex flex-1 flex-col items-center gap-1", activeTab === "reports" ? "text-primary" : "text-slate-400")}>
          <FileText className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Reports</p>
        </button>
      </nav>
    </div>
  );
}

function OverviewView() {
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    pendingTasks: 12, // Dummy count for tasks
    destinations: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      const studentSnap = await getDocs(collection(db, "students"));
      const students = studentSnap.docs.map(d => d.data());
      const uniqueCountries = new Set(students.map(s => s.country)).size;

      setMetrics(prev => ({
        ...prev,
        totalStudents: students.length,
        visaApproved: students.filter(s => s.status === 'Visa' || s.status === 'Travelled').length,
        destinations: uniqueCountries
      }));
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-5 h-5" />} color="bg-primary text-white" />
        <MetricCard title="Visa Approved" value={metrics.visaApproved} icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} color="bg-white text-slate-900" />
        <MetricCard title="Destinations" value={metrics.destinations} icon={<Globe className="w-5 h-5 text-secondary" />} color="bg-white text-slate-900" />
        <MetricCard title="Pending Tasks" value={metrics.pendingTasks} icon={<TrendingUp className="w-5 h-5 text-blue-600" />} color="bg-white text-slate-900" />
      </div>

      <Card className="border-slate-200 overflow-hidden shadow-sm">
        <CardContent className="p-0">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Pipeline Distribution</h3>
            <Badge variant="secondary" className="bg-primary/5 text-primary">Live Data</Badge>
          </div>
          <div className="p-8 h-48 flex items-center justify-center text-slate-400">
            <PieChart className="w-12 h-12 mb-2 opacity-20" />
            <span className="ml-2 text-sm">Visual distribution chart loading...</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StudentsView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", email: "", country: "", status: "Prospect" as StudentStatus });

  useEffect(() => {
    const q = query(collection(db, "students"), orderBy("lastContacted", "desc"));
    return onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]);
    });
  }, []);

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.email) return;
    await addDoc(collection(db, "students"), {
      ...newStudent,
      lastContacted: Timestamp.now(),
      counselorId: profile?.uid || "anonymous",
      counselorName: profile?.name || "Staff"
    });
    setIsDialogOpen(false);
    setNewStudent({ name: "", email: "", country: "", status: "Prospect" });
    toast({ title: "Profile Created" });
  };

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">Student CRM</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90 rounded-full px-5">
              <Plus className="w-4 h-4" /> New Student
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Prospect</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Full Name</Label><Input value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Email</Label><Input type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Country</Label><Input value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleAddStudent}>Create Record</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b bg-slate-50/50">
          <Input 
            placeholder="Search student records..." 
            className="bg-white border-slate-200 rounded-lg h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Student</TableHead>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Destination</TableHead>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Status</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50">
                  <TableCell>
                    <div className="font-bold text-slate-900">{s.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">{s.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Globe className="w-3 h-3 text-slate-300" />
                      <span className="text-sm font-medium text-slate-600">{s.country}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("text-[10px] font-bold uppercase tracking-wide", getStatusClass(s.status))}>
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="text-slate-400"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem>Update Status</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function POFView() {
  const [pofRecords, setPofRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    getDocs(collection(db, "students")).then(snap => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]));
    const q = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setPofRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900">Proof of Funds Tracker</h3>
        <Button variant="outline" className="gap-2 border-slate-200">
          <Download className="w-4 h-4" /> Export Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pofRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          return (
            <Card key={record.id} className="border-slate-200 shadow-sm hover:shadow-md transition-bsi rounded-2xl">
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <Badge variant={record.status === 'Verified' ? 'default' : 'secondary'} className="bg-emerald-50 text-emerald-700 border-emerald-100 uppercase text-[10px]">
                    {record.status}
                  </Badge>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{format(record.updatedAt.toDate(), 'MMM dd')}</span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 truncate">{student?.name || "Loading..."}</h4>
                  <p className="text-xs text-slate-500 font-medium">Goal: ₦{record.requiredAmount.toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>Funding Level</span>
                    <span>{percent}%</span>
                  </div>
                  <Progress value={percent} className="h-2 bg-slate-100" />
                </div>
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-sm font-bold text-primary">₦{record.currentBalance.toLocaleString()}</span>
                  <Button variant="secondary" size="sm" className="h-8 text-[10px] font-bold bg-secondary/10 hover:bg-secondary/20 text-primary uppercase">Manage</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: any) {
  return (
    <div className={cn("p-5 rounded-2xl shadow-sm flex flex-col justify-between h-32 transition-bsi border", color === 'bg-primary text-white' ? "border-transparent" : "border-slate-200 bg-white")}>
      <div className="flex justify-between items-start">
        <div className={cn("p-2 rounded-lg", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-100")}>{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className={cn("text-[10px] font-bold uppercase tracking-widest mt-1", color === 'bg-primary text-white' ? "text-white/70" : "text-slate-400")}>{title}</div>
      </div>
    </div>
  );
}

function getStatusClass(status: string) {
  switch (status) {
    case 'Travelled': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Visa': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Applied': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Prospect': return 'bg-amber-100 text-amber-700 border-amber-200';
    default: return 'bg-slate-100 text-slate-600';
  }
}
