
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
  Zap,
  Mail,
  Calendar,
  Filter,
  Download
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
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background-light dark:bg-background-dark font-display max-w-md mx-auto border-x border-slate-200 dark:border-slate-800 shadow-2xl">
      {/* Global Header */}
      <header className="flex items-center justify-between bg-white dark:bg-slate-custom px-4 py-3 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="text-primary flex items-center justify-center p-2 rounded-lg bg-primary/10">
            {activeTab === 'overview' && <LayoutDashboard className="w-6 h-6" />}
            {activeTab === 'students' && <Users className="w-6 h-6" />}
            {activeTab === 'pof' && <Wallet className="w-6 h-6" />}
            {activeTab === 'reports' && <BarChart3 className="w-6 h-6" />}
            {activeTab === 'settings' && <Settings className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {activeTab === 'overview' ? 'Basechan' : activeTab.toUpperCase()}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">International Agency</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary">
            <Bell className="w-5 h-5" />
          </Button>
          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm">
            {profile?.name?.charAt(0) || 'U'}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24">
        {activeTab === "overview" && <OverviewView />}
        {activeTab === "students" && <StudentsView />}
        {activeTab === "pof" && <POFView />}
        {activeTab === "reports" && <AnalyticsView />}
        {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="flex border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-custom/95 backdrop-blur-md px-4 pb-8 pt-3 fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto">
        <button onClick={() => setActiveTab("overview")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "overview" ? "text-primary scale-105" : "text-slate-400")}>
          <LayoutDashboard className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Home</p>
        </button>
        <button onClick={() => setActiveTab("students")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "students" ? "text-primary scale-105" : "text-slate-400")}>
          <Users className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">CRM</p>
        </button>
        <button onClick={() => setActiveTab("pof")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "pof" ? "text-primary scale-105" : "text-slate-400")}>
          <Wallet className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">POF</p>
        </button>
        <button onClick={() => setActiveTab("reports")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "reports" ? "text-primary scale-105" : "text-slate-400")}>
          <BarChart3 className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Reports</p>
        </button>
        <button onClick={() => setActiveTab("settings")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "settings" ? "text-primary scale-105" : "text-slate-400")}>
          <Settings className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Settings</p>
        </button>
      </nav>
    </div>
  );
}

function OverviewView() {
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    pendingTasks: 42,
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
    <div className="p-4 space-y-6">
      <section className="flex items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight uppercase">Operational Hub</h2>
          <p className="text-xs text-slate-500 font-bold tracking-widest">SYSTEM ONLINE</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secure Connection</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-5 h-5" />} color="bg-primary text-white" />
        <MetricCard title="Visa Ready" value={metrics.visaApproved} icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />} color="bg-white text-slate-900" />
      </div>

      <div className="space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Live Feed</h3>
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
          <CardContent className="p-0">
             <div className="p-4 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg text-primary">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Database Synced</p>
                <p className="text-[10px] text-slate-500 font-medium">Monitoring {metrics.totalStudents} application paths.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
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
    toast({ title: "Record Created" });
  };

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white uppercase">Student CRM</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-primary hover:bg-primary/90 rounded-xl">
              <Plus className="w-4 h-4" /> New
            </Button>
          </DialogTrigger>
          <DialogContent className="dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader><DialogTitle>Create Profile</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>Full Name</Label><Input className="dark:bg-slate-800" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Email</Label><Input className="dark:bg-slate-800" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
              <div className="grid gap-2"><Label>Target Country</Label><Input className="dark:bg-slate-800" value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleAddStudent} className="w-full">Save Record</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-3 border-b bg-slate-50/50 dark:bg-slate-800/50">
          <Input 
            placeholder="Search database..." 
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
                <TableHead className="text-xs font-bold uppercase text-slate-500">Status</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <TableCell>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{s.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-medium">{s.country}</div>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("text-[10px] font-bold uppercase tracking-wide", getStatusClass(s.status))}>
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="text-slate-400"><MoreVertical className="w-4 h-4" /></Button>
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

  return (
    <div className="p-4 space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-sm">
        <div className="flex w-full items-stretch rounded-xl bg-slate-100 dark:bg-slate-800 h-11 border border-transparent focus-within:border-primary/30 transition-all">
          <div className="text-slate-400 flex items-center justify-center pl-4">
            <Search className="w-5 h-5" />
          </div>
          <input 
            className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-slate-400 dark:text-slate-100 px-3" 
            placeholder="Search records..." 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-4 overflow-x-auto scrollbar-hide">
          <button onClick={() => setFilter("All")} className={cn("pb-2 px-1 text-xs font-bold uppercase transition-all", filter === "All" ? "border-b-2 border-primary text-primary" : "text-slate-400")}>All</button>
          <button onClick={() => setFilter("Pending")} className={cn("pb-2 px-1 text-xs font-bold uppercase transition-all", filter === "Pending" ? "border-b-2 border-primary text-primary" : "text-slate-400")}>Pending</button>
          <button onClick={() => setFilter("Verified")} className={cn("pb-2 px-1 text-xs font-bold uppercase transition-all", filter === "Verified" ? "border-b-2 border-primary text-primary" : "text-slate-400")}>Verified</button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-custom p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-md">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200">
                    <img 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                      src={`https://picsum.photos/seed/${record.id}/200`} 
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1 text-slate-500 text-[10px] font-bold uppercase">
                      <MapPin className="w-3 h-3" />
                      <span>{student?.country || "INTL"}</span>
                    </div>
                  </div>
                </div>
                <Badge className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                  {record.status}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-tight text-slate-400">
                  <span>Target Funding</span>
                  <span className="text-slate-900 dark:text-white">₦{record.currentBalance.toLocaleString()} / ₦{record.requiredAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${percent}%` }}></div>
                </div>
                <div className="flex justify-end pt-1">
                  <span className="text-primary text-[10px] font-bold bg-primary/10 px-2 py-0.5 rounded-md">{percent}% COMPLETE</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function AnalyticsView() {
  const [data, setData] = useState({ total: 0, readiness: 0, completed: 0, pending: 0 });

  useEffect(() => {
    const q = query(collection(db, "students"));
    return onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student);
      const readyCount = students.filter(s => s.status !== 'Prospect').length;
      setData({
        total: students.length,
        readiness: students.length > 0 ? Math.round((readyCount / students.length) * 100) : 0,
        completed: readyCount,
        pending: students.length - readyCount
      });
    });
  }, []);

  return (
    <div className="p-4 space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Global Enrollment</p>
          <span className="material-symbols-outlined text-primary">group</span>
        </div>
        <div className="flex items-baseline gap-3">
          <p className="text-slate-900 dark:text-slate-100 text-4xl font-extrabold">{data.total}</p>
          <div className="flex items-center text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">
            Live
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-6 shadow-sm text-center">
        <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-tight mb-6">Submission Readiness</h3>
        <div className="relative size-40 mx-auto">
          <svg className="size-full transform -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-100 dark:text-slate-800" />
            <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${data.readiness}, 100`} strokeLinecap="round" className="text-primary transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">{data.readiness}%</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Target</span>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-6">
          <div><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Processed</p><p className="text-base font-bold text-slate-900 dark:text-white">{data.completed}</p></div>
          <div className="border-l border-slate-100 dark:border-slate-800"><p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Prospects</p><p className="text-base font-bold text-slate-900 dark:text-white">{data.pending}</p></div>
        </div>
      </div>
    </div>
  );
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) {
  const { profile } = useAuth();

  return (
    <div className="p-4 space-y-6">
      <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 text-center border-b border-slate-100 dark:border-slate-800">
          <div className="h-20 w-20 rounded-full bg-secondary mx-auto flex items-center justify-center text-primary text-3xl font-bold border-4 border-white shadow-lg mb-4">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">{profile?.name}</h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{profile?.role}</p>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
            <Mail className="w-5 h-5 text-slate-400" />
            <div className="text-sm">
              <p className="text-[10px] font-bold uppercase text-slate-400 leading-none">Email Address</p>
              <p className="font-medium">{profile?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-600 dark:text-slate-300">
            <Users className="w-5 h-5 text-slate-400" />
            <div className="text-sm">
              <p className="text-[10px] font-bold uppercase text-slate-400 leading-none">Username</p>
              <p className="font-medium">{profile?.username}</p>
            </div>
          </div>
        </div>
      </section>

      <Button 
        variant="destructive" 
        onClick={handleLogout} 
        className="w-full h-12 gap-3 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-red-500/20"
      >
        <LogOut className="w-5 h-5" /> Sign Out
      </Button>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: any) {
  return (
    <div className={cn("p-5 rounded-xl shadow-sm flex flex-col justify-between h-32 transition-all border", color === 'bg-primary text-white' ? "border-transparent" : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900")}>
      <div className="flex justify-between items-start">
        <div className={cn("p-2 rounded-lg", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-100 dark:bg-slate-800")}>{icon}</div>
        <Badge variant="outline" className="text-[9px] border-slate-200 dark:border-slate-800 uppercase tracking-tighter">Live Data</Badge>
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
    case 'Travelled': return 'bg-emerald-100 text-emerald-700';
    case 'Visa': return 'bg-emerald-100 text-emerald-700';
    case 'Applied': return 'bg-blue-100 text-blue-700';
    case 'Prospect': return 'bg-amber-100 text-amber-700';
    default: return 'bg-slate-100 text-slate-600';
  }
}
