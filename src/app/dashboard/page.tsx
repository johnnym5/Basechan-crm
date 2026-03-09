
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
  arrayUnion,
  setDoc,
  getDoc,
  writeBatch
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus, UserProfile, InteractionLog, AppConfig, AuditLog, UserRole } from "@/lib/types";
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
  DollarSign,
  Smartphone,
  Server,
  Key,
  Calendar,
  Upload,
  Archive,
  ArrowUpRight,
  Target,
  LineChart,
  PieChart as PieChartIcon,
  Sun,
  Moon,
  Monitor,
  Edit,
  UserPlus
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from "recharts";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, differenceInDays, subMonths, isAfter } from "date-fns";

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin, isSuperAdmin, isFinance, isCounselor, isStudent } = useAuth();
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddPOFOpen, setIsAddPOFOpen] = useState(false);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background font-display transition-colors duration-500">
      <header className="flex items-center justify-between bg-white dark:bg-slate-900 px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="text-primary flex items-center justify-center p-2 rounded-lg bg-primary/10">
            {activeTab === 'overview' && <LayoutDashboard className="w-6 h-6" />}
            {activeTab === 'students' && <Users className="w-6 h-6" />}
            {activeTab === 'pof' && <Wallet className="w-6 h-6" />}
            {activeTab === 'reports' && <BarChart3 className="w-6 h-6" />}
            {activeTab === 'users' && <Users className="w-6 h-6" />}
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
            {activeTab === 'students' && (isAdmin || isCounselor) && (
              <Button onClick={() => setIsAddStudentOpen(true)} size="sm" className="gap-2 bg-primary hover:bg-primary/90 text-white rounded-lg px-4">
                <Plus className="w-4 h-4" /> New Student
              </Button>
            )}
            {activeTab === 'pof' && (isAdmin || isFinance || isCounselor) && (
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
          {activeTab === "users" && isAdmin && <UserManagementView />}
          {activeTab === "admin" && isAdmin && <AdminCenterView />}
          {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
        </div>
      </main>

      <nav className="flex md:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-6 pb-8 pt-3 fixed bottom-0 left-0 right-0 z-50">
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
        {isAdmin && (
          <button onClick={() => setActiveTab("users")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "users" ? "text-primary scale-105" : "text-slate-400")}>
            <Users2 className="w-6 h-6" />
            <p className="text-[10px] font-bold uppercase tracking-tighter">Users</p>
          </button>
        )}
        <button onClick={() => setActiveTab("settings")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "settings" ? "text-primary scale-105" : "text-slate-400")}>
          <Settings className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Settings</p>
        </button>
      </nav>
    </div>
  );
}

function OverviewView() {
  const { isAdmin, isStudent, profile } = useAuth();
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    staleLeads: 0,
    totalPof: 0
  });

  useEffect(() => {
    let q;
    if (isAdmin) {
      q = collection(db, "students");
    } else if (isStudent) {
      q = query(collection(db, "students"), where("email", "==", profile?.email || ''));
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }
        
    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(d => d.data() as Student).filter(s => !s.isArchived);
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
  }, [isAdmin, isStudent, profile]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="flex flex-col md:flex-row md:items-center gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
          <Users className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight uppercase tracking-tight">Welcome, {profile?.name || 'Staff'}</h2>
          <p className="text-sm text-slate-500 font-bold tracking-widest uppercase mt-1">Basechan Multi-Purpose CRM</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Terminal Role: {profile?.role}</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title={isStudent ? "Trackers" : "Total Students"} value={metrics.totalStudents} icon={<Users className="w-6 h-6" />} color="bg-primary text-white" />
        <MetricCard title="Visa Ready" value={metrics.visaApproved} icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />} color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
        {!isStudent && <MetricCard title="Stale Leads" value={metrics.staleLeads} icon={<Clock className="w-6 h-6 text-red-600" />} color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" subValue="7+ days" />}
        <MetricCard title="POF Status" value={metrics.totalPof} icon={<Wallet className="w-6 h-6 text-amber-600" />} color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" />
      </div>

      {!isStudent && (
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
                {metrics.staleLeads > 0 && (
                  <div className="p-6 flex items-center gap-4">
                    <div className="bg-red-50 dark:bg-red-900/30 p-3 rounded-xl text-red-600">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-800 dark:text-slate-200">{metrics.staleLeads} Stale Leads Found</p>
                      <p className="text-xs text-slate-500 font-medium tracking-tight">Records with zero interaction in over 7 days. Immediate counselor follow-up required.</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-4">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest ml-1">Agency Controls</h3>
             <div className="grid grid-cols-1 gap-3">
               <Button variant="outline" className="h-14 justify-start gap-4 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl px-4">
                 <Mail className="w-5 h-5 text-primary" />
                 <div className="text-left">
                   <p className="text-xs font-bold uppercase leading-none">Campaigns</p>
                   <p className="text-[10px] text-slate-400">Broadcast notifications</p>
                 </div>
               </Button>
               <Button variant="outline" className="h-14 justify-start gap-4 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl px-4">
                 <TrendingUp className="w-5 h-5 text-emerald-600" />
                 <div className="text-left">
                   <p className="text-xs font-bold uppercase leading-none">Performance</p>
                   <p className="text-[10px] text-slate-400">Export analytics CSV</p>
                 </div>
               </Button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentsView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const { toast } = useToast();
  const { profile, isAdmin, isStudent, isFinance } = useAuth();
  
  // Modal states
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [newLog, setNewLog] = useState({ type: 'Note' as InteractionLog['type'], content: '' });

  const [formStudent, setFormStudent] = useState({ 
    name: "", 
    email: "", 
    country: "", 
    status: "Prospect" as StudentStatus,
    source: "Instagram" as any,
    course: "",
    cgpa: ""
  });

  useEffect(() => {
    let q;
    if (isAdmin || isFinance) {
      q = query(collection(db, "students"), orderBy("lastContacted", "desc"));
    } else if (isStudent) {
      q = query(collection(db, "students"), where("email", "==", profile?.email || ''));
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }

    return onSnapshot(q, (snapshot) => {
      let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[];
      setStudents(data.filter(s => !s.isArchived));
    });
  }, [isAdmin, isStudent, isFinance, profile]);

  const createAuditLog = async (action: string, targetId?: string, details?: string) => {
    if (!profile) return;
    await addDoc(collection(db, "logs"), {
      userId: profile.uid,
      userName: profile.name,
      action,
      targetId,
      details,
      timestamp: Timestamp.now()
    });
  };

  const handleSaveStudent = async () => {
    if (!formStudent.name || !formStudent.email) return;
    
    if (selectedStudent) {
      // Update
      await updateDoc(doc(db, "students", selectedStudent.id), {
        ...formStudent,
        lastContacted: Timestamp.now()
      });
      await createAuditLog("UPDATE_STUDENT", selectedStudent.id, `Updated profile for ${formStudent.name}`);
      toast({ title: "Record Updated" });
    } else {
      // Create
      const docRef = await addDoc(collection(db, "students"), {
        ...formStudent,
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
          content: `Student lead captured via ${formStudent.source}`,
          staffName: profile?.name || 'System',
          createdAt: Timestamp.now()
        }]
      });
      await createAuditLog("CREATE_STUDENT", docRef.id, `Lead captured for ${formStudent.name}`);
      toast({ title: "Lead Captured Successfully" });
    }
    
    setIsAddOpen(false);
    setIsEditOpen(false);
    setFormStudent({ name: "", email: "", country: "", status: "Prospect", source: "Instagram", course: "", cgpa: "" });
    setSelectedStudent(null);
  };

  const handleDeleteStudent = async (id: string) => {
    if (!confirm("Are you sure you want to PERMANENTLY delete this record?")) return;
    await deleteDoc(doc(db, "students", id));
    await createAuditLog("DELETE_STUDENT", id, "Permanent deletion");
    toast({ title: "Record Deleted", variant: "destructive" });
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
    
    await createAuditLog("UPDATE_STUDENT_STATUS", id, `Status moved to ${newStatus}`);
    toast({ title: "Pipeline Updated" });
  };

  const handleArchiveStudent = async (id: string) => {
    await updateDoc(doc(db, "students", id), { isArchived: true });
    await createAuditLog("ARCHIVE_STUDENT", id, "Moved to long-term storage");
    toast({ title: "Student Archived" });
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
    
    await createAuditLog("ADD_STUDENT_LOG", selectedStudent.id, `Added ${newLog.type} log`);
    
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

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      {!isStudent && (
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
            <Button variant="outline" onClick={() => setIsImportOpen(true)} className="gap-2 rounded-xl h-11 border-slate-200 dark:border-slate-800">
              <Upload className="w-4 h-4" /> Import
            </Button>
            <Button onClick={() => setIsAddOpen(true)} className="flex-1 md:flex-none gap-2 bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6">
              <Plus className="w-5 h-5" /> New Lead
            </Button>
          </div>
        </div>
      )}

      {/* Add/Edit Student Modal */}
      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { setIsAddOpen(v); setIsEditOpen(v); if(!v) setSelectedStudent(null); }}>
        <DialogContent className="dark:bg-slate-900 dark:border-slate-800 sm:max-w-[600px] rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-xl font-bold">{selectedStudent ? 'Edit Student Profile' : 'Student Intake Form'}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-6 py-6">
            <div className="grid gap-2 col-span-2"><Label className="text-xs font-bold uppercase text-slate-500">Full Name</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={formStudent.name} onChange={e => setFormStudent({...formStudent, name: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Email Address</Label><Input className="dark:bg-slate-800 rounded-xl h-11" type="email" value={formStudent.email} onChange={e => setFormStudent({...formStudent, email: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Lead Source</Label>
              <Select value={formStudent.source} onValueChange={v => setFormStudent({...formStudent, source: v as any})}>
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
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Target Country</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={formStudent.country} onChange={e => setFormStudent({...formStudent, country: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Intended Course</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={formStudent.course} onChange={e => setFormStudent({...formStudent, course: e.target.value})} /></div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">CGPA (Academic Grade)</Label><Input className="dark:bg-slate-800 rounded-xl h-11" value={formStudent.cgpa} onChange={e => setFormStudent({...formStudent, cgpa: e.target.value})} /></div>
          </div>
          <DialogFooter><Button onClick={handleSaveStudent} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 rounded-xl">{selectedStudent ? 'Save Changes' : 'Initialize Lead'}</Button></DialogFooter>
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
              <TableRow key={s.id} className={cn("hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors", getStaleStatus(s.lastContacted) && !isStudent && "bg-red-50/30 dark:bg-red-950/10")}>
                <TableCell className="px-6 py-5">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-base">{s.name}</span>
                      {getStaleStatus(s.lastContacted) && !isStudent && (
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
                        <span className="text-[10px] text-emerald-600 uppercase font-bold flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/30 px-1.5 rounded">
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
                        {!isStudent && !isFinance && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => { setSelectedStudent(s); setFormStudent({ ...s, source: s.source || 'Website' }); setIsEditOpen(true); }}><Edit className="w-4 h-4 mr-2" /> Edit Profile</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Prospect')}>Move to Prospect</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Applied')}>Mark as Applied</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Visa')}>Mark Visa Issued</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleUpdateStatus(s.id, 'Travelled')}>Record Travel</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleArchiveStudent(s.id)} className="text-amber-600">
                              <Archive className="w-4 h-4 mr-2" /> Archive Record
                            </DropdownMenuItem>
                            {isAdmin && (
                              <DropdownMenuItem onClick={() => handleDeleteStudent(s.id)} className="text-red-500">
                                <Trash2 className="w-4 h-4 mr-2" /> Delete Permanently
                              </DropdownMenuItem>
                            )}
                          </>
                        )}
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
        <DialogContent className="dark:bg-slate-900 sm:max-w-[500px]">
          <DialogHeader><DialogTitle>Document Center: {selectedStudent?.name}</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            {selectedStudent?.documents?.map((docItem, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-slate-400" />
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{docItem.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={cn("text-[9px]", docItem.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : docItem.status === 'Rejected' ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")}>
                    {docItem.status}
                  </Badge>
                  {isAdmin && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-primary"><Filter className="w-3.5 h-3.5" /></Button>
                  )}
                </div>
              </div>
            ))}
            {!selectedStudent?.documents?.length && <p className="text-center text-slate-400 text-sm">No academic documents uploaded.</p>}
          </div>
        </DialogContent>
      </Dialog>

      {/* Interaction Timeline Modal */}
      <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
        <DialogContent className="dark:bg-slate-900 sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>CRM Timeline: {selectedStudent?.name}</DialogTitle></DialogHeader>
          <div className="space-y-6 py-4">
             {!isStudent && (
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
             )}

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

function UserManagementView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const { toast } = useToast();
  const { profile, isSuperAdmin } = useAuth();

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any);
    });
  }, []);

  const handleUpdateRole = async (uid: string, newRole: UserRole) => {
    if (!isSuperAdmin && (newRole === 'superadmin' || users.find(u => u.uid === uid)?.role === 'superadmin')) {
      toast({ variant: "destructive", title: "Access Denied", description: "Only Superadmins can modify superadmin roles." });
      return;
    }
    await updateDoc(doc(db, "users", uid), { role: newRole });
    toast({ title: "Role Updated", description: `User role changed to ${newRole}` });
  };

  const handleToggleActive = async (uid: string, currentState: boolean) => {
    await updateDoc(doc(db, "users", uid), { isActive: !currentState });
    toast({ title: "Account Status Changed" });
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">User Directory</h3>
          <p className="text-sm text-slate-500 mt-1">Manage all system users, roles, and access levels.</p>
        </div>
        <Button className="gap-2 rounded-xl bg-primary text-white">
          <UserPlus className="w-4 h-4" /> Add Member
        </Button>
      </div>

      <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">User Details</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Role</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Status</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.uid} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                <TableCell className="px-6 py-5">
                  <div className="font-bold text-slate-900 dark:text-white text-base">{u.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">{u.email} • {u.username}</div>
                </TableCell>
                <TableCell className="px-6 py-5">
                  <Badge variant="outline" className="uppercase font-bold text-[9px]">{u.role}</Badge>
                </TableCell>
                <TableCell className="px-6 py-5">
                   <Badge className={cn("text-[9px] uppercase font-bold", u.isActive !== false ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
                    {u.isActive !== false ? "Active" : "Disabled"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right px-6 py-5">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-9 gap-3 uppercase text-[10px] font-bold rounded-xl border-slate-200 dark:border-slate-800 px-4">
                        Manage <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'admin')}>Set as Admin</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'counselor')}>Set as Counselor</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'finance')}>Set as Finance</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'student')}>Set as Student</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'user')}>Set as Normal User</DropdownMenuItem>
                      {isSuperAdmin && <DropdownMenuItem onClick={() => handleUpdateRole(u.uid, 'superadmin')}>Set as Superadmin</DropdownMenuItem>}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleToggleActive(u.uid, u.isActive !== false)} className={cn(u.isActive !== false ? "text-red-500" : "text-emerald-500")}>
                        {u.isActive !== false ? "Disable Account" : "Enable Account"}
                      </DropdownMenuItem>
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

function AdminCenterView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any);
    });
  }, []);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Personnel Management</h3>
          <p className="text-sm text-slate-500 mt-1">Audit counselor performance and manage system access.</p>
        </div>
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-4 py-1 font-bold">AGENCY HUB</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="rounded-2xl p-6 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-base font-bold uppercase">System Health</CardTitle>
          </CardHeader>
          <div className="space-y-4">
             <div className="flex justify-between items-center text-sm font-medium">
                <span>Total Registered Users</span>
                <span className="font-bold">{users.length}</span>
             </div>
             <div className="flex justify-between items-center text-sm font-medium">
                <span>Active Counselors</span>
                <span className="font-bold text-emerald-500">{users.filter(u => u.role === 'counselor').length}</span>
             </div>
             <div className="flex justify-between items-center text-sm font-medium">
                <span>Disabled Accounts</span>
                <span className="font-bold text-red-500">{users.filter(u => u.isActive === false).length}</span>
             </div>
          </div>
        </Card>
        
        <Card className="rounded-2xl p-6 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-base font-bold uppercase">Quick Actions</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-2 gap-3">
             <Button variant="outline" className="h-20 flex-col gap-1 rounded-xl">
                <FileText className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase">Full Export</span>
             </Button>
             <Button variant="outline" className="h-20 flex-col gap-1 rounded-xl">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase">Security Log</span>
             </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function POFView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [pofRecords, setPofRecords] = useState<POFRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdmin, isFinance, isCounselor, isStudent, profile } = useAuth();
  const { toast } = useToast();
  
  const [newPOF, setNewPOF] = useState({ 
    studentId: "", 
    tuitionFees: 0, 
    livingExpenses: 0, 
    currentBalance: 0, 
    currency: 'GBP' as POFRecord['currency'],
    maturityDate: ""
  });

  useEffect(() => {
    const fetchConfig = async () => {
      const snap = await getDoc(doc(db, "config", "meta_config"));
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    };
    fetchConfig();

    let studentsQ;
    if (isAdmin || isFinance) {
      studentsQ = collection(db, "students");
    } else if (isStudent) {
      studentsQ = query(collection(db, "students"), where("email", "==", profile?.email || ''));
    } else {
      studentsQ = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }

    const unsubscribeStudents = onSnapshot(studentsQ, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]);
    });

    const pofQ = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    const unsubscribePOF = onSnapshot(pofQ, (snapshot) => {
      const records = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as POFRecord[];
      setPofRecords(records);
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); };
  }, [isAdmin, isFinance, isStudent, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || (newPOF.tuitionFees + newPOF.livingExpenses) <= 0) return;
    const docRef = await addDoc(collection(db, "pof_records"), { 
      studentId: newPOF.studentId,
      tuitionFees: newPOF.tuitionFees,
      livingExpenses: newPOF.livingExpenses,
      requiredAmount: newPOF.tuitionFees + newPOF.livingExpenses,
      currentBalance: newPOF.currentBalance,
      currency: newPOF.currency,
      status: "Pending",
      updatedAt: Timestamp.now(),
      maturityDate: newPOF.maturityDate ? Timestamp.fromDate(new Date(newPOF.maturityDate)) : null,
      sponsors: []
    });
    
    setIsAddOpen(false);
    setNewPOF({ studentId: "", tuitionFees: 0, livingExpenses: 0, currentBalance: 0, currency: 'GBP', maturityDate: "" });
    toast({ title: "Financial Tracker Initialized" });
  };

  const calculateTotalNGN = (amount: number, currency: string) => {
    if (!config || currency === 'NGN') return amount;
    const rate = config.exchangeRates[currency as keyof AppConfig['exchangeRates']] || 1;
    return amount * rate;
  };

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesOwnership = isAdmin || isFinance || student.counselorId === profile?.uid || student.email === profile?.email;
      return matchesSearch && matchesOwnership;
    });
  }, [pofRecords, students, searchTerm, isAdmin, isFinance, profile]);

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
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Readiness Engine Active</div>
        </div>
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="dark:bg-slate-900 dark:border-slate-800 rounded-2xl sm:max-w-[550px]">
          <DialogHeader><DialogTitle className="text-xl font-bold">Financial Goal Setting</DialogTitle></DialogHeader>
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
                <Select value={newPOF.currency} onValueChange={(v: any) => setNewPOF({...newPOF, currency: v})}>
                  <SelectTrigger className="dark:bg-slate-800 rounded-xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="CAD">CAD (C$)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Maturity Date (28-Day)</Label>
                <Input type="date" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.maturityDate} onChange={e => setNewPOF({...newPOF, maturityDate: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Tuition Fees</Label><Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.tuitionFees} onChange={e => setNewPOF({...newPOF, tuitionFees: Number(e.target.value)})} /></div>
              <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Living Expenses</Label><Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.livingExpenses} onChange={e => setNewPOF({...newPOF, livingExpenses: Number(e.target.value)})} /></div>
            </div>
            <div className="grid gap-2"><Label className="text-xs font-bold uppercase text-slate-500">Current Account Balance</Label><Input type="number" className="dark:bg-slate-800 rounded-xl h-11" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
          </div>
          <DialogFooter><Button onClick={handleAddPOF} className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 rounded-xl">Initialize Readiness Tracker</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          const gap = record.requiredAmount - record.currentBalance;
          const gapNGN = calculateTotalNGN(gap, record.currency);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-lg hover:-translate-y-1">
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
                  <span>Readiness Engine</span>
                  <span className="text-slate-900 dark:text-white">{getCurrencySymbol(record.currency)}{record.currentBalance.toLocaleString()} / {getCurrencySymbol(record.currency)}{record.requiredAmount.toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-primary h-full rounded-full transition-all duration-700" style={{ width: `${percent}%` }}></div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                   <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <p className="text-[8px] uppercase font-bold text-slate-400 mb-1">Gap in Naira (₦)</p>
                      <p className="text-xs font-bold text-red-500">₦{gapNGN.toLocaleString()}</p>
                   </div>
                   <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                      <p className="text-[8px] uppercase font-bold text-slate-400 mb-1">Maturity Status</p>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {record.maturityDate ? format(record.maturityDate.toDate(), 'MMM d') : 'Date TBD'}
                      </p>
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

function AnalyticsView() {
  const { isAdmin, isFinance, profile } = useAuth();
  const [data, setData] = useState({ 
    total: 0, 
    distribution: [] as any[], 
    sourceData: [] as any[], 
    moneyInPipeline: 0,
    funnel: [] as any[],
    revenueProjection: 0,
    counselorPerf: [] as any[]
  });

  const COLORS = ['#2463eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  useEffect(() => {
    let q;
    if (isAdmin || isFinance) {
      q = collection(db, "students");
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student).filter(s => !s.isArchived);
      
      const funnel = [
        { name: 'Prospects', value: students.filter(s => s.status === 'Prospect').length },
        { name: 'Applied', value: students.filter(s => s.status === 'Applied').length },
        { name: 'Visa Issued', value: students.filter(s => s.status === 'Visa').length },
        { name: 'Travelled', value: students.filter(s => s.status === 'Travelled').length }
      ];

      const countries = students.reduce((acc: any, s) => {
        acc[s.country] = (acc[s.country] || 0) + 1;
        return acc;
      }, {});
      const distribution = Object.entries(countries).map(([name, count]) => ({ name, value: count }));

      const sources = students.reduce((acc: any, s) => {
        const src = s.source || 'Unknown';
        acc[src] = (acc[src] || 0) + 1;
        return acc;
      }, {});
      const sourceData = Object.entries(sources).map(([name, count]) => ({ name, count }));

      const projection = (funnel[1].value * 50000) + (funnel[2].value * 150000) + (funnel[3].value * 200000);

      let counselorPerf: any[] = [];
      if (isAdmin || isFinance) {
        const counts = students.reduce((acc: any, s) => {
          const name = s.counselorName || 'Unknown';
          acc[name] = (acc[name] || 0) + 1;
          return acc;
        }, {});
        counselorPerf = Object.entries(counts).map(([name, count]) => ({ name, count }));
      }

      setData({
        total: students.length,
        distribution,
        sourceData,
        moneyInPipeline: projection,
        funnel,
        revenueProjection: projection,
        counselorPerf
      });
    });

    return () => unsubscribe();
  }, [isAdmin, isFinance, profile]);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Lead Portfolio" value={data.total} icon={<Users className="w-6 h-6" />} color="bg-white dark:bg-slate-900" />
        {(isAdmin || isFinance) && <MetricCard title="Revenue Projection" value={`₦${(data.revenueProjection / 1000000).toFixed(1)}M`} icon={<TrendingUp className="w-6 h-6 text-emerald-600" />} color="bg-white dark:bg-slate-900" />}
        <MetricCard title="Avg Conversion" value="24%" icon={<Target className="w-6 h-6 text-primary" />} color="bg-white dark:bg-slate-900" subValue="Target: 30%" />
        <MetricCard title="Active Campaigns" value={data.sourceData.length} icon={<Zap className="w-6 h-6 text-amber-600" />} color="bg-white dark:bg-slate-900" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-base flex items-center gap-2"><LineChart className="w-5 h-5 text-primary" /> Conversion Funnel</CardTitle>
            <CardDescription>Visualizing the drop-off from Prospect to Travelled.</CardDescription>
          </CardHeader>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.funnel} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'bold' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#2463eb" radius={[0, 8, 8, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-base flex items-center gap-2"><PieChartIcon className="w-5 h-5 text-emerald-600" /> Lead Sources</CardTitle>
          </CardHeader>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.sourceData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="count">
                  {data.sourceData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) {
  const { profile, isAdmin, isSuperAdmin, theme, setTheme } = useAuth();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  
  const [profileForm, setProfileForm] = useState({
    name: profile?.name || "",
    phoneNumber: profile?.phoneNumber || "",
    photoURL: profile?.photoURL || "",
    notifications: {
      email: profile?.notifications?.email ?? true,
      inApp: profile?.notifications?.inApp ?? true,
    }
  });

  useEffect(() => {
    if (isAdmin) {
      const configRef = doc(db, "config", "meta_config");
      getDoc(configRef).then(snap => {
        if (snap.exists()) setConfig(snap.data() as AppConfig);
      });

      const logsQ = query(collection(db, "logs"), orderBy("timestamp", "desc"), where("timestamp", ">", Timestamp.fromDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))));
      onSnapshot(logsQ, (snap) => {
        setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })) as any);
      });
    }
  }, [isAdmin]);

  const handleSaveProfile = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "users", profile.uid), profileForm);
      toast({ title: "Profile Synchronized" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Sync Failed", description: e.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateConfig = async (updatedConfig: Partial<AppConfig>) => {
    if (!isAdmin) return;
    const configRef = doc(db, "config", "meta_config");
    await setDoc(configRef, updatedConfig, { merge: true });
    toast({ title: "System Constants Updated" });
  };

  return (
    <div className="max-w-5xl mx-auto animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight uppercase">Settings & Terminal</h2>
          <p className="text-slate-500 font-medium">Manage your profile, theme, and agency configurations.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="destructive" onClick={handleLogout} className="rounded-xl gap-2 font-bold uppercase text-xs h-11">
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl h-14 w-fit">
          <TabsTrigger value="profile" className="rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary data-[state=active]:shadow-sm">Profile</TabsTrigger>
          <TabsTrigger value="display" className="rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary">Display</TabsTrigger>
          {isAdmin && (
            <>
              <TabsTrigger value="system" className="rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary">System</TabsTrigger>
              <TabsTrigger value="logs" className="rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary">Audit Logs</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <CardHeader><CardTitle className="text-lg">Personnel Identity</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs uppercase font-bold text-slate-500">Full Display Name</Label>
                  <Input value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="rounded-xl h-11 bg-slate-50 dark:bg-slate-800" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs uppercase font-bold text-slate-500">Contact Number</Label>
                  <Input value={profileForm.phoneNumber} onChange={e => setProfileForm({...profileForm, phoneNumber: e.target.value})} className="rounded-xl h-11 bg-slate-50 dark:bg-slate-800" />
                </div>
              </div>
              <Button onClick={handleSaveProfile} disabled={isSaving} className="w-full h-12 font-bold uppercase text-xs rounded-xl bg-primary hover:bg-primary/90">
                {isSaving ? "Saving..." : "Synchronize Profile"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="space-y-6">
          <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <CardHeader>
              <CardTitle className="text-lg">Terminal Appearance</CardTitle>
              <CardDescription>Customize the look and feel of your ERP terminal.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={() => setTheme('light')}
                className={cn("p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3", theme === 'light' ? "border-primary bg-primary/5" : "border-slate-100 dark:border-slate-800")}
              >
                <Sun className="w-8 h-8 text-amber-500" />
                <span className="font-bold uppercase text-xs">Standard Light</span>
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={cn("p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3", theme === 'dark' ? "border-primary bg-primary/5" : "border-slate-100 dark:border-slate-800")}
              >
                <Moon className="w-8 h-8 text-blue-500" />
                <span className="font-bold uppercase text-xs">Modern Dark</span>
              </button>
              <button 
                onClick={() => setTheme('amoled')}
                className={cn("p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3", theme === 'amoled' ? "border-primary bg-primary/5" : "border-slate-100 dark:border-slate-800")}
              >
                <div className="w-8 h-8 bg-black rounded-full border border-slate-700" />
                <span className="font-bold uppercase text-xs">Pure AMOLED</span>
              </button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="rounded-2xl p-6 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-base font-bold uppercase">Exchange Rates</CardTitle>
                </CardHeader>
                <CardContent className="px-0 space-y-4">
                  {['USD', 'GBP', 'CAD', 'EUR'].map(curr => (
                    <div key={curr} className="flex items-center justify-between">
                      <Label className="font-bold text-xs">{curr} (₦)</Label>
                      <Input 
                        type="number" 
                        className="w-32 h-9 rounded-lg" 
                        value={config?.exchangeRates?.[curr as keyof AppConfig['exchangeRates']] || 0} 
                        onChange={e => handleUpdateConfig({ exchangeRates: { ...config?.exchangeRates, [curr]: Number(e.target.value) } as any })}
                      />
                    </div>
                  ))}
                </CardContent>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
           <Card className="rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm bg-white dark:bg-slate-900">
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                <TableRow>
                  <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Action</TableHead>
                  <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Personnel</TableHead>
                  <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Context</TableHead>
                  <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <TableCell className="px-6 py-4">
                       <Badge variant="outline" className="text-[10px] uppercase font-bold border-primary/20 text-primary">{log.action}</Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                       <p className="text-sm font-bold text-slate-900 dark:text-white">{log.userName}</p>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                       <p className="text-xs text-slate-500 italic max-w-xs truncate">{log.details || 'System event recorded'}</p>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                       <p className="text-xs font-medium text-slate-400">{format(log.timestamp.toDate(), 'MMM d, HH:mm')}</p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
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
