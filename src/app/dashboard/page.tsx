
"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  collection, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot,
  updateDoc,
  doc,
  Timestamp,
  addDoc,
  limit
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  LayoutDashboard, 
  Search,
  CheckCircle2,
  TrendingUp,
  Wallet,
  Globe,
  Plus,
  MoreVertical,
  FileText,
  PieChart,
  MapPin,
  PlusCircle,
  Settings,
  LogOut,
  BarChart3,
  Bell,
  AlertTriangle,
  Zap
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
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const { profile } = useAuth();

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 font-display">
      {/* Global Header */}
      <header className="flex items-center justify-between bg-white dark:bg-slate-custom px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="text-primary flex items-center justify-center p-2 rounded-lg bg-primary/10">
            {activeTab === 'overview' && <LayoutDashboard className="w-6 h-6" />}
            {activeTab === 'students' && <Users className="w-6 h-6" />}
            {activeTab === 'pof' && <Wallet className="w-6 h-6" />}
            {activeTab === 'reports' && <BarChart3 className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {activeTab === 'reports' ? 'Analytics' : 'Basechan'}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Basechan International</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary">
            <Bell className="w-5 h-5" />
          </Button>
          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm ring-1 ring-slate-100 dark:ring-slate-800">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-400 hover:text-red-500">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide">
        {activeTab === "overview" && <OverviewView />}
        {activeTab === "students" && <StudentsView />}
        {activeTab === "pof" && <POFView />}
        {activeTab === "reports" && <AnalyticsView />}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="flex border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-custom/95 backdrop-blur-md px-6 pb-8 pt-3 fixed bottom-0 left-0 right-0 z-50">
        <button onClick={() => setActiveTab("overview")} className={cn("flex flex-1 flex-col items-center gap-1 transition-bsi", activeTab === "overview" ? "text-primary scale-110" : "text-slate-400")}>
          <LayoutDashboard className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Home</p>
        </button>
        <button onClick={() => setActiveTab("students")} className={cn("flex flex-1 flex-col items-center gap-1 transition-bsi", activeTab === "students" ? "text-primary scale-110" : "text-slate-400")}>
          <Users className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Students</p>
        </button>
        <button onClick={() => setActiveTab("pof")} className={cn("flex flex-1 flex-col items-center gap-1 transition-bsi", activeTab === "pof" ? "text-primary scale-110" : "text-slate-400")}>
          <Wallet className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">POF</p>
        </button>
        <button onClick={() => setActiveTab("reports")} className={cn("flex flex-1 flex-col items-center gap-1 transition-bsi", activeTab === "reports" ? "text-primary scale-110" : "text-slate-400")}>
          <BarChart3 className="w-6 h-6" />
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
    pendingTasks: 12,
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
    <div className="p-6 space-y-6 pb-24">
      <section className="flex items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">Welcome Back</h2>
          <p className="text-sm text-slate-500 capitalize">Basechan Staff Portal • Operational</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Active</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-5 h-5" />} color="bg-primary text-white" />
        <MetricCard title="Visa Approved" value={metrics.visaApproved} icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} color="bg-white text-slate-900" />
      </div>

      <Card className="border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm bg-white dark:bg-slate-900">
        <CardContent className="p-0">
          <div className="p-5 border-b flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white">Pipeline Distribution</h3>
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
    <div className="p-6 space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Student CRM</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90 rounded-full px-5">
              <Plus className="w-4 h-4" /> New Student
            </Button>
          </DialogTrigger>
          <DialogContent className="dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader><DialogTitle>Add Prospect</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Full Name</Label><Input className="dark:bg-slate-800" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Email</Label><Input className="dark:bg-slate-800" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Country</Label><Input className="dark:bg-slate-800" value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleAddStudent}>Create Record</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-4 border-b bg-slate-50/50 dark:bg-slate-800/50">
          <Input 
            placeholder="Search student records..." 
            className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800">
              <TableRow>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Student</TableHead>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Destination</TableHead>
                <TableHead className="text-xs font-bold uppercase text-slate-500">Status</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell>
                    <div className="font-bold text-slate-900 dark:text-white">{s.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">{s.email}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Globe className="w-3 h-3 text-slate-300" />
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{s.country}</span>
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
                      <DropdownMenuContent align="end" className="dark:bg-slate-900 dark:border-slate-800">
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
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"All" | POFStatus>("All");

  useEffect(() => {
    getDocs(collection(db, "students")).then(snap => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]));
    const q = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setPofRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      const matchesSearch = student?.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           student?.country.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filter === "All" || record.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [pofRecords, students, searchTerm, filter]);

  const stats = useMemo(() => ({
    pending: pofRecords.filter(r => r.status === 'Pending').length,
    verified: pofRecords.filter(r => r.status === 'Verified').length
  }), [pofRecords]);

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 pb-24">
      {/* Search & Tabs */}
      <div className="bg-white dark:bg-slate-custom px-6 pt-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1 max-w-md">
            <div className="flex w-full items-stretch rounded-xl bg-slate-100 dark:bg-slate-800 h-11 border border-transparent focus-within:border-primary/30 transition-all">
              <div className="text-slate-400 flex items-center justify-center pl-4">
                <Search className="w-5 h-5" />
              </div>
              <input 
                className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-slate-400 dark:text-slate-100 px-3" 
                placeholder="Search students or countries..." 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Button className="ml-4 bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl">
            <PlusCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Add New</span>
          </Button>
        </div>
        
        <div className="flex gap-8 mt-2 overflow-x-auto scrollbar-hide">
          <button 
            onClick={() => setFilter("All")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 border-b-2 transition-bsi",
              filter === "All" ? "border-primary text-primary" : "border-transparent text-slate-500"
            )}
          >
            <span className="text-xs font-bold whitespace-nowrap">All Students</span>
          </button>
          <button 
            onClick={() => setFilter("Pending")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 border-b-2 transition-bsi",
              filter === "Pending" ? "border-primary text-primary" : "border-transparent text-slate-500"
            )}
          >
            <span className="text-xs font-bold whitespace-nowrap">Pending ({stats.pending})</span>
          </button>
          <button 
            onClick={() => setFilter("Verified")}
            className={cn(
              "flex flex-col items-center pb-3 pt-2 shrink-0 border-b-2 transition-bsi",
              filter === "Verified" ? "border-primary text-primary" : "border-transparent text-slate-500"
            )}
          >
            <span className="text-xs font-bold whitespace-nowrap">Verified ({stats.verified})</span>
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <h2 className="text-slate-900 dark:text-slate-100 text-base font-bold px-1 uppercase tracking-tight">Funding Overview</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecords.length === 0 ? (
            <div className="col-span-full py-20 text-center text-slate-400">
              <Wallet className="w-12 h-12 mx-auto mb-4 opacity-10" />
              <p className="font-medium">No funding records found</p>
            </div>
          ) : filteredRecords.map((record) => {
            const student = students.find(s => s.id === record.studentId);
            const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
            
            return (
              <Card key={record.id} className="bg-white dark:bg-slate-custom p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-bsi hover:shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-700">
                      <img 
                        alt="Student Profile" 
                        className="w-full h-full object-cover" 
                        src={`https://picsum.photos/seed/${record.id}/200`} 
                      />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm">{student?.name || "Loading..."}</h3>
                      <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs">
                        <MapPin className="w-3 h-3" />
                        <span>{student?.country || "International"}</span>
                      </div>
                    </div>
                  </div>
                  <Badge className={cn(
                    "text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider",
                    record.status === 'Verified' 
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                      : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  )}>
                    {record.status}
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight">
                    <span className="text-slate-400">Progress</span>
                    <span className="text-slate-900 dark:text-white">
                      ₦{record.currentBalance.toLocaleString()} / ₦{record.requiredAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" 
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">{format(record.updatedAt.toDate(), 'MMM dd, yyyy')}</span>
                    <span className="text-primary text-[11px] font-bold bg-primary/10 px-2 py-0.5 rounded-md">{percent}% Funded</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AnalyticsView() {
  const [data, setData] = useState({
    totalStudents: 0,
    readiness: 0,
    completed: 0,
    pending: 0,
    countries: [] as { name: string, count: number, percent: number }[]
  });

  useEffect(() => {
    const q = query(collection(db, "students"));
    return onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student);
      const total = students.length;
      
      const countriesMap = new Map<string, number>();
      students.forEach(s => {
        countriesMap.set(s.country, (countriesMap.get(s.country) || 0) + 1);
      });

      const sortedCountries = Array.from(countriesMap.entries())
        .map(([name, count]) => ({
          name,
          count,
          percent: total > 0 ? Math.round((count / total) * 100) : 0
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const readyCount = students.filter(s => s.status === 'Applied' || s.status === 'Visa' || s.status === 'Travelled').length;
      const readinessPercent = total > 0 ? Math.round((readyCount / total) * 100) : 0;

      setData({
        totalStudents: total,
        readiness: readinessPercent,
        completed: readyCount,
        pending: total - readyCount,
        countries: sortedCountries
      });
    });
  }, []);

  return (
    <div className="p-4 space-y-6 pb-24 animate-in fade-in duration-700">
      {/* Quick Stats */}
      <div className="bg-white dark:bg-slate-custom border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest">Total Enrollment</p>
          <div className="p-2 bg-primary/10 rounded-lg">
            <Users className="text-primary w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-3">
          <p className="text-slate-900 dark:text-slate-100 text-4xl font-extrabold leading-tight">{data.totalStudents.toLocaleString()}</p>
          <div className="flex items-center text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full text-[10px] font-bold">
            <TrendingUp className="w-3 h-3 mr-1" />
            Live
          </div>
        </div>
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-2">Active records in Basechan database</p>
      </div>

      {/* Submission Readiness Gauge */}
      <div className="bg-white dark:bg-slate-custom border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold mb-6 uppercase tracking-tight">Submission Readiness</h3>
        <div className="flex flex-col items-center justify-center relative py-4">
          <div className="relative w-40 h-40">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <circle
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="3"
                stroke="currentColor"
                fill="transparent"
                r="16"
                cx="18"
                cy="18"
              />
              <circle
                className="text-primary transition-all duration-1000 ease-out"
                strokeWidth="3"
                strokeDasharray={`${data.readiness}, 100`}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
                r="16"
                cx="18"
                cy="18"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{data.readiness}%</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Optimal</span>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 w-full">
            <div className="text-center">
              <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Processed</p>
              <p className="text-base font-bold text-slate-900 dark:text-slate-100">{data.completed}</p>
            </div>
            <div className="text-center border-l border-slate-100 dark:border-slate-800">
              <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Prospects</p>
              <p className="text-base font-bold text-slate-900 dark:text-slate-100">{data.pending}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Countries */}
      <div className="bg-white dark:bg-slate-custom border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-tight">Top Countries</h3>
          <Badge variant="secondary" className="text-[10px] font-bold bg-primary/10 text-primary">LIVE</Badge>
        </div>
        <div className="space-y-5">
          {data.countries.length === 0 ? (
            <p className="text-center py-4 text-slate-400 text-xs">No country data available</p>
          ) : data.countries.map((c) => (
            <div key={c.name} className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-slate-700 dark:text-slate-300">{c.name}</span>
                <span className="text-slate-500">{c.count} ({c.percent}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-primary h-full rounded-full transition-all duration-1000 ease-out" 
                  style={{ width: `${c.percent}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Mini List */}
      <div className="space-y-3">
        <h3 className="text-slate-900 dark:text-slate-100 text-xs font-bold px-1 uppercase tracking-widest">Recent Insights</h3>
        <div className="bg-white dark:bg-slate-custom border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800">
            <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-xl">
              <Zap className="text-blue-600 dark:text-blue-400 w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">System Monitoring</p>
              <p className="text-[10px] text-slate-500 font-medium">Tracking {data.totalStudents} student application paths.</p>
            </div>
          </div>
          <div className="p-4 flex items-center gap-4">
            <div className="bg-amber-50 dark:bg-amber-900/30 p-2 rounded-xl">
              <AlertTriangle className="text-amber-600 dark:text-amber-400 w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Pending Actions</p>
              <p className="text-[10px] text-slate-500 font-medium">{data.pending} students currently in Prospect status.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: any) {
  return (
    <div className={cn("p-5 rounded-2xl shadow-sm flex flex-col justify-between h-32 transition-bsi border", color === 'bg-primary text-white' ? "border-transparent" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900")}>
      <div className="flex justify-between items-start">
        <div className={cn("p-2 rounded-lg", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-100 dark:bg-slate-800")}>{icon}</div>
        <Badge variant="outline" className="text-[10px] border-slate-200 dark:border-slate-800 opacity-60">Live</Badge>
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
    case 'Travelled': return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
    case 'Visa': return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800';
    case 'Applied': return 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800';
    case 'Prospect': return 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
    default: return 'bg-slate-100 text-slate-600';
  }
}
