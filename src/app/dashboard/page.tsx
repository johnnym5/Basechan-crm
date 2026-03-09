
"use client";

import { useEffect, useState, useMemo } from "react";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc, 
  Timestamp, 
  addDoc, 
  where, 
  deleteDoc,
  getDocs
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus, StaffProfile } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  LayoutDashboard, 
  Search,
  CheckCircle2,
  Wallet,
  Plus,
  MoreVertical,
  Settings,
  LogOut,
  BarChart3,
  Bell,
  Zap,
  Mail,
  MapPin,
  ShieldCheck,
  UserCog,
  Trash2,
  Globe,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn } from "@/lib/utils";
import { signOut } from "firebase/auth";

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin } = useAuth();
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddPOFOpen, setIsAddPOFOpen] = useState(false);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background-light dark:bg-background-dark font-display">
      <header className="flex items-center justify-between bg-white dark:bg-slate-custom px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="text-primary flex items-center justify-center p-2 rounded-lg bg-primary/10">
            {activeTab === 'overview' && <LayoutDashboard className="w-6 h-6" />}
            {activeTab === 'students' && <Users className="w-6 h-6" />}
            {activeTab === 'pof' && <Wallet className="w-6 h-6" />}
            {activeTab === 'reports' && <BarChart3 className="w-6 h-6" />}
            {activeTab === 'admin' && <ShieldCheck className="w-6 h-6" />}
            {activeTab === 'settings' && <Settings className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {activeTab === 'overview' ? 'Basechan Dashboard' : activeTab === 'pof' ? 'POF Manager' : activeTab === 'reports' ? 'Analytics' : activeTab.toUpperCase()}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">International Agency ERP</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 mr-4">
            {activeTab === 'students' && (
              <Button onClick={() => setIsAddStudentOpen(true)} size="sm" className="gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg px-4">
                <Plus className="w-4 h-4" /> New Student
              </Button>
            )}
            {activeTab === 'pof' && (
              <Button onClick={() => setIsAddPOFOpen(true)} size="sm" className="gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg px-4">
                <Plus className="w-4 h-4" /> Add Record
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <button className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
              <Bell className="w-5 h-5" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm hover:scale-105 transition-transform">
                  {profile?.name?.charAt(0) || 'U'}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {profile?.name}
                  <p className="text-[10px] text-slate-500 uppercase font-bold">{profile?.role}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setActiveTab('settings')}>
                  <Settings className="w-4 h-4 mr-2" /> Settings
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => setActiveTab('admin')}>
                    <ShieldCheck className="w-4 h-4 mr-2" /> Admin Center
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-500" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24 md:pb-8 p-6">
        <div className="max-w-7xl mx-auto w-full">
          {activeTab === "overview" && <OverviewView />}
          {activeTab === "students" && <StudentsView isAddOpen={isAddStudentOpen} setIsAddOpen={setIsAddStudentOpen} />}
          {activeTab === "pof" && <POFView isAddOpen={isAddPOFOpen} setIsAddOpen={setIsAddPOFOpen} />}
          {activeTab === "reports" && <AnalyticsView />}
          {activeTab === "admin" && isAdmin && <AdminCenterView />}
          {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
        </div>
      </main>

      <nav className="flex md:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-custom/95 backdrop-blur-md px-6 pb-8 pt-3 fixed bottom-0 left-0 right-0 z-50">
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
          <p className="text-[10px] font-bold uppercase tracking-tighter">Profile</p>
        </button>
      </nav>
    </div>
  );
}

function OverviewView() {
  const { isAdmin, profile } = useAuth();
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    destinations: 0,
    totalPof: 0
  });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
        
    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(d => d.data());
      const uniqueCountries = new Set(students.map(s => s.country)).size;
      setMetrics(prev => ({
        ...prev,
        totalStudents: students.length,
        visaApproved: students.filter(s => s.status === 'Visa' || s.status === 'Travelled').length,
        destinations: uniqueCountries
      }));
    });

    const pofQ = collection(db, "pof_records");
    const unsubscribePof = onSnapshot(pofQ, (snap) => {
      setMetrics(prev => ({ ...prev, totalPof: snap.docs.length }));
    });

    return () => { unsubscribeStudents(); unsubscribePof(); };
  }, [isAdmin, profile]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="flex flex-col md:flex-row md:items-center gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
          <Users className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight uppercase tracking-tight">Welcome back, {profile?.name || 'Staff'}</h2>
          <p className="text-sm text-slate-500 font-bold tracking-widest uppercase mt-1">Basechan International Dashboard</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">System Live • Real-time Monitoring</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-6 h-6" />} color="bg-primary text-white" />
        <MetricCard title="Visa Ready" value={metrics.visaApproved} icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />} color="bg-white text-slate-900" />
        <MetricCard title="Countries" value={metrics.destinations} icon={<Globe className="w-6 h-6 text-blue-600" />} color="bg-white text-slate-900" />
        <MetricCard title="POF Managed" value={metrics.totalPof} icon={<Wallet className="w-6 h-6 text-amber-600" />} color="bg-white text-slate-900" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Live Application Feed</h3>
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
            <CardContent className="p-0">
               <div className="p-6 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800">
                <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl text-primary">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">Database Optimized</p>
                  <p className="text-xs text-slate-500 font-medium tracking-tight">System is currently processing {metrics.totalStudents} active application paths with 0 latency.</p>
                </div>
              </div>
              <div className="p-6 flex items-center gap-4">
                <div className="bg-emerald-50 dark:bg-emerald-900/30 p-3 rounded-xl text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">Global Sync Active</p>
                  <p className="text-xs text-slate-500 font-medium tracking-tight">Your terminal is synchronized with the Basechan International core servers.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4">
           <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Quick Actions</h3>
           <div className="grid grid-cols-1 gap-3">
             <Button variant="outline" className="h-14 justify-start gap-4 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 rounded-xl px-4">
               <Mail className="w-5 h-5 text-primary" />
               <div className="text-left">
                 <p className="text-xs font-bold uppercase leading-none">Compose</p>
                 <p className="text-[10px] text-slate-400">Broadcast to students</p>
               </div>
             </Button>
             <Button variant="outline" className="h-14 justify-start gap-4 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 rounded-xl px-4">
               <TrendingUp className="w-5 h-5 text-emerald-600" />
               <div className="text-left">
                 <p className="text-xs font-bold uppercase leading-none">Reports</p>
                 <p className="text-[10px] text-slate-400">Export performance</p>
               </div>
             </Button>
           </div>
        </div>
      </div>
    </div>
  );
}

function StudentsView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile, isAdmin } = useAuth();
  const [newStudent, setNewStudent] = useState({ name: "", email: "", country: "", status: "Prospect" as StudentStatus });

  useEffect(() => {
    const q = isAdmin 
      ? query(collection(db, "students"), orderBy("lastContacted", "desc"))
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    return onSnapshot(q, (snapshot) => {
      let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[];
      if (!isAdmin) {
        data.sort((a, b) => b.lastContacted.toMillis() - a.lastContacted.toMillis());
      }
      setStudents(data);
    });
  }, [isAdmin, profile]);

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.email) return;
    await addDoc(collection(db, "students"), {
      ...newStudent,
      lastContacted: Timestamp.now(),
      counselorId: profile?.uid || "anonymous",
      counselorName: profile?.name || "Staff"
    });
    setIsAddOpen(false);
    setNewStudent({ name: "", email: "", country: "", status: "Prospect" });
    toast({ title: "Record Created" });
  };

  const handleUpdateStatus = async (id: string, newStatus: StudentStatus) => {
    await updateDoc(doc(db, "students", id), {
      status: newStatus,
      lastContacted: Timestamp.now()
    });
    toast({ title: "Status Updated" });
  };

  const handleDeleteStudent = async (id: string) => {
    if (!isAdmin) return;
    await deleteDoc(doc(db, "students", id));
    toast({ title: "Record Deleted" });
  };

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-96 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search by student name or country..." 
            className="pl-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl h-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="w-full md:w-auto gap-2 bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6 md:hidden">
          <Plus className="w-5 h-5" /> New Student
        </Button>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-custom dark:border-slate-800 sm:max-w-[500px] rounded-2xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">Create Student Profile</DialogTitle></DialogHeader>
          <div className="grid gap-6 py-6">
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Full Name</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Email Address</Label><Input className="dark:bg-slate-800 rounded-xl h-11" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Target Country</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddStudent} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 rounded-xl">Save Record</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Student Information</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 hidden sm:table-cell">Contact</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Operations</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <TableCell className="px-6 py-5">
                  <div className="font-bold text-slate-900 dark:text-white text-base">{s.name}</div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <Badge className={cn("text-[9px] font-bold uppercase tracking-tight py-0.5 px-2 rounded-full", getStatusClass(s.status))}>
                      {s.status}
                    </Badge>
                    <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                      <Globe className="w-3 h-3" /> {s.country}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5 hidden sm:table-cell">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {s.email}
                  </div>
                </TableCell>
                <TableCell className="text-right px-6 py-5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary hover:bg-primary/5 rounded-full"><MoreVertical className="w-5 h-5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Prospect')}>Set Prospect</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Applied')}>Set Applied</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Visa')}>Set Visa</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Travelled')}>Set Travelled</DropdownMenuItem>
                      {isAdmin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-500" onClick={() => handleDeleteStudent(s.id)}>
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="h-48 text-center text-slate-400">
                   <div className="flex flex-col items-center gap-3">
                     <Search className="w-10 h-10 opacity-20" />
                     <p className="text-sm font-medium">No student records match your search criteria.</p>
                   </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function POFView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [pofRecords, setPofRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdmin, profile } = useAuth();
  const { toast } = useToast();
  const [newPOF, setNewPOF] = useState({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" as POFStatus });

  useEffect(() => {
    const studentsQ = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    const unsubscribeStudents = onSnapshot(studentsQ, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]);
    });

    const pofQ = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    const unsubscribePOF = onSnapshot(pofQ, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPofRecords(records);
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); };
  }, [isAdmin, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || newPOF.requiredAmount <= 0) return;
    await addDoc(collection(db, "pof_records"), { ...newPOF, updatedAt: Timestamp.now() });
    setIsAddOpen(false);
    setNewPOF({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" });
    toast({ title: "Record Tracked" });
  };

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesOwnership = isAdmin || student.counselorId === profile?.uid;
      return matchesSearch && matchesOwnership;
    });
  }, [pofRecords, students, searchTerm, isAdmin, profile]);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-96">
          <Search className="w-5 h-5 text-slate-400 ml-2" />
          <input 
            className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-slate-400 dark:text-slate-100" 
            placeholder="Filter by student name..." 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="w-full md:w-auto gap-2 bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6 md:hidden">
          <Plus className="w-5 h-5" /> Initialize POF
        </Button>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-custom dark:border-slate-800 rounded-2xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">Setup POF Tracker</DialogTitle></DialogHeader>
          <div className="grid gap-6 py-6">
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Student</Label>
              <Select value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                <SelectTrigger className="dark:bg-slate-800 rounded-xl h-11"><SelectValue placeholder="Select Student" /></SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Required Amount (₦)</Label><Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.requiredAmount} onChange={e => setNewPOF({...newPOF, requiredAmount: Number(e.target.value)})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Current Balance (₦)</Label><Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddPOF} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 rounded-xl">Initialize Tracker</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-custom p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
                    <img 
                      alt="Profile" 
                      className="w-full h-full object-cover" 
                      src={`https://picsum.photos/seed/${record.id}/200`} 
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base leading-none mb-1.5">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{student?.country || "INTL"}</span>
                    </div>
                  </div>
                </div>
                <Badge className={cn("text-[9px] font-bold px-2.5 py-1 rounded-full uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                  {record.status}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight text-slate-400">
                  <span>Funding Gap</span>
                  <span className="text-slate-900 dark:text-white">₦{record.currentBalance.toLocaleString()} / ₦{record.requiredAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-primary h-full rounded-full transition-all duration-700" style={{ width: `${percent}%` }}></div>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400 text-[9px] uppercase font-bold tracking-widest">
                    {isAdmin && student ? `Assignee: ${student.counselorName}` : 'Basechan Active Tracker'}
                  </span>
                  <span className="text-primary text-[10px] font-bold bg-primary/10 px-2.5 py-1 rounded-lg shadow-sm border border-primary/10">{percent}% COMPLETE</span>
                </div>
              </div>
            </Card>
          );
        })}
        {filteredRecords.length === 0 && (
          <div className="col-span-full text-center py-24 text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <Wallet className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p className="text-sm font-medium">No Proof of Funds records matching your portfolio.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminCenterView() {
  const [users, setUsers] = useState<StaffProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any);
    });
  }, []);

  const handleUpdateRole = async (uid: string, newRole: 'admin' | 'counselor') => {
    await updateDoc(doc(db, "users", uid), { role: newRole });
    toast({ title: "Role Updated" });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Staff Management</h3>
          <p className="text-sm text-slate-500 mt-1">Control administrative access and visibility permissions.</p>
        </div>
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-4 py-1 font-bold">ADMIN HUB</Badge>
      </div>

      <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Staff Member</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 hidden sm:table-cell">Identity</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Role Configuration</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                <TableCell className="px-6 py-5">
                  <div className="font-bold text-slate-900 dark:text-white text-base">{u.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{u.username}</div>
                </TableCell>
                <TableCell className="px-6 py-5 hidden sm:table-cell">
                   <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {u.email}
                  </div>
                </TableCell>
                <TableCell className="text-right px-6 py-5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-9 gap-3 uppercase text-[10px] font-bold rounded-xl border-slate-200 px-4">
                        {u.role} <UserCog className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'admin')}>Promote to Admin</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'counselor')}>Set as Counselor</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function AnalyticsView() {
  const { isAdmin, profile } = useAuth();
  const [data, setData] = useState({ total: 0, readiness: 0, globalPOF: 0, distribution: [] as any[] });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    return onSnapshot(q, async (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student);
      const readyCount = students.filter(s => s.status !== 'Prospect').length;
      
      const countries = students.reduce((acc: any, s) => {
        acc[s.country] = (acc[s.country] || 0) + 1;
        return acc;
      }, {});

      const distribution = Object.entries(countries)
        .sort((a: any, b: any) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count, percent: students.length > 0 ? Math.round((Number(count) / students.length) * 100) : 0 }));

      const pofSnap = await getDocs(collection(db, "pof_records"));
      const pofRecords = pofSnap.docs.map(d => d.data() as POFRecord);
      const totalRequired = pofRecords.reduce((acc, r) => acc + r.requiredAmount, 0);
      const totalCurrent = pofRecords.reduce((acc, r) => acc + r.currentBalance, 0);
      const globalPOF = totalRequired > 0 ? Math.round((totalCurrent / totalRequired) * 100) : 0;

      setData({
        total: students.length,
        readiness: students.length > 0 ? Math.round((readyCount / students.length) * 100) : 0,
        globalPOF: isAdmin ? globalPOF : 0,
        distribution
      });
    });
  }, [isAdmin, profile]);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{isAdmin ? 'GLOBAL' : 'PERSONAL'} ENROLLMENT</p>
            <div className="p-2 bg-primary/10 rounded-lg text-primary"><BarChart3 className="w-5 h-5" /></div>
          </div>
          <div className="flex items-baseline gap-3">
            <p className="text-slate-900 dark:text-slate-100 text-5xl font-extrabold">{data.total}</p>
            <div className="flex items-center text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border border-emerald-100 dark:border-emerald-800">Live Sync</div>
          </div>
          <p className="text-xs text-slate-400 mt-4">Active student records in the current session.</p>
        </div>

        {isAdmin && (
          <div className="bg-primary p-8 rounded-2xl text-white shadow-xl shadow-primary/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-bold uppercase tracking-widest opacity-80 text-white">Portfolio Funding Status</h3>
                <div className="p-2 bg-white/10 rounded-lg"><Wallet className="w-5 h-5 opacity-80" /></div>
              </div>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-5xl font-extrabold">{data.globalPOF}%</span>
                <span className="text-xs font-bold opacity-60">AGGREGATED</span>
              </div>
            </div>
            <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden shadow-inner">
              <div className="bg-white h-full rounded-full transition-all duration-1500" style={{ width: `${data.globalPOF}%` }}></div>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm text-center flex flex-col items-center">
          <h3 className="text-slate-900 dark:text-slate-100 text-sm font-bold uppercase tracking-widest mb-6">Submission Readiness</h3>
          <div className="relative size-44">
            <svg className="size-full transform -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-100 dark:text-slate-800" />
              <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${data.readiness}, 100`} strokeLinecap="round" className="text-primary transition-all duration-1500" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{data.readiness}%</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Optimal</span>
            </div>
          </div>
        </div>
      </div>

      <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
        <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold uppercase tracking-tight mb-8 flex items-center gap-3">
          <Globe className="w-6 h-6 text-primary" /> Top Student Destinations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          {data.distribution.map((item) => (
            <div key={item.name} className="space-y-2.5">
              <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <Badge variant="outline" className="px-1.5 py-0 border-slate-200 dark:border-slate-800">RANK</Badge> {item.name}
                </span>
                <span className="text-slate-400">{item.count} Students ({item.percent}%)</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden shadow-inner">
                <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${item.percent}%` }}></div>
              </div>
            </div>
          ))}
          {data.distribution.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-400">
              No geographical data available for the current selection.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) {
  const { profile, isAdmin } = useAuth();
  const { setActiveTab } = useTab();

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-10 text-center border-b border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/20">
          <div className="h-28 w-28 rounded-3xl bg-secondary mx-auto flex items-center justify-center text-primary text-4xl font-bold border-4 border-white shadow-xl mb-6 transform -rotate-3 transition-transform hover:rotate-0">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight leading-none mb-2">{profile?.name}</h2>
          <Badge className="bg-primary/10 text-primary border-primary/20 uppercase font-bold text-[10px] tracking-widest px-4 py-1">
            {profile?.role}
          </Badge>
        </div>
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-center gap-5 text-slate-600 dark:text-slate-300 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm text-primary"><Mail className="w-5 h-5" /></div>
              <div className="text-sm">
                <p className="text-[10px] font-bold uppercase text-slate-400 leading-none mb-1">Email Identity</p>
                <p className="font-bold text-slate-900 dark:text-white truncate">{profile?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-5 text-slate-600 dark:text-slate-300 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm text-emerald-600"><CheckCircle2 className="w-5 h-5" /></div>
              <div className="text-sm">
                <p className="text-[10px] font-bold uppercase text-slate-400 leading-none mb-1">Account Status</p>
                <p className="font-bold text-slate-900 dark:text-white">Verified Personnel</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Account Actions</h3>
             <div className="grid grid-cols-1 gap-4">
                {isAdmin && (
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('admin')} 
                    className="w-full border-primary/20 text-primary hover:bg-primary/5 uppercase font-bold text-[10px] tracking-widest h-14 rounded-2xl shadow-sm gap-4"
                  >
                    <ShieldCheck className="w-6 h-6" /> Staff Control Center
                  </Button>
                )}
                <Button 
                  variant="destructive" 
                  onClick={handleLogout} 
                  className="w-full h-14 gap-4 text-sm font-bold uppercase tracking-widest rounded-2xl shadow-xl shadow-red-500/20"
                >
                  <LogOut className="w-6 h-6" /> Terminate Session
                </Button>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function MetricCard({ title, value, icon, color }: any) {
  return (
    <Card className={cn("p-6 rounded-2xl shadow-sm flex flex-col justify-between h-40 transition-all border border-slate-200 dark:border-slate-800 group hover:shadow-md hover:-translate-y-0.5", color === 'bg-primary text-white' ? "bg-primary text-white border-transparent" : "bg-white dark:bg-slate-900")}>
      <div className="flex justify-between items-start">
        <div className={cn("p-3 rounded-xl shadow-inner", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-50 dark:bg-slate-800")}>
          {icon}
        </div>
        <Badge variant="outline" className={cn("text-[9px] uppercase tracking-widest px-2", color === 'bg-primary text-white' ? "border-white/20 text-white/80" : "border-slate-200 dark:border-slate-800")}>Realtime</Badge>
      </div>
      <div>
        <div className="text-4xl font-extrabold leading-none tracking-tighter mb-1.5">{value}</div>
        <div className={cn("text-[10px] font-bold uppercase tracking-widest", color === 'bg-primary text-white' ? "text-white/70" : "text-slate-400")}>{title}</div>
      </div>
    </Card>
  );
}

function getStatusClass(status: string) {
  switch (status) {
    case 'Travelled': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Visa': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Applied': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Prospect': return 'bg-amber-100 text-amber-700 border-amber-200';
    default: return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}
