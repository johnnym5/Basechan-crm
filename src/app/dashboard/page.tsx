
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
  writeBatch,
  limit
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { Student, POFRecord, POFStatus, StudentStatus, UserProfile, InteractionLog, AppConfig, AuditLog, UserRole, UserPermissions, PartnerSchool, SchoolProgramme } from "@/lib/types";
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
  UserPlus,
  Users2,
  FileSpreadsheet,
  CheckSquare,
  Square,
  ArrowRight,
  Copy,
  Table as TableIcon,
  Eye,
  Lock,
  UserCheck,
  UserMinus,
  Building2,
  Check,
  Activity,
  School,
  Database,
  X
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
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
  DialogFooter,
  DialogDescription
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
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, differenceInDays, subMonths, isAfter, startOfQuarter } from "date-fns";
import * as XLSX from 'xlsx';

// Fuzzy header mapping for intelligent asset scanning
const FUZZY_HEADER_MAP: Record<string, string[]> = {
  name: ["name", "full name", "student name", "student", "candidate", "full_name", "first name", "names"],
  email: ["email", "e-mail", "email address", "email_address", "contact email"],
  country: ["country", "destination", "target country", "country of interest", "target_country", "location"],
  course: ["course", "program", "programme", "course of interest", "intended course", "intended_course", "study"],
  cgpa: ["cgpa", "gpa", "grade", "academic grade", "academic_grade", "result"],
  source: ["source", "lead source", "how did you hear", "channel", "lead_source"],
  phoneNumber: ["phone", "number", "mobile", "contact", "phone number", "phone_number", "whatsapp"],
  notes: ["notes", "remarks", "comment", "details", "additional info", "description"]
};

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin, isSuperAdmin, isFinance, isCounselor, isStudent } = useAuth();
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isAddPOFOpen, setIsAddPOFOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (!isAdmin) return;
    
    // Simplified query for Spark Plan compatibility
    const q = query(collection(db, "notifications"), where("status", "==", "unread"), limit(20));
    const unsubscribeNotifications = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      const sorted = data.sort((a: any, b: any) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
      setNotifications(sorted);
    });

    const counselQ = query(collection(db, "users"), where("role", "==", "counselor"));
    const unsubscribeCounselors = onSnapshot(counselQ, (snap) => {
      setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });

    return () => { unsubscribeNotifications(); unsubscribeCounselors(); };
  }, [isAdmin]);

  const handleLogout = () => {
    signOut(auth);
  };

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  const handleNotificationAction = async (notifId: string, userId: string, newRole: UserRole, counselorId?: string) => {
    const userRef = doc(db, "users", userId);
    const updatePayload: any = {
      role: newRole,
      isAdmin: newRole === 'admin' || newRole === 'superadmin',
      isCounselor: newRole === 'counselor',
      isStudent: newRole === 'student',
      isFinance: newRole === 'finance',
      isSuperAdmin: newRole === 'superadmin'
    };

    await updateDoc(userRef, updatePayload);

    if (newRole === 'student') {
      const uSnap = await getDoc(userRef);
      const userData = uSnap.data();
      const q = query(collection(db, "students"), where("email", "==", userData?.email));
      const sSnap = await getDocs(q);
      
      if (sSnap.empty) {
        const counselor = counselors.find(c => c.uid === (counselorId || ''));
        await addDoc(collection(db, "students"), {
          name: userData?.name || 'New Student',
          email: userData?.email || '',
          status: 'Prospect',
          country: 'TBD',
          counselorId: counselorId || '',
          counselorName: counselor?.name || 'Unassigned',
          lastContacted: Timestamp.now(),
          isArchived: false,
          timeline: [{
            id: 'init',
            type: 'Note',
            content: 'Student onboarded via admin notification.',
            staffName: profile?.name || 'System',
            createdAt: Timestamp.now()
          }]
        });
      }
    }

    await updateDoc(doc(db, "notifications", notifId), { status: 'read' });
    toast({ title: "Personnel Onboarded", description: `User role updated to ${newRole}.` });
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
            {activeTab === 'admin' && <ShieldCheck className="w-6 h-6" />}
            {activeTab === 'settings' && <Settings className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {activeTab === 'overview' ? 'BSIhub Overview' : 
               activeTab === 'pof' ? 'Financial Hub' : 
               activeTab === 'reports' ? 'Data Intelligence' : 
               activeTab === 'settings' ? 'Personnel Profile' :
               activeTab.toUpperCase()}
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
            <Popover>
              <PopoverTrigger asChild>
                <button className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-primary transition-colors relative">
                  <Bell className="w-5 h-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0 rounded-2xl overflow-hidden" align="end">
                <div className="p-4 bg-primary text-white">
                  <h4 className="text-sm font-bold uppercase tracking-widest">Notification Hub</h4>
                  <p className="text-[10px] opacity-70 uppercase font-medium">{notifications.length} Pending Actions</p>
                </div>
                <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs font-medium italic">No new personnel notifications.</div>
                  ) : (
                    notifications.map((notif) => (
                      <div key={notif.id} className="p-4 bg-white dark:bg-slate-900 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-[10px]">
                            {getInitials(notif.userName)}
                          </div>
                          <div className="flex-1">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{notif.userName}</p>
                            <p className="text-[10px] text-slate-500">Joined via terminal signup</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <Button 
                             onClick={() => handleNotificationAction(notif.id, notif.userId, 'counselor')} 
                             size="sm" variant="outline" className="text-[9px] font-bold h-7 rounded-lg"
                           >
                             Counsellor
                           </Button>
                           <Button 
                             onClick={() => handleNotificationAction(notif.id, notif.userId, 'admin')} 
                             size="sm" variant="outline" className="text-[9px] font-bold h-7 rounded-lg"
                           >
                             Admin
                           </Button>
                        </div>
                        <div className="pt-2 border-t border-slate-50 dark:border-slate-800">
                          <p className="text-[8px] font-black uppercase text-slate-400 mb-2">Promote to Student & Assign:</p>
                          <Select onValueChange={(v) => handleNotificationAction(notif.id, notif.userId, 'student', v)}>
                             <SelectTrigger className="h-8 text-[9px] font-bold uppercase rounded-lg">
                               <SelectValue placeholder="Select Counselor" />
                             </SelectTrigger>
                             <SelectContent>
                               {counselors.map(c => (
                                 <SelectItem key={c.uid} value={c.uid} className="text-xs">{c.name}</SelectItem>
                               ))}
                             </SelectContent>
                          </Select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold border-2 border-white shadow-sm hover:scale-105 transition-transform shrink-0">
                  {getInitials(profile?.name || 'User')}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {profile?.name}
                  <p className="text-[10px] text-slate-500 uppercase font-bold">{profile?.role}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setActiveTab('settings')}>
                  <Settings className="w-4 h-4 mr-2" /> Profile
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
          {activeTab === "reports" && <IntelligenceView />}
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
          <button onClick={() => setActiveTab("admin")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "admin" ? "text-primary scale-105" : "text-slate-400")}>
            <ShieldCheck className="w-6 h-6" />
            <p className="text-[10px] font-bold uppercase tracking-tighter">Admin</p>
          </button>
        )}
        <button onClick={() => setActiveTab("settings")} className={cn("flex flex-1 flex-col items-center gap-1 transition-all", activeTab === "settings" ? "text-primary scale-105" : "text-slate-400")}>
          <Settings className="w-6 h-6" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Profile</p>
        </button>
      </nav>
    </div>
  );
}

function OverviewView() {
  const { isAdmin, isStudent, profile } = useAuth();
  const { setActiveTab } = useTab();
  const { toast } = useToast();
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    staleLeads: 0,
    totalPof: 0
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [pendingUsers, setPendingUsers] = useState<UserProfile[]>([]);
  
  const quarterlyData = [
    { name: 'Q1', students: 45, revenue: 1200000 },
    { name: 'Q2', students: 72, revenue: 2400000 },
    { name: 'Q3', students: 110, revenue: 3800000 },
    { name: 'Q4', students: 156, revenue: 5200000 },
  ];

  const [availableSchools, setAvailableSchools] = useState<PartnerSchool[]>([]);

  useEffect(() => {
    let q;
    if (isAdmin || profile?.permissions?.canViewAllData) {
      q = collection(db, "students");
    } else if (isStudent) {
      q = query(collection(db, "students"), where("email", "==", profile?.email || ''));
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }
        
    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived);
      setStudents(data);
      const now = new Date();
      const staleCount = data.filter(s => {
        const lastDate = s.lastContacted?.toDate() || now;
        return differenceInDays(now, lastDate) >= 7;
      }).length;
      
      setMetrics(prev => ({
        ...prev,
        totalStudents: data.length,
        visaApproved: data.filter(s => s.status === 'Visa' || s.status === 'Travelled').length,
        staleLeads: staleCount
      }));
    });

    const schoolsQ = query(collection(db, "schools"), limit(4));
    const unsubscribeSchools = onSnapshot(schoolsQ, (snap) => {
      setAvailableSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });

    if (isAdmin) {
      const pendingQ = query(collection(db, "users"), where("role", "==", "user"), limit(5));
      const unsubscribePending = onSnapshot(pendingQ, (snap) => {
        setPendingUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
      });
      return () => { unsubscribeStudents(); unsubscribePending(); unsubscribeSchools(); };
    }

    const pofQ = collection(db, "pof_records");
    const unsubscribePof = onSnapshot(pofQ, (snap) => {
      setMetrics(prev => ({ ...prev, totalPof: snap.docs.length }));
    });

    return () => { unsubscribeStudents(); unsubscribePof(); unsubscribeSchools(); };
  }, [isAdmin, isStudent, profile]);

  const handleExportPerformance = () => {
    if (students.length === 0) {
      toast({ title: "No data available", description: "There are no students to export." });
      return;
    }
    const exportData = students.map(s => ({
      "Full Name": s.name,
      "Email": s.email,
      "Pipeline Status": s.status,
      "Target Country": s.country,
      "Intended Course": s.course || 'N/A',
      "Academic CGPA": s.cgpa || 'N/A',
      "Lead Source": s.source || 'N/A',
      "Last Activity": s.lastContacted ? format(s.lastContacted.toDate(), 'yyyy-MM-dd') : 'N/A'
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Performance_Data");
    XLSX.writeFile(wb, `BSIhub_Performance_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast({ title: "Performance Export Complete" });
  };

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="flex flex-col md:flex-row md:items-center gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner text-2xl font-black">
          {getInitials(profile?.name || 'S')}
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
        <MetricCard 
          title={isStudent ? "Trackers" : "Total Students"} 
          value={metrics.totalStudents} 
          icon={<Users className="w-6 h-6" />} 
          color="bg-primary text-white" 
          onClick={() => setActiveTab('students')}
        />
        <MetricCard 
          title="Visa Ready" 
          value={metrics.visaApproved} 
          icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />} 
          color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
          onClick={() => setActiveTab('students')}
        />
        {!isStudent && (
          <MetricCard 
            title="Stale Leads" 
            value={metrics.staleLeads} 
            icon={<Clock className="w-6 h-6 text-red-600" />} 
            color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
            subValue="7+ days" 
            onClick={() => setActiveTab('students')}
          />
        )}
        <MetricCard 
          title="POF Status" 
          value={metrics.totalPof} 
          icon={<Wallet className="w-6 h-6 text-amber-600" />} 
          color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" 
          onClick={() => setActiveTab('pof')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-3xl border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between p-8 border-b border-slate-50 dark:border-slate-800">
               <div>
                 <CardTitle className="text-base font-black uppercase tracking-widest text-slate-900 dark:text-white">Quarterly Performance</CardTitle>
                 <CardDescription className="text-[10px] uppercase font-bold tracking-tighter">Student Intake & Revenue Trends</CardDescription>
               </div>
               <BarChart3 className="w-5 h-5 text-primary opacity-50" />
            </CardHeader>
            <CardContent className="p-8">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={quarterlyData}>
                    <defs>
                      <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2463eb" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#2463eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} dx={-10} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }}
                      cursor={{ stroke: '#2463eb', strokeWidth: 2 }}
                    />
                    <Area type="monotone" dataKey="students" stroke="#2463eb" strokeWidth={4} fillOpacity={1} fill="url(#colorStudents)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <Card className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
                <CardHeader className="p-6 bg-slate-50 dark:bg-slate-800/50">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Partner School Network</h4>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                   {availableSchools.length === 0 ? (
                     <div className="text-center py-4 text-slate-400 text-[10px] font-bold uppercase">No Schools Registered</div>
                   ) : (
                     availableSchools.map((school, i) => (
                       <div key={i} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                               <Building2 className="w-4 h-4" />
                             </div>
                             <div>
                               <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{school.name}</p>
                               <p className="text-[9px] font-medium text-slate-400 uppercase tracking-widest">{school.country}</p>
                             </div>
                          </div>
                          <Badge variant="outline" className="text-[8px] font-bold">{school.programmes.length} Course Units</Badge>
                       </div>
                     ))
                   )}
                </CardContent>
             </Card>

             <Card className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
                <CardHeader className="p-6 bg-slate-50 dark:bg-slate-800/50">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Administrative Logs</h4>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div className="flex gap-4">
                       <div className="w-1 h-12 bg-emerald-500 rounded-full"></div>
                       <div>
                         <p className="text-xs font-bold text-slate-800 dark:text-slate-200">System Optimized</p>
                         <p className="text-[10px] text-slate-500 leading-relaxed">CRM data nodes successfully re-indexed for quarterly reports.</p>
                       </div>
                    </div>
                    <div className="flex gap-4">
                       <div className="w-1 h-12 bg-amber-500 rounded-full"></div>
                       <div>
                         <p className="text-xs font-bold text-slate-800 dark:text-slate-200">POF Threshold Alert</p>
                         <p className="text-[10px] text-slate-500 leading-relaxed">Exchange rates for GBP updated to ₦2,100. Check calculators.</p>
                       </div>
                    </div>
                  </div>
                </CardContent>
             </Card>
          </div>
        </div>

        <div className="space-y-8">
          {isAdmin && pendingUsers.length > 0 && (
            <Card className="rounded-3xl border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden animate-in slide-in-from-right duration-500">
               <CardHeader className="p-6 bg-primary text-white">
                  <h4 className="text-[10px] font-black uppercase tracking-widest">Pending Personnel</h4>
                  <p className="text-xs font-bold">New Registrations Awaiting Role</p>
               </CardHeader>
               <CardContent className="p-6 space-y-4">
                  {pendingUsers.map(u => (
                    <div key={u.id} className="flex items-center justify-between group">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-secondary flex items-center justify-center text-primary font-bold text-xs">
                            {getInitials(u.name)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 dark:text-white">{u.name}</p>
                            <p className="text-[9px] text-slate-400 truncate w-32">{u.email}</p>
                          </div>
                       </div>
                       <Button size="icon" variant="ghost" className="rounded-xl hover:bg-primary/10 hover:text-primary transition-all" onClick={() => setActiveTab('admin')}>
                         <ArrowRight className="w-4 h-4" />
                       </Button>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest border-slate-200 hover:bg-slate-50" onClick={() => setActiveTab('admin')}>
                    View All Directory
                  </Button>
               </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-4">
             <Button variant="outline" onClick={() => setActiveTab('reports')} className="h-16 justify-start gap-4 text-slate-600 dark:text-slate-300 border-none shadow-sm bg-white dark:bg-slate-900 rounded-2xl px-6 hover:scale-105 transition-transform">
               <Mail className="w-5 h-5 text-primary" />
               <div className="text-left">
                 <p className="text-xs font-bold uppercase leading-none">Campaigns</p>
                 <p className="text-[10px] text-slate-400 mt-1">Bulk Messaging</p>
               </div>
             </Button>
             <Button variant="outline" onClick={handleExportPerformance} className="h-16 justify-start gap-4 text-slate-600 dark:text-slate-300 border-none shadow-sm bg-white dark:bg-slate-900 rounded-2xl px-6 hover:scale-105 transition-transform">
               <Download className="w-5 h-5 text-emerald-600" />
               <div className="text-left">
                 <p className="text-xs font-bold uppercase leading-none">Intelligence</p>
                 <p className="text-[10px] text-slate-400 mt-1">Export Performance</p>
               </div>
             </Button>
          </div>

          <Card className="rounded-3xl border-none shadow-xl bg-slate-950 text-white p-8">
             <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-primary flex items-center justify-center shadow-2xl">
                   <Zap className="w-8 h-8 text-secondary" />
                </div>
                <h4 className="text-xl font-black uppercase tracking-tight">System Terminal 2.5</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                  Deep integration of scholarship nodes and counselor terminals finalized. 
                </p>
                <div className="pt-4 flex gap-2 w-full">
                   <div className="flex-1 p-3 bg-white/5 rounded-2xl border border-white/10">
                     <p className="text-[8px] font-black text-slate-400 uppercase">Latency</p>
                     <p className="text-sm font-bold">14ms</p>
                   </div>
                   <div className="flex-1 p-3 bg-white/5 rounded-2xl border border-white/10">
                     <p className="text-[8px] font-black text-slate-400 uppercase">Uptime</p>
                     <p className="text-sm font-bold">99.9%</p>
                   </div>
                </div>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function IntelligenceView() {
  const { isAdmin, isFinance, profile } = useAuth();
  const { toast } = useToast();
  const [importWorkbook, setImportWorkbook] = useState<Record<string, { data: any[], headers: string[], mappings: Record<string, string> }> | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const workbookData: Record<string, { data: any[], headers: string[], mappings: Record<string, string> }> = {};

        wb.SheetNames.forEach(sheetName => {
          const ws = wb.Sheets[sheetName];
          const rawData = XLSX.utils.sheet_to_json(ws);
          if (rawData.length > 0) {
            const headers = Object.keys(rawData[0] as object);
            const mappings: Record<string, string> = {};

            headers.forEach(h => {
              const lowerH = h.toLowerCase().trim();
              for (const [key, variants] of Object.entries(FUZZY_HEADER_MAP)) {
                if (variants.some(v => lowerH.includes(v))) {
                  mappings[h] = key;
                  break;
                }
              }
            });

            workbookData[sheetName] = { data: rawData, headers, mappings };
          }
        });

        setImportWorkbook(workbookData);
        toast({ title: "Scanner Active", description: "Fuzzy matching applied to all sheets." });
      } catch (err: any) {
        toast({ variant: "destructive", title: "Parsing Error", description: err.message });
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleImportSheet = async (sheetName: string) => {
    if (!importWorkbook || !importWorkbook[sheetName]) return;
    const { data: rawData, mappings } = importWorkbook[sheetName];
    
    const batch = writeBatch(db);
    rawData.forEach((row) => {
      const newDocRef = doc(collection(db, "students"));
      const studentData: any = {
        name: "Imported Student",
        email: "",
        country: "Unknown",
        status: "Prospect",
        lastContacted: Timestamp.now(),
        counselorId: profile?.uid || "imported",
        counselorName: profile?.name || "System",
        isArchived: false,
        timeline: [{
          id: 'import',
          type: 'Note',
          content: `Data merged from intelligence asset: ${sheetName}`,
          staffName: profile?.name || 'System',
          createdAt: Timestamp.now()
        }]
      };

      Object.entries(row).forEach(([rawHeader, value]) => {
        const mappedKey = mappings[rawHeader];
        if (mappedKey) studentData[mappedKey] = value;
      });

      batch.set(newDocRef, studentData);
    });

    await batch.commit();
    toast({ title: "Asset Merged", description: `${rawData.length} records processed.` });
    
    const updated = { ...importWorkbook };
    delete updated[sheetName];
    setImportWorkbook(Object.keys(updated).length > 0 ? updated : null);
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h3 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Intelligence Terminal</h3>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">Advanced Asset Scanning & Mapping</p>
        </div>
        <div className="flex items-center gap-3">
           <Input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileChange} className="hidden" id="intelligence-upload" />
           <Button onClick={() => document.getElementById('intelligence-upload')?.click()} className="h-12 bg-primary rounded-xl font-bold uppercase tracking-widest text-[10px] gap-2 px-6">
             <Upload className="w-4 h-4" /> Load Intelligence Asset
           </Button>
        </div>
      </div>

      {!importWorkbook ? (
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-slate-900 py-24 flex flex-col items-center justify-center text-center">
           <div className="w-24 h-24 rounded-[2rem] bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-8 border border-slate-100 dark:border-slate-800 shadow-inner">
             <FileSpreadsheet className="w-12 h-12 text-slate-300" />
           </div>
           <h4 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white mb-2">No Active Asset</h4>
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-xs leading-relaxed">
             Import a spreadsheet to begin deep scanning for student data, results, and financial patterns.
           </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Object.entries(importWorkbook).map(([name, sheet]) => (
            <Card key={name} className="bg-white dark:bg-slate-900 rounded-[2rem] border-none shadow-xl overflow-hidden group">
               <div className="p-8 space-y-6">
                  <div className="flex justify-between items-start">
                     <div className="space-y-1">
                        <Badge className="bg-primary/5 text-primary border-primary/20 text-[8px] uppercase font-black px-2 mb-2">ASSET NODE</Badge>
                        <h4 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white truncate w-48">{name}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{sheet.data.length} Total Records</p>
                     </div>
                     <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-300">
                       <Database className="w-6 h-6" />
                     </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-800">
                     <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Mapping Intelligence</p>
                     <div className="flex flex-wrap gap-1.5">
                        {Object.values(sheet.mappings).map((m, i) => (
                          <Badge key={i} variant="secondary" className="text-[8px] uppercase font-bold py-0">{m}</Badge>
                        ))}
                     </div>
                  </div>

                  <Button onClick={() => handleImportSheet(name)} className="w-full h-14 bg-slate-950 dark:bg-black hover:bg-primary transition-all rounded-2xl font-black uppercase tracking-widest text-[10px] gap-3">
                    Process Asset <ArrowRight className="w-4 h-4" />
                  </Button>
               </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminCenterView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [directoryFilter, setDirectoryFilter] = useState<'all' | 'active' | 'inactive' | 'staff' | 'students'>('active');
  const [isAccessDialogOpen, setIsAccessDialogOpen] = useState(false);
  const [isAddSchoolOpen, setIsAddSchoolOpen] = useState(false);
  const [isEditSchoolOpen, setIsEditSchoolOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedSchool, setSelectedSchool] = useState<PartnerSchool | null>(null);
  const [newSchool, setNewSchool] = useState({ name: '', country: '', programmes: '' });
  const [editSchoolForm, setEditSchoolForm] = useState<Partial<PartnerSchool>>({});
  const { toast } = useToast();
  const { profile, isSuperAdmin } = useAuth();

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsubscribeUsers = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any);
    });

    const studentsQ = collection(db, "students");
    const unsubscribeStudents = onSnapshot(studentsQ, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)));
    });

    const schoolsQ = query(collection(db, "schools"), orderBy("name", "asc"));
    const unsubscribeSchools = onSnapshot(schoolsQ, (snap) => {
      setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });

    return () => { unsubscribeUsers(); unsubscribeStudents(); unsubscribeSchools(); };
  }, []);

  const handleAddSchool = async () => {
    if (!newSchool.name || !newSchool.country) return;
    const initialProgrammes: SchoolProgramme[] = newSchool.programmes.split(',').map(p => ({
      name: p.trim(),
      status: 'Available'
    })).filter(p => p.name.length > 0);

    await addDoc(collection(db, "schools"), {
      name: newSchool.name,
      country: newSchool.country,
      programmes: initialProgrammes,
      intakeStatus: 'Open',
      lastUpdated: Timestamp.now()
    });
    setIsAddSchoolOpen(false);
    setNewSchool({ name: '', country: '', programmes: '' });
    toast({ title: "Institution Registered" });
  };

  const handleEditSchool = (school: PartnerSchool) => {
    setSelectedSchool(school);
    setEditSchoolForm({ ...school });
    setIsEditSchoolOpen(true);
  };

  const handleUpdateSchool = async () => {
    if (!selectedSchool || !editSchoolForm.name) return;
    await updateDoc(doc(db, "schools", selectedSchool.id), {
      ...editSchoolForm,
      lastUpdated: Timestamp.now()
    });
    setIsEditSchoolOpen(false);
    toast({ title: "Institutional Node Updated" });
  };

  const handleDeleteSchool = async (schoolId: string) => {
    if (!confirm("Permanently disconnect this institutional node?")) return;
    await deleteDoc(doc(db, "schools", schoolId));
    toast({ title: "Node Terminated", variant: "destructive" });
  };

  const handleRoleUpdate = async (u: UserProfile, newRole: UserRole) => {
    const userRef = doc(db, "users", u.uid);
    const updatePayload: any = {
      role: newRole,
      isAdmin: newRole === 'admin' || newRole === 'superadmin',
      isCounselor: newRole === 'counselor',
      isStudent: newRole === 'student',
      isFinance: newRole === 'finance',
      isSuperAdmin: newRole === 'superadmin'
    };

    await updateDoc(userRef, updatePayload);
    toast({ title: "Permissions Synchronized" });
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const isActive = u.lastActive ? differenceInDays(new Date(), u.lastActive.toDate()) <= 7 : false;
      
      switch (directoryFilter) {
        case 'active':
          return isActive && u.isActive !== false;
        case 'inactive':
          return !isActive || u.isActive === false;
        case 'students':
          return u.role === 'student';
        case 'staff':
          return ['admin', 'superadmin', 'counselor', 'finance'].includes(u.role);
        default:
          return true;
      }
    });
  }, [users, directoryFilter]);

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <div className="space-y-10 animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Admin Command Center</h3>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">Personnel & Institutional Oversight</p>
        </div>
        <div className="flex gap-2">
           <Button onClick={() => setIsAddSchoolOpen(true)} className="h-11 rounded-xl font-bold uppercase tracking-widest text-[9px] bg-primary gap-2">
             <School className="w-4 h-4" /> Add Partner Institution
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Directory" 
          value={users.length} 
          icon={<Users2 className="w-5 h-5" />} 
          color={directoryFilter === 'all' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} 
          onClick={() => setDirectoryFilter('all')}
        />
        <MetricCard 
          title="Active Personnel" 
          value={users.filter(u => u.lastActive && differenceInDays(new Date(), u.lastActive.toDate()) <= 7).length} 
          icon={<Activity className="w-5 h-5 text-emerald-500" />} 
          color={directoryFilter === 'active' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} 
          onClick={() => setDirectoryFilter('active')}
        />
        <MetricCard 
          title="Student Assets" 
          value={users.filter(u => u.role === 'student').length} 
          icon={<GraduationCap className="w-5 h-5 text-primary" />} 
          color={directoryFilter === 'students' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} 
          onClick={() => setDirectoryFilter('students')}
        />
        <MetricCard 
          title="Offline Nodes" 
          value={users.filter(u => !u.lastActive || differenceInDays(new Date(), u.lastActive.toDate()) > 7).length} 
          icon={<XCircle className="w-5 h-5 text-red-500" />} 
          color={directoryFilter === 'inactive' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} 
          onClick={() => setDirectoryFilter('inactive')}
        />
      </div>

      <Tabs defaultValue="personnel" className="space-y-8">
         <TabsList className="bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-2xl h-16 w-full md:w-fit overflow-x-auto justify-start border border-slate-200 dark:border-slate-800">
           <TabsTrigger value="personnel" className="rounded-xl px-10 h-12 text-[10px] font-black uppercase tracking-[0.2em] data-[state=active]:bg-white data-[state=active]:text-primary shadow-sm transition-all">Personnel Terminal</TabsTrigger>
           <TabsTrigger value="institutions" className="rounded-xl px-10 h-12 text-[10px] font-black uppercase tracking-[0.2em] data-[state=active]:bg-white data-[state=active]:text-primary shadow-sm transition-all">Institutional Nodes</TabsTrigger>
         </TabsList>

         <TabsContent value="personnel" className="mt-0">
            <Card className="rounded-[2rem] border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden">
               <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Security Directory ({directoryFilter.toUpperCase()})</h4>
                  <div className="flex gap-2">
                    <Button 
                      variant={directoryFilter === 'staff' ? 'default' : 'outline'} 
                      size="sm" 
                      onClick={() => setDirectoryFilter('staff')}
                      className="h-9 rounded-xl text-[9px] font-black uppercase tracking-widest"
                    >
                      Staff Only
                    </Button>
                    <Button 
                      variant={directoryFilter === 'all' ? 'default' : 'outline'} 
                      size="sm" 
                      onClick={() => setDirectoryFilter('all')}
                      className="h-9 rounded-xl text-[9px] font-black uppercase tracking-widest"
                    >
                      Reset Filter
                    </Button>
                  </div>
               </div>
               <Table>
                 <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                    <TableRow>
                      <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">User Details</TableHead>
                      <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Assignment / Role</TableHead>
                      <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={3} className="h-32 text-center text-slate-400 italic text-xs">No users matching current filter.</TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map(u => (
                        <TableRow key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                          <TableCell className="px-8 py-6">
                             <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                                  {getInitials(u.name)}
                                </div>
                                <div>
                                   <p className="text-base font-bold text-slate-900 dark:text-white">{u.name}</p>
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{u.email}</p>
                                </div>
                             </div>
                          </TableCell>
                          <TableCell className="px-8 py-6">
                             <Select value={u.role} onValueChange={(v: UserRole) => handleRoleUpdate(u, v)}>
                               <SelectTrigger className="w-[180px] h-10 rounded-xl border-slate-100 font-black text-[9px] uppercase tracking-widest">
                                 <SelectValue />
                               </SelectTrigger>
                               <SelectContent>
                                 <SelectItem value="user">USER NODE</SelectItem>
                                 <SelectItem value="student">STUDENT PROXY</SelectItem>
                                 <SelectItem value="counselor">COUNSELOR TERMINAL</SelectItem>
                                 <SelectItem value="finance">FINANCE HUB</SelectItem>
                                 <SelectItem value="admin">ADMIN LEVEL</SelectItem>
                                 {isSuperAdmin && <SelectItem value="superadmin">SUPER ADMIN</SelectItem>}
                               </SelectContent>
                             </Select>
                          </TableCell>
                          <TableCell className="px-8 py-6 text-right">
                             <Button variant="outline" size="sm" onClick={() => { setSelectedUser(u); setIsAccessDialogOpen(true); }} className="h-10 rounded-xl font-black uppercase text-[9px] tracking-widest px-6 border-slate-100">
                               <Lock className="w-3.5 h-3.5 mr-2" /> Permissions
                             </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                 </TableBody>
               </Table>
            </Card>
         </TabsContent>

         <TabsContent value="institutions" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
               {schools.map(school => (
                 <Card key={school.id} className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden group">
                    <div className="p-8 space-y-6">
                       <div className="flex justify-between items-start">
                          <div className="space-y-1">
                             <Badge className={cn("text-[8px] uppercase font-black px-2 mb-2", 
                                school.intakeStatus === 'Open' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : 
                                school.intakeStatus === 'Closed' ? "bg-red-50 text-red-600 border-red-100" :
                                "bg-amber-50 text-amber-600 border-amber-100"
                             )}>
                               INTAKE {school.intakeStatus === 'Open' ? 'ACCEPTING' : school.intakeStatus === 'Closed' ? 'NOT ACCEPTING' : 'LIMITED'}
                             </Badge>
                             <h4 className="text-xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">{school.name}</h4>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                               <Globe className="w-3 h-3" /> {school.country}
                             </p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-primary/10 text-slate-400 hover:text-primary" onClick={() => handleEditSchool(school)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500" onClick={() => handleDeleteSchool(school.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                       </div>
                       <div className="space-y-2 pt-4 border-t border-slate-50 dark:border-slate-800">
                          <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Active Programmes</p>
                          <div className="flex flex-wrap gap-1">
                             {school.programmes?.map((p, i) => (
                               <Badge key={i} variant="outline" className={cn("text-[8px] font-bold py-0", p.status === 'Available' ? 'border-emerald-200 text-emerald-600' : p.status === 'Unavailable' ? 'border-red-200 text-red-600' : 'border-slate-200 text-slate-400 opacity-50')}>
                                 {p.name}
                               </Badge>
                             ))}
                          </div>
                       </div>
                    </div>
                 </Card>
               ))}
            </div>
         </TabsContent>
      </Tabs>

      {/* Edit School Dialog */}
      <Dialog open={isEditSchoolOpen} onOpenChange={setIsEditSchoolOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-[2.5rem] p-10 max-h-[85vh] overflow-y-auto">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Institutional Parameters</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Updating operational metadata for {selectedSchool?.name}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">School Identity</Label>
                <Input value={editSchoolForm.name} onChange={e => setEditSchoolForm({...editSchoolForm, name: e.target.value})} className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Territory</Label>
                <Input value={editSchoolForm.country} onChange={e => setEditSchoolForm({...editSchoolForm, country: e.target.value})} className="h-12 rounded-xl" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Intake Protocol</Label>
              <Select value={editSchoolForm.intakeStatus} onValueChange={(v: any) => setEditSchoolForm({...editSchoolForm, intakeStatus: v})}>
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Open">ACCEPTING NEW INTAKES</SelectItem>
                  <SelectItem value="Closed">NOT ACCEPTING</SelectItem>
                  <SelectItem value="Limited">LIMITED CAPACITY</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-slate-100">
               <div className="flex justify-between items-center">
                 <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Programme Directory</Label>
                 <Button variant="outline" size="sm" className="h-8 text-[9px] font-black uppercase rounded-lg" onClick={() => {
                   const newProgs = [...(editSchoolForm.programmes || []), { name: 'New Programme', status: 'Available' as const }];
                   setEditSchoolForm({...editSchoolForm, programmes: newProgs});
                 }}>
                   <Plus className="w-3 h-3 mr-1" /> Add Course
                 </Button>
               </div>
               <div className="space-y-2">
                  {editSchoolForm.programmes?.map((prog, idx) => (
                    <div key={idx} className="flex gap-2 items-center p-3 bg-slate-50 rounded-xl">
                       <Input 
                        value={prog.name} 
                        onChange={e => {
                          const updated = [...(editSchoolForm.programmes || [])];
                          updated[idx].name = e.target.value;
                          setEditSchoolForm({...editSchoolForm, programmes: updated});
                        }}
                        className="h-9 rounded-lg text-xs font-bold bg-white border-none" 
                       />
                       <Select 
                        value={prog.status} 
                        onValueChange={(v: any) => {
                          const updated = [...(editSchoolForm.programmes || [])];
                          updated[idx].status = v;
                          setEditSchoolForm({...editSchoolForm, programmes: updated});
                        }}
                       >
                         <SelectTrigger className="w-[120px] h-9 text-[9px] font-black uppercase bg-white border-none rounded-lg">
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="Available">AVAILABLE</SelectItem>
                           <SelectItem value="Unavailable">UNAVAILABLE</SelectItem>
                           <SelectItem value="Inactive">INACTIVE</SelectItem>
                         </SelectContent>
                       </Select>
                       <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-red-400 hover:text-red-500 hover:bg-red-50" onClick={() => {
                         const updated = editSchoolForm.programmes?.filter((_, i) => i !== idx);
                         setEditSchoolForm({...editSchoolForm, programmes: updated});
                       }}>
                         <X className="w-4 h-4" />
                       </Button>
                    </div>
                  ))}
               </div>
            </div>
          </div>
          <DialogFooter className="mt-10">
            <Button onClick={handleUpdateSchool} className="w-full h-14 bg-primary rounded-2xl font-black uppercase tracking-widest text-[10px]">Synchronize Institutional Data</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Access Permissions Dialog */}
      <Dialog open={isAccessDialogOpen} onOpenChange={setIsAccessDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] p-10">
          <DialogHeader className="mb-8">
            <div className="flex items-center gap-4">
               <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary font-black">
                 {getInitials(selectedUser?.name)}
               </div>
               <div>
                  <DialogTitle className="text-2xl font-black uppercase tracking-tight">Security Constraints</DialogTitle>
                  <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Terminal Permissions Node: {selectedUser?.name}</DialogDescription>
               </div>
            </div>
          </DialogHeader>
          <div className="space-y-6">
             <PermissionSwitch 
                label="CRM ACCESS" 
                checked={selectedUser?.permissions?.showCRM ?? true}
                onCheckedChange={(v) => updateDoc(doc(db, "users", selectedUser!.uid), { 'permissions.showCRM': v })}
             />
             <PermissionSwitch 
                label="FINANCE HUB" 
                checked={selectedUser?.permissions?.showPOF ?? true}
                onCheckedChange={(v) => updateDoc(doc(db, "users", selectedUser!.uid), { 'permissions.showPOF': v })}
             />
             <PermissionSwitch 
                label="DATA INTELLIGENCE" 
                checked={selectedUser?.permissions?.showAnalytics ?? true}
                onCheckedChange={(v) => updateDoc(doc(db, "users", selectedUser!.uid), { 'permissions.showAnalytics': v })}
             />
             <div className="pt-4 border-t border-slate-100 space-y-4">
                <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">Privileged Actions</p>
                <div className="grid grid-cols-2 gap-4">
                   <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <span className="text-[10px] font-black uppercase">GLOBAL VIEW</span>
                      <Switch checked={selectedUser?.permissions?.canViewAllData} onCheckedChange={(v) => updateDoc(doc(db, "users", selectedUser!.uid), { 'permissions.canViewAllData': v })} />
                   </div>
                   <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <span className="text-[10px] font-black uppercase">EDIT RECS</span>
                      <Switch checked={selectedUser?.permissions?.canEdit} onCheckedChange={(v) => updateDoc(doc(db, "users", selectedUser!.uid), { 'permissions.canEdit': v })} />
                   </div>
                </div>
             </div>
          </div>
          <DialogFooter className="mt-10">
            <Button onClick={() => setIsAccessDialogOpen(false)} className="w-full h-14 bg-slate-950 rounded-2xl font-black uppercase tracking-widest text-[10px]">Synchronize Nodes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add School Dialog */}
      <Dialog open={isAddSchoolOpen} onOpenChange={setIsAddSchoolOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] p-10">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Register Institution</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Linking new institutional nodes to agency directory</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6">
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">School Identity</Label>
               <Input value={newSchool.name} onChange={e => setNewSchool({...newSchool, name: e.target.value})} placeholder="e.g. University of Toronto" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Territory</Label>
               <Input value={newSchool.country} onChange={e => setNewSchool({...newSchool, country: e.target.value})} placeholder="e.g. Canada" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Academic Programmes (Comma Separated)</Label>
               <textarea value={newSchool.programmes} onChange={e => setNewSchool({...newSchool, programmes: e.target.value})} className="w-full h-24 p-4 rounded-xl border border-slate-200 text-sm" placeholder="Computer Science, Nursing, MBA..." />
            </div>
          </div>
          <DialogFooter className="mt-10">
            <Button onClick={handleAddSchool} className="w-full h-14 bg-primary rounded-2xl font-black uppercase tracking-widest text-[10px]">Deploy Institution</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PermissionSwitch({ label, checked, onCheckedChange }: { label: string, checked: boolean, onCheckedChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800">
       <span className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">{label}</span>
       <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

function StudentsView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile, isAdmin, isStudent, isFinance } = useAuth();
  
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
    cgpa: "",
    linkedUserId: ""
  });

  useEffect(() => {
    let q;
    if (isAdmin || isFinance || profile?.permissions?.canViewAllData) {
      q = query(collection(db, "students"), orderBy("lastContacted", "desc"));
    } else if (isStudent) {
      q = query(collection(db, "students"), where("email", "==", profile?.email || ''));
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }

    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      let data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[];
      setStudents(data.filter(s => !s.isArchived));
    });

    const usersQ = query(collection(db, "users"), where("role", "in", ["student", "user"]));
    const unsubscribeUsers = onSnapshot(usersQ, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });

    return () => { unsubscribeStudents(); unsubscribeUsers(); };
  }, [isAdmin, isStudent, isFinance, profile]);

  const filtered = useMemo(() => {
    return students.filter(s => {
      const search = searchTerm.toLowerCase();
      const nameStr = String(s.name || "").toLowerCase();
      const countryStr = String(s.country || "").toLowerCase();
      const courseStr = String(s.course || "").toLowerCase();
      return nameStr.includes(search) || countryStr.includes(search) || courseStr.includes(search);
    });
  }, [students, searchTerm]);

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'S';
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-96 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Filter records..." 
            className="pl-10 h-11 rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {!isStudent && (
          <Button onClick={() => setIsAddOpen(true)} className="flex-1 md:flex-none h-11 px-8 rounded-xl bg-primary font-bold uppercase tracking-widest text-[10px] gap-2">
            <Plus className="w-4 h-4" /> New Student Prospect
          </Button>
        )}
      </div>

      <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
             <TableRow>
                <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Student Information</TableHead>
                <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest hidden md:table-cell">Intake Pipeline</TableHead>
                <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</TableHead>
             </TableRow>
          </TableHeader>
          <TableBody>
             {filtered.map(s => (
               <TableRow key={s.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="px-8 py-6">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center text-primary font-black text-xs">
                           {getInitials(s.name)}
                        </div>
                        <div>
                           <p className="text-base font-bold text-slate-900 dark:text-white">{s.name}</p>
                           <div className="flex items-center gap-3 mt-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                                 <Globe className="w-3 h-3" /> {s.country}
                              </span>
                              <span className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-1">
                                 <GraduationCap className="w-3 h-3" /> {s.course || 'TBD'}
                              </span>
                           </div>
                        </div>
                     </div>
                  </TableCell>
                  <TableCell className="px-8 py-6 hidden md:table-cell">
                     <Badge className={cn("text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full", getStatusClass(s.status))}>
                        {s.status}
                     </Badge>
                  </TableCell>
                  <TableCell className="px-8 py-6 text-right">
                     <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setIsLogOpen(true); }} className="rounded-xl text-slate-400 hover:text-primary transition-colors">
                        <MessageSquare className="w-4 h-4" />
                     </Button>
                     <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setFormStudent({...s, linkedUserId: s.id}); setIsEditOpen(true); }} className="rounded-xl text-slate-400 hover:text-primary transition-colors">
                        <Edit className="w-4 h-4" />
                     </Button>
                  </TableCell>
               </TableRow>
             ))}
          </TableBody>
        </Table>
      </Card>

      {/* Add Student Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] p-10">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">New Student Prospect</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Initializing new intake record in CRM directory</DialogDescription>
          </DialogHeader>
          <div className="grid gap-6">
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Link User Terminal (Optional)</Label>
               <Select value={formStudent.linkedUserId} onValueChange={(v) => {
                  const u = users.find(u => u.uid === v);
                  if (u) setFormStudent({...formStudent, linkedUserId: v, name: u.name, email: u.email});
                  else setFormStudent({...formStudent, linkedUserId: v});
               }}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Select existing user..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Manual Entry (No account)</SelectItem>
                    {users.map(u => <SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>)}
                  </SelectContent>
               </Select>
            </div>
            <div className="space-y-2">
               <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Legal Name</Label>
               <Input value={formStudent.name} onChange={e => setFormStudent({...formStudent, name: e.target.value})} className="h-12 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Territory</Label>
                  <Input value={formStudent.country} onChange={e => setFormStudent({...formStudent, country: e.target.value})} className="h-12 rounded-xl" />
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Intended Course</Label>
                  <Input value={formStudent.course} onChange={e => setFormStudent({...formStudent, course: e.target.value})} className="h-12 rounded-xl" />
               </div>
            </div>
          </div>
          <DialogFooter className="mt-10">
            <Button onClick={async () => {
              if (!formStudent.name) return;
              await addDoc(collection(db, "students"), {
                ...formStudent,
                lastContacted: Timestamp.now(),
                counselorId: profile?.uid || "imported",
                counselorName: profile?.name || "Staff",
                isArchived: false,
                timeline: [{ id: 'init', type: 'Note', content: 'Prospect created in CRM terminal.', staffName: profile?.name || 'System', createdAt: Timestamp.now() }]
              });
              setIsAddOpen(false);
              toast({ title: "Prospect Initialized" });
            }} className="w-full h-14 bg-primary rounded-2xl font-black uppercase tracking-widest text-[10px]">Deploy Lead</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function POFView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [pofRecords, setPofRecords] = useState<POFRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdmin, isFinance, profile } = useAuth();
  const { toast } = useToast();
  
  const [newPOF, setNewPOF] = useState({ 
    studentId: "", 
    tuitionFees: 0, 
    livingExpenses: 0, 
    currentBalance: 0, 
    currency: 'GBP' as POFRecord['currency']
  });

  useEffect(() => {
    const fetchConfig = async () => {
      const snap = await getDoc(doc(db, "config", "meta_config"));
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    };
    fetchConfig();

    const studentsQ = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubscribeStudents = onSnapshot(studentsQ, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]);
    });

    const pofQ = query(collection(db, "pof_records"), orderBy("updatedAt", "desc"));
    const unsubscribePOF = onSnapshot(pofQ, (snapshot) => {
      setPofRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as POFRecord[]);
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); };
  }, [isAdmin, profile]);

  const calculateTotalNGN = (amount: number, currency: string) => {
    if (!config || currency === 'NGN') return amount;
    const rate = config.exchangeRates[currency as keyof AppConfig['exchangeRates']] || 1;
    return amount * rate;
  };

  const filtered = useMemo(() => {
    return pofRecords.filter(r => {
      const s = students.find(st => st.id === r.studentId);
      if (!s) return false;
      return s.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [pofRecords, students, searchTerm]);

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'S';
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-96 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Search financial trackers..." 
            className="pl-10 h-11 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {!profile?.isStudent && (
          <Button onClick={() => setIsAddOpen(true)} className="h-11 rounded-xl bg-primary font-bold uppercase tracking-widest text-[10px] gap-2">
            <Plus className="w-4 h-4" /> New Financial Track
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          const gap = record.requiredAmount - record.currentBalance;
          const gapNGN = calculateTotalNGN(gap, record.currency);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-900 rounded-[2rem] border-none shadow-xl overflow-hidden group hover:-translate-y-1 transition-all">
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-primary font-black text-xs">
                         {getInitials(student?.name)}
                      </div>
                      <div>
                         <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">{student?.name || "Processing..."}</h3>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{student?.country || "DESTINATION TBD"}</p>
                      </div>
                   </div>
                   <Badge className={cn("text-[8px] font-black uppercase px-2 py-0.5 rounded-full", record.status === 'Verified' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600")}>
                      {record.status}
                   </Badge>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                     <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Readiness Level</p>
                     <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{percent}%</p>
                  </div>
                  <Progress value={percent} className="h-2 bg-slate-50 dark:bg-slate-800" />
                  <div className="grid grid-cols-2 gap-3 pt-4">
                     <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                        <p className="text-[8px] font-black uppercase text-slate-400 mb-1">Gap in Naira</p>
                        <p className="text-sm font-black text-red-500 truncate">₦{gapNGN.toLocaleString()}</p>
                     </div>
                     <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                        <p className="text-[8px] font-black uppercase text-slate-400 mb-1">Maturity Status</p>
                        <p className="text-sm font-black text-slate-700 dark:text-slate-200">{record.maturityDate ? format(record.maturityDate.toDate(), 'MMM d') : 'DATE TBD'}</p>
                     </div>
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

function SettingsView({ handleLogout }: { handleLogout: () => void }) {
  const { profile, theme, setTheme } = useAuth();
  const { toast } = useToast();
  const [profileForm, setProfileForm] = useState({ name: profile?.name || "", phoneNumber: profile?.phoneNumber || "" });

  const handleSaveProfile = async () => {
    if (!profile) return;
    await updateDoc(doc(db, "users", profile.uid), profileForm);
    toast({ title: "Profile Synchronized" });
  };

  return (
    <div className="max-w-5xl mx-auto animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tight">Personnel Profile</h2>
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mt-1">Terminal ID: {profile?.uid.slice(0, 8)}</p>
        </div>
        <Button variant="destructive" onClick={handleLogout} className="rounded-xl h-12 px-8 font-black uppercase text-[10px] tracking-widest gap-2">
          <LogOut className="w-4 h-4" /> Terminate Session
        </Button>
      </div>
      <Tabs defaultValue="profile" className="space-y-8">
        <TabsList className="bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-2xl h-16 w-fit border border-slate-200 dark:border-slate-800">
          <TabsTrigger value="profile" className="rounded-xl px-12 h-12 text-[10px] font-black uppercase tracking-widest">Identity</TabsTrigger>
          <TabsTrigger value="display" className="rounded-xl px-12 h-12 text-[10px] font-black uppercase tracking-widest">Interface</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-0">
          <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-2xl p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Display Name</Label>
                <Input value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="h-14 rounded-2xl text-lg font-bold" />
              </div>
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Contact Number</Label>
                <Input value={profileForm.phoneNumber} onChange={e => setProfileForm({...profileForm, phoneNumber: e.target.value})} className="h-14 rounded-2xl text-lg font-bold" />
              </div>
            </div>
            <Button onClick={handleSaveProfile} className="w-full mt-10 h-16 rounded-[1.5rem] bg-primary font-black uppercase tracking-widest text-xs shadow-xl">Update Terminal Identity</Button>
          </Card>
        </TabsContent>
        <TabsContent value="display" className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-0">
          <ThemeCard mode="light" current={theme} onClick={() => setTheme('light')} label="Aero Light" />
          <ThemeCard mode="dark" current={theme} onClick={() => setTheme('dark')} label="Modern Dark" />
          <ThemeCard mode="amoled" current={theme} onClick={() => setTheme('amoled')} label="Pure AMOLED" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ThemeCard({ mode, current, onClick, label }: { mode: string, current: string, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick} 
      className={cn(
        "p-10 rounded-[2rem] border-2 transition-all text-center space-y-4", 
        current === mode ? "border-primary bg-primary/5 shadow-xl" : "border-slate-100 bg-white opacity-60 grayscale hover:grayscale-0 hover:opacity-100"
      )}
    >
      <div className={cn("w-16 h-16 rounded-2xl mx-auto flex items-center justify-center", mode === 'light' ? "bg-slate-50 text-slate-900" : mode === 'dark' ? "bg-slate-900 text-white" : "bg-black text-white")}>
        {mode === 'light' ? <Sun className="w-8 h-8" /> : mode === 'dark' ? <Moon className="w-8 h-8" /> : <Zap className="w-8 h-8" />}
      </div>
      <p className="text-[10px] font-black uppercase tracking-widest">{label}</p>
    </button>
  );
}

function MetricCard({ title, value, icon, color, subValue, onClick }: any) {
  return (
    <Card 
      onClick={onClick}
      className={cn(
        "p-8 rounded-[2rem] shadow-sm flex flex-col justify-between h-44 transition-all border-none group hover:shadow-2xl hover:-translate-y-1 cursor-pointer", 
        color === 'bg-primary text-white' ? "bg-primary text-white scale-[1.02]" : "bg-white dark:bg-slate-900 shadow-xl"
      )}
    >
      <div className="flex justify-between items-start">
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-50 dark:bg-slate-800")}>{icon}</div>
        {subValue && <Badge className="bg-red-50 text-red-600 border-none text-[8px] font-black uppercase tracking-widest px-2">{subValue}</Badge>}
      </div>
      <div>
        <div className="text-5xl font-black leading-none tracking-tighter mb-2">{value}</div>
        <div className={cn("text-[10px] font-black uppercase tracking-widest", color === 'bg-primary text-white' ? "text-white/60" : "text-slate-400")}>{title}</div>
      </div>
    </Card>
  );
}

function getStatusClass(status: string) {
  switch (status) {
    case 'Travelled': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    case 'Visa': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    case 'Applied': return 'bg-blue-50 text-blue-600 border-blue-100';
    case 'Prospect': return 'bg-amber-50 text-amber-600 border-amber-100';
    default: return 'bg-slate-50 text-slate-500 border-slate-100';
  }
}
