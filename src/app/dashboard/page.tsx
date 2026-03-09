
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
  getDocs,
  arrayUnion
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus, StaffProfile, InteractionLog } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  AlertCircle,
  Clock,
  FileText,
  GraduationCap,
  MessageSquare,
  History,
  Download,
  PhoneCall,
  XCircle,
  Filter,
  CheckCircle,
  DollarSign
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
import { format, differenceInDays } from "date-fns";

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin } = useAuth();
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddPOFOpen, setIsAddPOFOpen] = useState(false);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background font-display">
      <header className="flex items-center justify-between bg-white dark:bg-slate-900 px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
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
              {activeTab === 'overview' ? 'BSIhub Overview' : activeTab === 'pof' ? 'Financial Hub' : activeTab === 'reports' ? 'CRM Analytics' : activeTab.toUpperCase()}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Multipurpose Agency ERP</p>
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
                <Plus className="w-4 h-4" /> Setup Tracker
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <button className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-primary transition-colors">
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
    staleLeads: 0,
    totalPof: 0
  });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
        
    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(d => d.data() as Student);
      const now = new Date();
      const staleCount = students.filter(s => differenceInDays(now, s.lastContacted.toDate()) >= 7).length;
      
      setMetrics(prev => ({
        ...prev,
        totalStudents: students.length,
        visaApproved: students.filter(s => s.status === 'Visa' || s.status === 'Travelled').length,
        staleLeads: staleCount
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
          <p className="text-sm text-slate-500 font-bold tracking-widest uppercase mt-1">Basechan Multi-Purpose CRM</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Operational Terminal Active</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-6 h-6" />} color="bg-primary text-white" />
        <MetricCard title="Visa Ready" value={metrics.visaApproved} icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />} color="bg-white text-slate-900" />
        <MetricCard title="Stale Leads" value={metrics.staleLeads} icon={<Clock className="w-6 h-6 text-red-600" />} color="bg-white text-slate-900" subValue="7+ days" />
        <MetricCard title="POF Trackers" value={metrics.totalPof} icon={<Wallet className="w-6 h-6 text-amber-600" />} color="bg-white text-slate-900" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Critical Pipeline Feed</h3>
          <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
            <CardContent className="p-0 divide-y divide-slate-100 dark:divide-slate-800">
               <div className="p-6 flex items-center gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl text-primary">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">System Optimization</p>
                  <p className="text-xs text-slate-500 font-medium tracking-tight">Lead capturing and academic grading tools are fully synchronized across all counselor terminals.</p>
                </div>
              </div>
              <div className="p-6 flex items-center gap-4">
                <div className="bg-red-50 dark:bg-red-900/30 p-3 rounded-xl text-red-600">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">{metrics.staleLeads} Stale Leads Found</p>
                  <p className="text-xs text-slate-500 font-medium tracking-tight">Records with zero interaction in over 7 days. Immediate counselor follow-up required.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-4">
           <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Agency Controls</h3>
           <div className="grid grid-cols-1 gap-3">
             <Button variant="outline" className="h-14 justify-start gap-4 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 rounded-xl px-4">
               <Mail className="w-5 h-5 text-primary" />
               <div className="text-left">
                 <p className="text-xs font-bold uppercase leading-none">Campaigns</p>
                 <p className="text-[10px] text-slate-400">Broadcast notifications</p>
               </div>
             </Button>
             <Button variant="outline" className="h-14 justify-start gap-4 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 rounded-xl px-4">
               <TrendingUp className="w-5 h-5 text-emerald-600" />
               <div className="text-left">
                 <p className="text-xs font-bold uppercase leading-none">Performance</p>
                 <p className="text-[10px] text-slate-400">Export analytics CSV</p>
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
  
  // Modal states
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [newLog, setNewLog] = useState({ type: 'Note' as InteractionLog['type'], content: '' });

  const [newStudent, setNewStudent] = useState({ 
    name: "", 
    email: "", 
    country: "", 
    status: "Prospect" as StudentStatus,
    source: "Instagram" as any,
    course: "",
    cgpa: ""
  });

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
      counselorName: profile?.name || "Staff",
      documents: [
        { name: 'Passport', status: 'Pending', updatedAt: Timestamp.now() },
        { name: 'Transcript', status: 'Pending', updatedAt: Timestamp.now() },
        { name: 'WAEC/NECO Result', status: 'Pending', updatedAt: Timestamp.now() },
        { name: 'Personal Statement', status: 'Pending', updatedAt: Timestamp.now() }
      ],
      timeline: [{
        id: 'initial-entry',
        type: 'Note',
        content: `Student lead captured via ${newStudent.source}`,
        staffName: profile?.name || 'System',
        createdAt: Timestamp.now()
      }]
    });
    setIsAddOpen(false);
    setNewStudent({ name: "", email: "", country: "", status: "Prospect", source: "Instagram", course: "", cgpa: "" });
    toast({ title: "Lead Captured Successfully", description: "Academic checklist initialized." });
  };

  const handleUpdateStatus = async (id: string, newStatus: StudentStatus) => {
    await updateDoc(doc(db, "students", id), {
      status: newStatus,
      lastContacted: Timestamp.now(),
      timeline: arrayUnion({
        id: Math.random().toString(36).substr(2, 9),
        type: 'Note',
        content: `Pipeline moved to: ${newStatus}`,
        staffName: profile?.name || 'Staff',
        createdAt: Timestamp.now()
      })
    });
    toast({ title: "Pipeline Updated", description: `Student status is now ${newStatus}` });
  };

  const handleAddLog = async () => {
    if (!selectedStudent || !newLog.content) return;
    const log: InteractionLog = {
      id: Math.random().toString(36).substr(2, 9),
      ...newLog,
      staffName: profile?.name || "Staff",
      createdAt: Timestamp.now()
    };

    await updateDoc(doc(db, "students", selectedStudent.id), {
      timeline: arrayUnion(log),
      lastContacted: Timestamp.now()
    });
    
    setNewLog({ type: 'Note', content: '' });
    setIsLogOpen(false);
    toast({ title: "Interaction Recorded" });
  };

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.course?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStaleStatus = (lastDate: Timestamp) => {
    return differenceInDays(new Date(), lastDate.toDate()) >= 7;
  };

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Status", "Country", "Course", "CGPA", "Source", "Last Contacted"];
    const rows = filtered.map(s => [
      s.name,
      s.email,
      s.status,
      s.country,
      s.course || 'N/A',
      s.cgpa || 'N/A',
      s.source || 'Unknown',
      format(s.lastContacted.toDate(), 'yyyy-MM-dd HH:mm')
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers, ...rows].map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `BSIhub_CRM_Export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-96 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search name, country or course..." 
            className="pl-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl h-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" onClick={exportToCSV} className="flex-1 md:flex-none gap-2 rounded-xl h-11 border-slate-200">
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button onClick={() => setIsAddOpen(true)} className="flex-1 md:flex-none gap-2 bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6">
            <Plus className="w-5 h-5" /> New Lead
          </Button>
        </div>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-custom dark:border-slate-800 sm:max-w-[600px] rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-xl font-bold">Student Intake Form</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-6 py-6">
            <div className="grid gap-2 col-span-2"><Label className="text-xs font-bold uppercase text-slate-500">Full Name</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Email Address</Label><Input className="dark:bg-slate-800 rounded-xl h-11" type="email" value={newStudent.email} onChange={e => setNewStudent({...newStudent, email: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Lead Source</Label>
              <Select value={newStudent.source} onValueChange={v => setNewStudent({...newStudent, source: v as any})}>
                <SelectTrigger className="dark:bg-slate-800 rounded-xl h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Instagram">Instagram</SelectItem>
                  <SelectItem value="Facebook">Facebook</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Walk-in">Walk-in</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Target Country</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={newStudent.country} onChange={e => setNewStudent({...newStudent, country: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Intended Course</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={newStudent.course} onChange={e => setNewStudent({...newStudent, course: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">CGPA (Academic Grade)</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={newStudent.cgpa} onChange={e => setNewStudent({...newStudent, cgpa: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddStudent} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 rounded-xl">Initialize Lead</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Student & Academic Profile</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 hidden md:table-cell">Pipeline Status</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id} className={cn("hover:bg-slate-50/50 transition-colors", getStaleStatus(s.lastContacted) && "bg-red-50/30 dark:bg-red-950/10")}>
                <TableCell className="px-6 py-5">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-base">{s.name}</span>
                      {getStaleStatus(s.lastContacted) && (
                        <Badge variant="destructive" className="text-[8px] px-1 py-0 h-4">STALE LEAD</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                        <Globe className="w-3 h-3" /> {s.country}
                      </span>
                      <span className="text-[10px] text-primary uppercase font-bold flex items-center gap-1 bg-primary/5 px-1.5 rounded">
                        <GraduationCap className="w-3 h-3" /> {s.course || 'Course TBD'}
                      </span>
                      {s.cgpa && (
                        <span className="text-[10px] text-emerald-600 uppercase font-bold flex items-center gap-1 bg-emerald-50 px-1.5 rounded">
                          <CheckCircle2 className="w-3 h-3" /> CGPA: {s.cgpa}
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-6 py-5 hidden md:table-cell">
                  <div className="flex flex-col gap-1.5">
                    <Badge className={cn("text-[9px] font-bold uppercase tracking-tight py-0.5 px-2 rounded-full w-fit", getStatusClass(s.status))}>
                      {s.status}
                    </Badge>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500">
                      <History className="w-3 h-3 text-slate-400" />
                      Updated {format(s.lastContacted.toDate(), 'MMM d, h:mm a')}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right px-6 py-5">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setIsLogOpen(true); }} className="text-slate-400 hover:text-primary rounded-full"><MessageSquare className="w-4 h-4" /></Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary rounded-full"><MoreVertical className="w-5 h-5" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem onClick={() => { setSelectedStudent(s); setIsDetailsOpen(true); }}><FileText className="w-4 h-4 mr-2" /> Academic Docs</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Prospect')}>Move to Prospect</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Applied')}>Mark as Applied</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Visa')}>Mark Visa Issued</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Travelled')}>Record Travel</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Document Checklist Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="dark:bg-slate-custom sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Document Center: {selectedStudent?.name}</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            {selectedStudent?.documents?.map((doc, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-slate-400" />
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{doc.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={cn("text-[9px]", doc.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : doc.status === 'Rejected' ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")}>
                    {doc.status}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-primary"><Filter className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            ))}
            {!selectedStudent?.documents?.length && <p className="text-center text-slate-400 text-sm">No academic documents uploaded.</p>}
          </div>
        </DialogContent>
      </Dialog>

      {/* Interaction Timeline Modal */}
      <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
        <DialogContent className="dark:bg-slate-custom sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>CRM Timeline: {selectedStudent?.name}</DialogTitle></DialogHeader>
          <div className="space-y-6 py-4">
             <div className="grid gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div className="flex gap-2">
                  {['Call', 'Email', 'Meeting', 'Note'].map((t) => (
                    <Button 
                      key={t}
                      variant={newLog.type === t ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1 text-[10px] uppercase font-bold"
                      onClick={() => setNewLog({...newLog, type: t as any})}
                    >
                      {t}
                    </Button>
                  ))}
                </div>
                <textarea 
                  className="w-full h-24 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-sm"
                  placeholder="Record interaction details..."
                  value={newLog.content}
                  onChange={e => setNewLog({...newLog, content: e.target.value})}
                />
                <Button onClick={handleAddLog} className="bg-primary font-bold">Log Activity</Button>
             </div>

             <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-widest px-1">Recent History</h4>
                {selectedStudent?.timeline?.slice().reverse().map((log) => (
                   <div key={log.id} className="relative pl-6 pb-4 border-l border-slate-100 dark:border-slate-800 last:pb-0">
                      <div className="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-white dark:ring-slate-900"></div>
                      <div className="flex flex-col gap-1">
                         <div className="flex justify-between items-center">
                            <Badge variant="outline" className="text-[8px] h-4 uppercase font-bold">{log.type}</Badge>
                            <span className="text-[9px] text-slate-400">{format(log.createdAt.toDate(), 'MMM d, h:mm a')}</span>
                         </div>
                         <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{log.content}</p>
                         <p className="text-[9px] text-slate-400 uppercase font-bold">By: {log.staffName}</p>
                      </div>
                   </div>
                ))}
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function POFView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [pofRecords, setPofRecords] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdmin, profile } = useAuth();
  const { toast } = useToast();
  const [newPOF, setNewPOF] = useState({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending" as POFStatus, currency: 'GBP' as any });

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
    setNewPOF({ studentId: "", requiredAmount: 0, currentBalance: 0, status: "Pending", currency: 'GBP' });
    toast({ title: "POF Record Initialized" });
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

  const getCurrencySymbol = (code: string) => {
    switch(code) {
      case 'GBP': return '£';
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'CAD': return 'C$';
      default: return '₦';
    }
  };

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
        <div className="flex items-center gap-3 px-4">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Currency Sync Active</div>
        </div>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-custom dark:border-slate-800 rounded-2xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">Financial Readiness Setup</DialogTitle></DialogHeader>
          <div className="grid gap-6 py-6">
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Select Student</Label>
              <Select value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                <SelectTrigger className="dark:bg-slate-800 rounded-xl h-11"><SelectValue placeholder="Choose student record" /></SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Destination Currency</Label>
                <Select value={newPOF.currency} onValueChange={(v) => setNewPOF({...newPOF, currency: v as any})}>
                  <SelectTrigger className="dark:bg-slate-800 rounded-xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="CAD">CAD (C$)</SelectItem>
                    <SelectItem value="NGN">NGN (₦)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Required Amount</Label>
                <Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.requiredAmount} onChange={e => setNewPOF({...newPOF, requiredAmount: Number(e.target.value)})} />
              </div>
            </div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Current Balance</Label><Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddPOF} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 rounded-xl">Start POF Tracking</Button></DialogFooter>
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
                    <img alt="Profile" className="w-full h-full object-cover" src={`https://picsum.photos/seed/${record.id}/200`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base leading-none mb-1.5">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{student?.country || "DESTINATION TBD"}</span>
                    </div>
                  </div>
                </div>
                <Badge className={cn("text-[9px] font-bold px-2.5 py-1 rounded-full uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>
                  {record.status}
                </Badge>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-tight text-slate-400">
                  <span>Funding Gap Progress</span>
                  <span className="text-slate-900 dark:text-white">{getCurrencySymbol(record.currency)}{record.currentBalance.toLocaleString()} / {getCurrencySymbol(record.currency)}{record.requiredAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-primary h-full rounded-full transition-all duration-700" style={{ width: `${percent}%` }}></div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                   <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <p className="text-[8px] uppercase font-bold text-slate-400 mb-1">Local Value (₦)</p>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{(record.currentBalance * (record.currency === 'GBP' ? 2000 : record.currency === 'USD' ? 1600 : 1200)).toLocaleString()}</p>
                   </div>
                   <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <p className="text-[8px] uppercase font-bold text-slate-400 mb-1">Status</p>
                      <p className="text-xs font-bold text-primary">{percent >= 100 ? 'Funding Verified' : percent >= 50 ? 'Deposit Ready' : 'In Collection'}</p>
                   </div>
                </div>
              </div>
            </Card>
          );
        })}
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
    toast({ title: "Role Updated", description: `Staff member is now ${newRole}` });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Personnel Management</h3>
          <p className="text-sm text-slate-500 mt-1">Audit counselor performance and manage system access.</p>
        </div>
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-4 py-1 font-bold">AGENCY HUB</Badge>
      </div>

      <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Staff Member</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 hidden sm:table-cell">Contact Identity</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Access Controls</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                <TableCell className="px-6 py-5">
                  <div className="font-bold text-slate-900 dark:text-white text-base">{u.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{u.username} • Joined {format(u.createdAt.toDate(), 'MMM yyyy')}</div>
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
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'admin')}>Promote to Administrator</DropdownMenuItem>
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
  const [data, setData] = useState({ total: 0, stale: 0, globalPOF: 0, distribution: [] as any[], sourceData: [] as any[] });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    return onSnapshot(q, async (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student);
      const now = new Date();
      const staleCount = students.filter(s => differenceInDays(now, s.lastContacted.toDate()) >= 7).length;
      
      const countries = students.reduce((acc: any, s) => {
        acc[s.country] = (acc[s.country] || 0) + 1;
        return acc;
      }, {});

      const distribution = Object.entries(countries)
        .sort((a: any, b: any) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count, percent: students.length > 0 ? Math.round((Number(count) / students.length) * 100) : 0 }));

      const sources = students.reduce((acc: any, s) => {
        const src = s.source || 'Unknown';
        acc[src] = (acc[src] || 0) + 1;
        return acc;
      }, {});

      const sourceData = Object.entries(sources).map(([name, count]) => ({ name, count }));

      const pofSnap = await getDocs(collection(db, "pof_records"));
      const pofRecords = pofSnap.docs.map(d => d.data() as POFRecord);
      const totalRequired = pofRecords.reduce((acc, r) => acc + r.requiredAmount, 0);
      const totalCurrent = pofRecords.reduce((acc, r) => acc + r.currentBalance, 0);
      const globalPOF = totalRequired > 0 ? Math.round((totalCurrent / totalRequired) * 100) : 0;

      setData({
        total: students.length,
        stale: staleCount,
        globalPOF: globalPOF,
        distribution,
        sourceData
      });
    });
  }, [isAdmin, profile]);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{isAdmin ? 'GLOBAL' : 'PERSONAL'} PORTFOLIO</p>
            <div className="p-2 bg-primary/10 rounded-lg text-primary"><BarChart3 className="w-5 h-5" /></div>
          </div>
          <div className="flex items-baseline gap-3">
            <p className="text-slate-900 dark:text-slate-100 text-5xl font-extrabold">{data.total}</p>
            <div className="flex items-center text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border border-emerald-100 dark:border-emerald-800">Operational</div>
          </div>
          <p className="text-xs text-slate-400 mt-4">Total student profiles currently active in CRM.</p>
        </div>

        <div className="bg-primary p-8 rounded-2xl text-white shadow-xl shadow-primary/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-80 text-white">Aggregated Funding Health</h3>
              <div className="p-2 bg-white/10 rounded-lg"><Wallet className="w-5 h-5 opacity-80" /></div>
            </div>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-5xl font-extrabold">{data.globalPOF}%</span>
              <span className="text-xs font-bold opacity-60">OPTIMAL</span>
            </div>
          </div>
          <div className="w-full bg-white/20 h-3 rounded-full overflow-hidden shadow-inner">
            <div className="bg-white h-full rounded-full transition-all duration-1500" style={{ width: `${data.globalPOF}%` }}></div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-4">
             <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Pipeline Hygiene</p>
             <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600"><Clock className="w-5 h-5" /></div>
          </div>
          <div className="flex items-baseline gap-3">
            <p className="text-slate-900 dark:text-slate-100 text-5xl font-extrabold">{data.stale}</p>
            <div className="text-xs font-bold text-red-600 uppercase">Stale Leads</div>
          </div>
          <p className="text-xs text-slate-400 mt-4">Leads awaiting counselor interaction (7d+ idle).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
          <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold uppercase tracking-tight mb-8 flex items-center gap-3">
            <Globe className="w-6 h-6 text-primary" /> Global Distribution
          </h3>
          <div className="space-y-6">
            {data.distribution.map((item) => (
              <div key={item.name} className="space-y-2.5">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="text-slate-600 dark:text-slate-300">{item.name}</span>
                  <span className="text-slate-400">{item.count} Applicants ({item.percent}%)</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full transition-all duration-1000" style={{ width: `${item.percent}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
          <h3 className="text-slate-900 dark:text-slate-100 text-base font-bold uppercase tracking-tight mb-8 flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-emerald-600" /> Lead Sources
          </h3>
          <div className="space-y-6">
            {data.sourceData.map((item) => {
               const percentage = data.total > 0 ? Math.round((item.count / data.total) * 100) : 0;
               return (
                <div key={item.name} className="space-y-2.5">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                    <span className="text-slate-600 dark:text-slate-300">{item.name}</span>
                    <span className="text-slate-400">{item.count} Leads ({percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full transition-all duration-1000" style={{ width: `${percentage}%` }}></div>
                  </div>
                </div>
               );
            })}
          </div>
        </Card>
      </div>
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
                <p className="text-[10px] font-bold uppercase text-slate-400 leading-none mb-1">Email Terminal</p>
                <p className="font-bold text-slate-900 dark:text-white truncate">{profile?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-5 text-slate-600 dark:text-slate-300 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl shadow-sm text-emerald-600"><CheckCircle2 className="w-5 h-5" /></div>
              <div className="text-sm">
                <p className="text-[10px] font-bold uppercase text-slate-400 leading-none mb-1">Authentication</p>
                <p className="font-bold text-slate-900 dark:text-white">Active Personnel</p>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Session Controls</h3>
             <div className="grid grid-cols-1 gap-4">
                {isAdmin && (
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('admin')} 
                    className="w-full border-primary/20 text-primary hover:bg-primary/5 uppercase font-bold text-[10px] tracking-widest h-14 rounded-2xl shadow-sm gap-4"
                  >
                    <ShieldCheck className="w-6 h-6" /> Management Terminal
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

function MetricCard({ title, value, icon, color, subValue }: any) {
  return (
    <Card className={cn("p-6 rounded-2xl shadow-sm flex flex-col justify-between h-40 transition-all border border-slate-200 dark:border-slate-800 group hover:shadow-md hover:-translate-y-0.5", color === 'bg-primary text-white' ? "bg-primary text-white border-transparent" : "bg-white dark:bg-slate-900")}>
      <div className="flex justify-between items-start">
        <div className={cn("p-3 rounded-xl shadow-inner", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-50 dark:bg-slate-800")}>
          {icon}
        </div>
        {subValue && (
          <Badge variant="outline" className={cn("text-[9px] uppercase tracking-widest px-2 border-red-200 text-red-600 bg-red-50")}>{subValue}</Badge>
        )}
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
