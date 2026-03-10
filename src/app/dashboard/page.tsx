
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
import { Student, POFRecord, POFStatus, StudentStatus, UserProfile, InteractionLog, AppConfig, AuditLog, UserRole, UserPermissions } from "@/lib/types";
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
  Activity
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
    
    // Fetch notifications (new user signups)
    const q = query(collection(db, "notifications"), where("status", "==", "unread"), orderBy("createdAt", "desc"));
    const unsubscribeNotifications = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // Fetch counselors for assignment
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
      isAdmin: false,
      isCounselor: false,
      isStudent: false,
      isFinance: false,
      isSuperAdmin: false
    };

    if (newRole === 'admin') updatePayload.isAdmin = true;
    if (newRole === 'superadmin') {
      updatePayload.isAdmin = true;
      updatePayload.isSuperAdmin = true;
    }
    if (newRole === 'counselor') updatePayload.isCounselor = true;
    if (newRole === 'student') updatePayload.isStudent = true;
    if (newRole === 'finance') updatePayload.isFinance = true;

    await updateDoc(userRef, updatePayload);

    // If student, check and create CRM record
    if (newRole === 'student') {
      const uSnap = await getDoc(userRef);
      const userData = uSnap.data();
      const q = query(collection(db, "students"), where("email", "==", userData?.email));
      const sSnap = await getDocs(q);
      
      if (sSnap.empty) {
        const counselor = counselors.find(c => c.uid === counselorId);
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

    // Mark notification as read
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
               activeTab === 'reports' ? 'CRM Analytics' : 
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
          {activeTab === "reports" && <AnalyticsView />}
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

  const availableSchools = [
    { name: "University of Greenwich", country: "UK", courses: 142 },
    { name: "York University", country: "Canada", courses: 98 },
    { name: "Hertfordshire", country: "UK", courses: 210 },
    { name: "Fanshawe College", country: "Canada", courses: 125 },
  ];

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

    if (isAdmin) {
      const pendingQ = query(collection(db, "users"), where("role", "==", "user"), limit(5));
      const unsubscribePending = onSnapshot(pendingQ, (snap) => {
        setPendingUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
      });
      return () => { unsubscribeStudents(); unsubscribePending(); };
    }

    const pofQ = collection(db, "pof_records");
    const unsubscribePof = onSnapshot(pofQ, (snap) => {
      setMetrics(prev => ({ ...prev, totalPof: snap.docs.length }));
    });

    return () => { unsubscribeStudents(); unsubscribePof(); };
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
                   {availableSchools.map((school, i) => (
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
                        <Badge variant="outline" className="text-[9px] font-bold">{school.courses} Courses</Badge>
                     </div>
                   ))}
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

function StudentsView({ isAddOpen, setIsAddOpen }: { isAddOpen: boolean, setIsAddOpen: (v: boolean) => void }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importWorkbook, setImportWorkbook] = useState<Record<string, { data: any[], headers: string[], mappings: Record<string, string> }> | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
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

    // Fetch potential users to link
    const usersQ = query(collection(db, "users"), where("role", "in", ["student", "user"]));
    const unsubscribeUsers = onSnapshot(usersQ, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });

    return () => { unsubscribeStudents(); unsubscribeUsers(); };
  }, [isAdmin, isStudent, isFinance, profile]);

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

            // Intelligent Fuzzy Mapping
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
        toast({ title: "Workbook Scanned", description: `${Object.keys(workbookData).length} sheets identified with intelligent mapping.` });
      } catch (err: any) {
        toast({ variant: "destructive", title: "Parsing Failed", description: err.message });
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
        source: "Website",
        course: "",
        cgpa: "",
        lastContacted: Timestamp.now(),
        counselorId: profile?.uid || "imported",
        counselorName: profile?.name || "System Import",
        isArchived: false,
        timeline: [{
          id: 'import',
          type: 'Note',
          content: `Record imported from asset sheet: ${sheetName}`,
          staffName: profile?.name || 'System',
          createdAt: Timestamp.now()
        }]
      };

      Object.entries(row).forEach(([rawHeader, value]) => {
        const mappedKey = mappings[rawHeader];
        if (mappedKey) {
          studentData[mappedKey] = value;
        }
      });

      batch.set(newDocRef, studentData);
    });

    await batch.commit();
    toast({ title: "Asset Migration Complete", description: `${rawData.length} student profiles merged from ${sheetName}.` });
    
    // Remove sheet from workbook
    const updated = { ...importWorkbook };
    delete updated[sheetName];
    setImportWorkbook(Object.keys(updated).length > 0 ? updated : null);
  };

  const handleImportAll = async () => {
    if (!importWorkbook) return;
    const sheetNames = Object.keys(importWorkbook);
    for (const name of sheetNames) {
      await handleImportSheet(name);
    }
  };

  const handleExport = () => {
    const exportData = students.map(s => ({
      Name: s.name,
      Email: s.email,
      Country: s.country,
      Status: s.status,
      Course: s.course || '',
      CGPA: s.cgpa || '',
      Source: s.source || '',
      Counselor: s.counselorName || '',
      LastContact: s.lastContacted ? format(s.lastContacted.toDate(), 'yyyy-MM-dd') : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, `BSIhub_Students_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
    toast({ title: "Export Complete" });
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) return;
    const batch = writeBatch(db);
    selectedIds.forEach(id => {
      batch.delete(doc(db, "students", id));
    });
    await batch.commit();
    setSelectedIds([]);
    toast({ title: "Batch Action Complete", description: `${selectedIds.length} records deleted.` });
  };

  const handleBatchStatusUpdate = async (newStatus: StudentStatus) => {
    if (selectedIds.length === 0) return;
    const batch = writeBatch(db);
    selectedIds.forEach(id => {
      batch.update(doc(db, "students", id), { status: newStatus, lastContacted: Timestamp.now() });
    });
    await batch.commit();
    setSelectedIds([]);
    toast({ title: "Batch Status Updated", description: `${selectedIds.length} records moved to ${newStatus}.` });
  };

  const filtered = students.filter(s => {
    const search = searchTerm.toLowerCase();
    const nameStr = String(s.name || "").toLowerCase();
    const countryStr = String(s.country || "").toLowerCase();
    const courseStr = String(s.course || "").toLowerCase();
    return nameStr.includes(search) || countryStr.includes(search) || courseStr.includes(search);
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map(s => s.id));
    }
  };

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'S';
  };

  const canAdd = isAdmin || profile?.permissions?.canAdd || profile?.role === 'counselor';
  const canEdit = isAdmin || profile?.permissions?.canEdit || profile?.role === 'counselor';
  const canDelete = isAdmin || profile?.permissions?.canDelete;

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
            {selectedIds.length > 0 && (
              <div className="flex gap-2 animate-in fade-in zoom-in-95 duration-200">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2 rounded-xl h-11 border-primary/50 text-primary">
                      <CheckSquare className="w-4 h-4" /> Batch Actions ({selectedIds.length})
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    <DropdownMenuItem onClick={() => handleBatchStatusUpdate('Prospect')}>Move to Prospect</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBatchStatusUpdate('Applied')}>Move to Applied</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBatchStatusUpdate('Visa')}>Mark Visa Issued</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {canDelete && (
                      <DropdownMenuItem onClick={handleBatchDelete} className="text-red-500"><Trash2 className="w-4 h-4 mr-2" /> Delete Selected</DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
            <Button variant="outline" onClick={handleExport} className="gap-2 rounded-xl h-11 border-slate-200 dark:border-slate-800">
              <Download className="w-4 h-4" /> Export
            </Button>
            {isAdmin && (
              <Button variant="outline" onClick={() => setIsImportOpen(true)} className="gap-2 rounded-xl h-11 border-slate-200 dark:border-slate-800">
                <FileSpreadsheet className="w-4 h-4" /> Import
              </Button>
            )}
            {canAdd && (
              <Button onClick={() => setIsAddOpen(true)} className="flex-1 md:flex-none gap-2 bg-primary hover:bg-primary/90 text-white rounded-xl h-11 px-6">
                <Plus className="w-5 h-5" /> New Lead
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Add Student Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold uppercase tracking-tight">Create Student Prospect</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Connect Existing User Account (Optional)</Label>
              <Select value={formStudent.linkedUserId} onValueChange={(v) => {
                const u = users.find(u => u.uid === v);
                if (u) setFormStudent({...formStudent, linkedUserId: v, name: u.name, email: u.email});
                else setFormStudent({...formStudent, linkedUserId: v});
              }}>
                <SelectTrigger className="rounded-xl h-11">
                  <SelectValue placeholder="Select a user account to link..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Manual Entry (No account)</SelectItem>
                  {users.map(u => (
                    <SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Full Name</Label>
              <Input 
                value={formStudent.name} 
                onChange={e => setFormStudent({...formStudent, name: e.target.value})} 
                placeholder="Student's name"
                className="rounded-xl h-11"
              />
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Email Address</Label>
              <Input 
                value={formStudent.email} 
                onChange={e => setFormStudent({...formStudent, email: e.target.value})} 
                placeholder="contact@example.com"
                className="rounded-xl h-11"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Target Country</Label>
                <Input 
                  value={formStudent.country} 
                  onChange={e => setFormStudent({...formStudent, country: e.target.value})} 
                  placeholder="Canada, UK, etc."
                  className="rounded-xl h-11"
                />
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Source</Label>
                <Select value={formStudent.source} onValueChange={(v: any) => setFormStudent({...formStudent, source: v})}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Instagram">Instagram</SelectItem>
                    <SelectItem value="Referral">Referral</SelectItem>
                    <SelectItem value="Website">Website</SelectItem>
                    <SelectItem value="Walk-in">Walk-in</SelectItem>
                    <SelectItem value="Facebook">Facebook</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Course</Label>
                <Input 
                  value={formStudent.course} 
                  onChange={e => setFormStudent({...formStudent, course: e.target.value})} 
                  className="rounded-xl h-11"
                />
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">CGPA</Label>
                <Input 
                  value={formStudent.cgpa} 
                  onChange={e => setFormStudent({...formStudent, cgpa: e.target.value})} 
                  className="rounded-xl h-11"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={async () => {
              if (!formStudent.name || !formStudent.email) return;
              await addDoc(collection(db, "students"), {
                ...formStudent,
                lastContacted: Timestamp.now(),
                counselorId: profile?.uid || "anonymous",
                counselorName: profile?.name || "Staff",
                isArchived: false,
                timeline: [{
                  id: Math.random().toString(36).substr(2, 9),
                  type: 'Note',
                  content: 'Record created in CRM',
                  staffName: profile?.name || 'System',
                  createdAt: Timestamp.now()
                }]
              });
              setIsAddOpen(false);
              setFormStudent({ 
                name: "", 
                email: "", 
                country: "", 
                status: "Prospect",
                source: "Website",
                course: "",
                cgpa: "",
                linkedUserId: ""
              });
              toast({ title: "Lead Created", description: `${formStudent.name} added to pipeline.` });
            }} className="w-full h-12 bg-primary font-bold uppercase tracking-widest text-xs rounded-xl">Initialize Prospect</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Modal */}
      <Dialog open={isImportOpen} onOpenChange={(v) => { setIsImportOpen(v); if(!v) setImportWorkbook(null); }}>
        <DialogContent className="max-w-5xl dark:bg-slate-950 dark:border-slate-900 rounded-3xl p-8 border-slate-200 bg-slate-50 overflow-y-auto max-h-[90vh]">
          <DialogHeader className="mb-8 flex flex-row items-center justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white">Excel Asset Terminal</DialogTitle>
              <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Deep scanning workbook for mapped CRM entities</DialogDescription>
            </div>
            {importWorkbook && (
              <Button onClick={handleImportAll} className="bg-primary text-white font-bold uppercase tracking-widest text-[10px] h-11 px-6 rounded-xl">
                Migrate All Sheets
              </Button>
            )}
          </DialogHeader>

          {!importWorkbook ? (
            <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-slate-900/50 shadow-inner">
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                <Upload className="w-10 h-10 text-primary" />
              </div>
              <p className="text-lg font-black text-slate-900 dark:text-white uppercase mb-1">Load Workbook</p>
              <p className="text-[10px] text-slate-400 mb-8 uppercase font-bold tracking-[0.2em]">XLSX, XLS, or CSV Supported</p>
              <div className="relative group">
                <Input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileChange} className="max-w-xs cursor-pointer h-14 bg-slate-900 text-white border-none rounded-2xl pl-12 pt-4" />
                <ArrowRight className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in zoom-in-95 duration-500">
              {Object.entries(importWorkbook).map(([sheetName, sheet]) => (
                <Card key={sheetName} className="bg-white dark:bg-slate-900 border-none shadow-2xl rounded-3xl overflow-hidden relative group">
                  <div className="p-6 space-y-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">{sheetName}</h4>
                        <div className="flex items-center gap-2">
                           <p className="text-4xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">{sheet.data.length}</p>
                           <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded-lg">
                             <Copy className="w-4 h-4 text-slate-400" />
                           </div>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Asset Records</p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400"><MoreVertical className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => setImportWorkbook(prev => {
                            const n = {...prev}; delete n[sheetName]; return n;
                          })}>Discard Sheet</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-50 dark:border-slate-800">
                       <div className="flex flex-wrap gap-1">
                          {Object.values(sheet.mappings).map((key, idx) => (
                            <Badge key={idx} variant="outline" className="text-[8px] uppercase font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200">
                              {key}
                            </Badge>
                          ))}
                          {sheet.headers.length > Object.keys(sheet.mappings).length && (
                            <Badge variant="outline" className="text-[8px] uppercase font-bold text-slate-400">
                              +{sheet.headers.length - Object.keys(sheet.mappings).length} ignored
                            </Badge>
                          )}
                       </div>
                       <div className="flex justify-between text-[8px] font-black uppercase text-slate-400 tracking-widest">
                         <span>Mapping Readiness</span>
                         <span>{Math.round((Object.keys(sheet.mappings).length / sheet.headers.length) * 100)}%</span>
                       </div>
                       <Progress value={(Object.keys(sheet.mappings).length / sheet.headers.length) * 100} className="h-1 bg-slate-100 dark:bg-slate-800" />
                    </div>

                    <Button 
                      onClick={() => handleImportSheet(sheetName)}
                      className="w-full h-14 bg-slate-900 dark:bg-black hover:bg-primary hover:text-white transition-all duration-300 rounded-2xl flex items-center justify-center gap-3 font-black uppercase tracking-widest text-[10px] group/btn"
                    >
                      View & Migrate <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              {!isStudent && (
                <TableHead className="w-[40px] px-6">
                  <Checkbox 
                    checked={selectedIds.length === filtered.length && filtered.length > 0} 
                    onCheckedChange={toggleSelectAll} 
                  />
                </TableHead>
              )}
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Student & Academic Profile</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 hidden md:table-cell">Pipeline Status</TableHead>
              <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => {
              const lastContactDays = differenceInDays(new Date(), s.lastContacted?.toDate() || new Date());
              return (
                <TableRow key={s.id} className={cn("hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors", selectedIds.includes(s.id) && "bg-primary/5 dark:bg-primary/10", lastContactDays >= 7 && !isStudent && "bg-red-50/30 dark:bg-red-950/10")}>
                  {!isStudent && (
                    <TableCell className="px-6">
                      <Checkbox 
                        checked={selectedIds.includes(s.id)} 
                        onCheckedChange={(checked) => {
                          if (checked) setSelectedIds([...selectedIds, s.id]);
                          else setSelectedIds(selectedIds.filter(id => id !== s.id));
                        }} 
                      />
                    </TableCell>
                  )}
                  <TableCell className="px-6 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                        {getInitials(s.name)}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-base">{s.name}</span>
                          {lastContactDays >= 7 && !isStudent && (
                            <Badge variant="destructive" className="text-[8px] px-1 py-0 h-4">STALE LEAD</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                          <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center gap-1">
                            <Globe className="w-3 h-3" /> {s.country}
                          </span>
                          <span className="text-[10px] text-primary uppercase font-bold flex items-center gap-1 bg-primary/5 px-1.5 rounded">
                            <GraduationCap className="w-3 h-3" /> {s.course || 'Course TBD'}
                          </span>
                        </div>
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
                        Updated {s.lastContacted ? format(s.lastContacted.toDate(), 'MMM d') : 'N/A'}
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
                          {!isStudent && (
                            <>
                              <DropdownMenuSeparator />
                              {canEdit && (
                                <DropdownMenuItem onClick={() => { setSelectedStudent(s); setFormStudent({ ...s, source: s.source || 'Website', linkedUserId: s.id || "" }); setIsEditOpen(true); }}><Edit className="w-4 h-4 mr-2" /> Edit Profile</DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => updateDoc(doc(db, "students", s.id), { status: 'Prospect', lastContacted: Timestamp.now() })}>Move to Prospect</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateDoc(doc(db, "students", s.id), { status: 'Applied', lastContacted: Timestamp.now() })}>Mark as Applied</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateDoc(doc(db, "students", s.id), { status: 'Visa', lastContacted: Timestamp.now() })}>Mark Visa Issued</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => updateDoc(doc(db, "students", s.id), { status: 'Travelled', lastContacted: Timestamp.now() })}>Record Travel</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => updateDoc(doc(db, "students", s.id), { isArchived: true })} className="text-amber-600">
                                <Archive className="w-4 h-4 mr-2" /> Archive Record
                              </DropdownMenuItem>
                              {canDelete && (
                                <DropdownMenuItem onClick={() => deleteDoc(doc(db, "students", s.id))} className="text-red-500">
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
              );
            })}
          </TableBody>
        </Table>
      </Card>
      
      {/* Edit Profile Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader><DialogTitle>Edit Student: {selectedStudent?.name}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Full Name</Label>
              <Input value={formStudent.name} onChange={e => setFormStudent({...formStudent, name: e.target.value})} className="rounded-xl h-11" />
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-slate-500">Email Address</Label>
              <Input value={formStudent.email} onChange={e => setFormStudent({...formStudent, email: e.target.value})} className="rounded-xl h-11" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Target Country</Label>
                <Input value={formStudent.country} onChange={e => setFormStudent({...formStudent, country: e.target.value})} className="rounded-xl h-11" />
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Source</Label>
                <Select value={formStudent.source} onValueChange={(v: any) => setFormStudent({...formStudent, source: v})}>
                  <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Instagram">Instagram</SelectItem><SelectItem value="Referral">Referral</SelectItem>
                    <SelectItem value="Website">Website</SelectItem><SelectItem value="Walk-in">Walk-in</SelectItem>
                    <SelectItem value="Facebook">Facebook</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={async () => {
              if (!selectedStudent || !formStudent.name) return;
              await updateDoc(doc(db, "students", selectedStudent.id), { ...formStudent, lastContacted: Timestamp.now() });
              setIsEditOpen(false);
              toast({ title: "Profile Updated" });
            }} className="w-full h-12 bg-primary font-bold rounded-xl">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Detail & Log Modals */}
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
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
        <DialogContent className="dark:bg-slate-900 sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>CRM Timeline: {selectedStudent?.name}</DialogTitle></DialogHeader>
          <div className="space-y-6 py-4">
             {!isStudent && (
               <div className="grid gap-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <textarea 
                    className="w-full h-24 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-sm"
                    placeholder="Record interaction details..."
                    value={newLog.content}
                    onChange={e => setNewLog({...newLog, content: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <Select value={newLog.type} onValueChange={(v: any) => setNewLog({...newLog, type: v})}>
                      <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Note">Note</SelectItem>
                        <SelectItem value="Call">Call</SelectItem>
                        <SelectItem value="Email">Email</SelectItem>
                        <SelectItem value="Meeting">Meeting</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={async () => {
                      if (!selectedStudent || !newLog.content) return;
                      await updateDoc(doc(db, "students", selectedStudent.id), {
                        timeline: arrayUnion({ id: Math.random().toString(36).substr(2, 9), ...newLog, staffName: profile?.name || "Staff", createdAt: Timestamp.now() }),
                        lastContacted: Timestamp.now()
                      });
                      setNewLog({ type: 'Note', content: '' });
                      setIsLogOpen(false);
                      toast({ title: "Interaction Recorded" });
                    }} className="flex-1 bg-primary font-bold">Log Activity</Button>
                  </div>
               </div>
             )}
             <div className="space-y-4">
                {selectedStudent?.timeline?.slice().reverse().map((log) => (
                   <div key={log.id} className="relative pl-6 pb-4 border-l border-slate-100 dark:border-slate-800 last:pb-0">
                      <div className="absolute left-[-5px] top-1 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-white dark:ring-slate-900"></div>
                      <div className="flex flex-col gap-1">
                         <div className="flex justify-between items-center">
                            <Badge variant="outline" className="text-[8px] h-4 uppercase font-bold">{log.type}</Badge>
                            <span className="text-[9px] text-slate-400">{log.createdAt ? format(log.createdAt.toDate(), 'MMM d, h:mm a') : 'N/A'}</span>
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

function AdminCenterView() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('active');
  const [isAccessDialogOpen, setIsAccessDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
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

    return () => { unsubscribeUsers(); unsubscribeStudents(); };
  }, []);

  const handleRoleUpdate = async (u: UserProfile, newRole: UserRole) => {
    const userRef = doc(db, "users", u.uid);
    const updatePayload: any = {
      role: newRole,
      isAdmin: false,
      isCounselor: false,
      isStudent: false,
      isFinance: false,
      isSuperAdmin: false
    };

    if (newRole === 'admin') updatePayload.isAdmin = true;
    if (newRole === 'superadmin') {
      updatePayload.isAdmin = true;
      updatePayload.isSuperAdmin = true;
    }
    if (newRole === 'counselor') updatePayload.isCounselor = true;
    if (newRole === 'student') updatePayload.isStudent = true;
    if (newRole === 'finance') updatePayload.isFinance = true;

    await updateDoc(userRef, updatePayload);

    if (newRole === 'student') {
      const q = query(collection(db, "students"), where("email", "==", u.email));
      const snap = await getDocs(q);
      if (snap.empty) {
        await addDoc(collection(db, "students"), {
          name: u.name,
          email: u.email,
          status: 'Prospect',
          country: 'TBD',
          counselorId: '',
          counselorName: 'Unassigned',
          lastContacted: Timestamp.now(),
          isArchived: false,
          timeline: [{
            id: 'init-admin',
            type: 'Note',
            content: 'Student onboarded via admin role reassignment.',
            staffName: profile?.name || 'System',
            createdAt: Timestamp.now()
          }]
        });
        toast({ title: "Student Record Initialized", description: "Corresponding CRM profile created." });
      }
    }

    toast({ title: "Permissions Synchronized" });
  };

  const handleAssignCounselor = async (studentEmail: string, counselorId: string) => {
    const counselor = users.find(u => u.uid === counselorId);
    const q = query(collection(db, "students"), where("email", "==", studentEmail));
    const snap = await getDocs(q);
    if (!snap.empty) {
      await updateDoc(doc(db, "students", snap.docs[0].id), {
        counselorId,
        counselorName: counselor?.name || "Unassigned"
      });
      toast({ title: "Counselor Assigned", description: `Assigned to ${counselor?.name}` });
    }
  };

  const handleToggleStatus = async (uid: string, currentStatus: boolean) => {
    await updateDoc(doc(db, "users", uid), { isActive: !currentStatus });
    toast({ title: !currentStatus ? "User Activated" : "User Deactivated" });
  };

  const handleUpdatePermissions = async (uid: string, permissions: UserPermissions) => {
    await updateDoc(doc(db, "users", uid), { permissions });
    toast({ title: "Granular Access Updated" });
  };

  const isUserActiveIn7Days = (u: UserProfile) => {
    if (!u.lastActive) return false;
    return differenceInDays(new Date(), u.lastActive.toDate()) <= 7;
  };

  const filteredUsers = users.filter(u => {
    const isActive = isUserActiveIn7Days(u) && u.isActive !== false;
    if (statusFilter === 'active') return isActive;
    if (statusFilter === 'inactive') return !isActive;
    return true;
  });

  const counts = {
    total: users.length,
    students: users.filter(u => u.role === 'student').length,
    counselors: users.filter(u => u.role === 'counselor').length,
    admins: users.filter(u => u.role === 'admin' || u.role === 'superadmin').length,
    active: users.filter(u => isUserActiveIn7Days(u) && u.isActive !== false).length,
    inactive: users.filter(u => !isUserActiveIn7Days(u) || u.isActive === false).length,
  };

  const usersByRole = {
    superadmin: filteredUsers.filter(u => u.role === 'superadmin'),
    admin: filteredUsers.filter(u => u.role === 'admin'),
    counselor: filteredUsers.filter(u => u.role === 'counselor'),
    finance: filteredUsers.filter(u => u.role === 'finance'),
    student: filteredUsers.filter(u => u.role === 'student'),
    user: filteredUsers.filter(u => u.role === 'user'),
  };

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Admin Center</h3>
          <p className="text-sm text-slate-500 mt-1">Personnel oversight and terminal metrics.</p>
        </div>
        <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary px-4 py-1 font-bold">AGENCY COMMAND</Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Directory" value={counts.total} icon={<Users2 className="w-5 h-5" />} color="bg-white dark:bg-slate-900" />
        <MetricCard title="Active (7 Days)" value={counts.active} icon={<Activity className="w-5 h-5 text-emerald-500" />} color="bg-white dark:bg-slate-900" />
        <MetricCard title="Inactive/Offline" value={counts.inactive} icon={<Moon className="w-5 h-5 text-slate-400" />} color="bg-white dark:bg-slate-900" />
        <div className="grid grid-cols-2 gap-2">
           <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-center">
             <p className="text-[8px] font-black uppercase text-slate-400">Students</p>
             <p className="text-lg font-black">{counts.students}</p>
           </div>
           <div className="bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-center">
             <p className="text-[8px] font-black uppercase text-slate-400">Staff</p>
             <p className="text-lg font-black">{counts.counselors + counts.admins}</p>
           </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white">Personnel Directory</h4>
          <Select value={statusFilter} onValueChange={(v: any) => setStatusFilter(v)}>
             <SelectTrigger className="w-[180px] h-11 rounded-xl bg-white dark:bg-slate-900">
               <SelectValue placeholder="Status Filter" />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="all">All Records</SelectItem>
               <SelectItem value="active">Active Only</SelectItem>
               <SelectItem value="inactive">Inactive Only</SelectItem>
             </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="counselor" className="space-y-6">
          <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl h-14 w-full md:w-fit overflow-x-auto justify-start">
            <TabsTrigger value="admin" className="rounded-xl px-6 h-12 text-xs font-bold uppercase tracking-widest">Admins ({usersByRole.admin.length + usersByRole.superadmin.length})</TabsTrigger>
            <TabsTrigger value="counselor" className="rounded-xl px-6 h-12 text-xs font-bold uppercase tracking-widest">Counselors ({usersByRole.counselor.length})</TabsTrigger>
            <TabsTrigger value="finance" className="rounded-xl px-6 h-12 text-xs font-bold uppercase tracking-widest">Finance ({usersByRole.finance.length})</TabsTrigger>
            <TabsTrigger value="student" className="rounded-xl px-6 h-12 text-xs font-bold uppercase tracking-widest">Students ({usersByRole.student.length})</TabsTrigger>
            <TabsTrigger value="user" className="rounded-xl px-6 h-12 text-xs font-bold uppercase tracking-widest">Unassigned ({usersByRole.user.length})</TabsTrigger>
          </TabsList>

          {Object.entries(usersByRole).map(([role, roleUsers]) => (
            <TabsContent key={role} value={role === 'superadmin' ? 'admin' : role} className="mt-0">
               <Card className="bg-white dark:bg-slate-900 rounded-2xl border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                  <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                      <TableRow>
                        <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">User Details</TableHead>
                        <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Assignment / Role</TableHead>
                        <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4">Status</TableHead>
                        <TableHead className="text-xs font-bold uppercase text-slate-500 px-6 py-4 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {roleUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="h-24 text-center text-slate-400 font-medium">No {role} users found in this filter.</TableCell>
                        </TableRow>
                      ) : (
                        roleUsers.map((u) => {
                          const active = isUserActiveIn7Days(u) && u.isActive !== false;
                          const studentRecord = students.find(s => s.email === u.email);
                          
                          return (
                            <TableRow key={u.uid} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                              <TableCell className="px-6 py-5">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold text-xs shrink-0">
                                    {getInitials(u.name)}
                                  </div>
                                  <div className="overflow-hidden">
                                    <div className="font-bold text-slate-900 dark:text-white text-base truncate">{u.name}</div>
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider truncate">{u.email}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="px-6 py-5">
                                 <div className="flex flex-col gap-2">
                                   <Select value={u.role} onValueChange={(v: UserRole) => handleRoleUpdate(u, v)}>
                                     <SelectTrigger className="w-[180px] h-9 text-[10px] font-bold uppercase tracking-widest rounded-xl border-slate-200 dark:border-slate-800">
                                       <SelectValue />
                                     </SelectTrigger>
                                     <SelectContent>
                                       <SelectItem value="user">Normal User</SelectItem>
                                       <SelectItem value="student">Student Tracker</SelectItem>
                                       <SelectItem value="counselor">Counselor Terminal</SelectItem>
                                       <SelectItem value="finance">Finance Hub</SelectItem>
                                       <SelectItem value="admin">Admin Level</SelectItem>
                                       {isSuperAdmin && <SelectItem value="superadmin">Super Admin Access</SelectItem>}
                                     </SelectContent>
                                   </Select>
                                   
                                   {u.role === 'student' && (
                                     <div className="flex flex-col gap-1">
                                       <Label className="text-[8px] font-bold text-slate-400 uppercase">Assigned Counselor</Label>
                                       <Select 
                                         value={studentRecord?.counselorId || "unassigned"} 
                                         onValueChange={(v) => handleAssignCounselor(u.email, v)}
                                       >
                                         <SelectTrigger className="w-[180px] h-8 text-[9px] font-bold rounded-lg border-primary/20">
                                           <SelectValue placeholder="Assign Counselor" />
                                         </SelectTrigger>
                                         <SelectContent>
                                           <SelectItem value="unassigned">No Counselor</SelectItem>
                                           {users.filter(usr => usr.role === 'counselor').map(c => (
                                             <SelectItem key={c.uid} value={c.uid}>{c.name}</SelectItem>
                                           ))}
                                         </SelectContent>
                                       </Select>
                                     </div>
                                   )}
                                   
                                   {u.role === 'counselor' && (
                                     <div className="flex flex-col gap-1">
                                       <Label className="text-[8px] font-bold text-slate-400 uppercase">Load: {students.filter(s => s.counselorId === u.uid).length} Students</Label>
                                       <div className="flex -space-x-2">
                                         {students.filter(s => s.counselorId === u.uid).slice(0, 5).map(s => (
                                           <div key={s.id} className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-bold" title={s.name}>
                                             {getInitials(s.name)}
                                           </div>
                                         ))}
                                         {students.filter(s => s.counselorId === u.uid).length > 5 && (
                                           <div className="w-6 h-6 rounded-full bg-primary text-white border-2 border-white flex items-center justify-center text-[8px] font-bold">
                                             +{students.filter(s => s.counselorId === u.uid).length - 5}
                                           </div>
                                         )}
                                       </div>
                                     </div>
                                   )}
                                 </div>
                              </TableCell>
                              <TableCell className="px-6 py-5">
                                 <Badge className={cn("text-[9px] uppercase font-bold", active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700")}>
                                  {active ? "Active" : "Inactive"}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right px-6 py-5">
                                <div className="flex items-center justify-end gap-2">
                                   <Button variant="outline" size="sm" onClick={() => { setSelectedUser(u); setIsAccessDialogOpen(true); }} className="h-9 gap-2 uppercase text-[10px] font-bold rounded-xl px-4 border-primary/20 text-primary hover:bg-primary/5">
                                     <Lock className="w-3.5 h-3.5" /> Access
                                   </Button>
                                   <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-primary rounded-full">
                                        <MoreVertical className="w-4 h-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56">
                                      <DropdownMenuItem onClick={() => handleToggleStatus(u.uid, u.isActive !== false)} className={cn(u.isActive !== false ? "text-red-500" : "text-emerald-500")}>
                                        {u.isActive !== false ? <><UserMinus className="w-4 h-4 mr-2" /> Deactivate Terminal</> : <><UserCheck className="w-4 h-4 mr-2" /> Restore Access</>}
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
               </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>

      {/* Access Permissions Dialog */}
      <Dialog open={isAccessDialogOpen} onOpenChange={setIsAccessDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl p-8">
          <DialogHeader className="mb-6">
            <div className="flex items-center gap-4 mb-4">
               <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold">
                 {getInitials(selectedUser?.name)}
               </div>
               <div>
                  <DialogTitle className="text-xl font-black uppercase tracking-tight">Granular Access Control</DialogTitle>
                  <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Configuring terminal constraints for {selectedUser?.name}</DialogDescription>
               </div>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b pb-2">Module Visibility</h4>
                  <PermissionSwitch 
                    label="Student CRM Terminal" 
                    description="Allow access to the CRM module."
                    checked={selectedUser?.permissions?.showCRM ?? true}
                    onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, showCRM: v } as any)}
                  />
                  <PermissionSwitch 
                    label="POF Financial Tracker" 
                    description="Allow access to the finance module."
                    checked={selectedUser?.permissions?.showPOF ?? true}
                    onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, showPOF: v } as any)}
                  />
                  <PermissionSwitch 
                    label="Analytics & Reports" 
                    description="Allow access to business intelligence."
                    checked={selectedUser?.permissions?.showAnalytics ?? true}
                    onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, showAnalytics: v } as any)}
                  />
               </div>

               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-b pb-2">Action Permissions</h4>
                  <div className="grid grid-cols-2 gap-4">
                     <PermissionSwitch 
                        compact
                        label="Add Records" 
                        checked={selectedUser?.permissions?.canAdd ?? true}
                        onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, canAdd: v } as any)}
                      />
                      <PermissionSwitch 
                        compact
                        label="Edit Records" 
                        checked={selectedUser?.permissions?.canEdit ?? true}
                        onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, canEdit: v } as any)}
                      />
                      <PermissionSwitch 
                        compact
                        label="Delete Records" 
                        checked={selectedUser?.permissions?.canDelete ?? false}
                        onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, canDelete: v } as any)}
                      />
                      <PermissionSwitch 
                        compact
                        label="View All Data" 
                        checked={selectedUser?.permissions?.canViewAllData ?? false}
                        onCheckedChange={(v) => handleUpdatePermissions(selectedUser!.uid, { ...selectedUser?.permissions, canViewAllData: v } as any)}
                      />
                  </div>
                  <p className="text-[9px] text-slate-400 italic mt-2">"View All Data" allows seeing students across all counselors. If disabled, user only sees their assigned leads.</p>
               </div>
            </div>
          </div>

          <DialogFooter className="mt-8">
            <Button onClick={() => setIsAccessDialogOpen(false)} className="w-full h-12 bg-slate-900 font-black uppercase text-[10px] tracking-widest rounded-2xl">Synchronize Constraints</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PermissionSwitch({ label, description, checked, onCheckedChange, compact }: { label: string, description?: string, checked: boolean, onCheckedChange: (v: boolean) => void, compact?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800", compact && "p-2")}>
       <div className="space-y-0.5">
          <Label className="text-[11px] font-black uppercase tracking-tight text-slate-800 dark:text-slate-200">{label}</Label>
          {description && <p className="text-[9px] text-slate-400 font-medium leading-tight">{description}</p>}
       </div>
       <Switch checked={checked} onCheckedChange={onCheckedChange} className="data-[state=checked]:bg-primary" />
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
    if (isAdmin || isFinance || profile?.permissions?.canViewAllData) {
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
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as POFRecord[];
      setPofRecords(data);
    });

    return () => { unsubscribeStudents(); unsubscribePOF(); };
  }, [isAdmin, isFinance, isStudent, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || (newPOF.tuitionFees + newPOF.livingExpenses) <= 0) return;
    await addDoc(collection(db, "pof_records"), { 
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
    toast({ title: "Financial Tracker Initialized" });
  };

  const calculateTotalNGN = (amount: number, currency: string) => {
    if (!config || currency === 'NGN') return amount;
    const rate = config.exchangeRates[currency as keyof AppConfig['exchangeRates']] || 1;
    return amount * rate;
  };

  const getInitials = (name: any) => {
    const nameStr = String(name || '');
    return nameStr.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'S';
  };

  const filteredPof = pofRecords.filter(r => {
    const s = students.find(st => st.id === r.studentId);
    if (!s) return false;
    
    const hasAccess = isAdmin || profile?.permissions?.canViewAllData || s.counselorId === profile?.uid || s.email === profile?.email;
    if (!hasAccess) return false;

    const search = searchTerm.toLowerCase();
    const nameStr = String(s.name || "").toLowerCase();
    return nameStr.includes(search);
  });

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-96">
          <Search className="w-5 h-5 text-slate-400 ml-2" />
          <input className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-slate-400 dark:text-slate-100" placeholder="Filter by student name..." type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPof.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          const gap = record.requiredAmount - record.currentBalance;
          const gapNGN = calculateTotalNGN(gap, record.currency);
          
          return (
            <Card key={record.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-all hover:shadow-lg hover:-translate-y-1">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-primary font-bold text-sm shadow-inner border border-slate-200 dark:border-slate-800 shrink-0">
                    {getInitials(student?.name || 'S')}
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
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden shadow-inner">
                  <div className="bg-primary h-full rounded-full transition-all duration-700" style={{ width: `${percent}%` }}></div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                   <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><p className="text-[8px] uppercase font-bold text-slate-400 mb-1">Gap in Naira</p><p className="text-xs font-bold text-red-500">₦{gapNGN.toLocaleString()}</p></div>
                   <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg"><p className="text-[8px] uppercase font-bold text-slate-400 mb-1">Maturity Status</p><p className="text-xs font-bold text-slate-700 dark:text-slate-200">{record.maturityDate ? format(record.maturityDate.toDate(), 'MMM d') : 'Date TBD'}</p></div>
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
  const [data, setData] = useState({ total: 0, distribution: [] as any[], sourceData: [] as any[], moneyInPipeline: 0, funnel: [] as any[], revenueProjection: 0, counselorPerf: [] as any[] });

  useEffect(() => {
    let q;
    if (isAdmin || isFinance || profile?.permissions?.canViewAllData) { 
      q = collection(db, "students"); 
    } else { 
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || '')); 
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const students = snapshot.docs.map(doc => doc.data() as Student).filter(s => !s.isArchived);
      const funnel = [
        { name: 'Prospects', value: students.filter(s => s.status === 'Prospect').length }, 
        { name: 'Applied', value: students.filter(s => s.status === 'Applied').length }, 
        { name: 'Visa Issued', value: students.filter(s => s.status === 'Visa').length }, 
        { name: 'Travelled', value: students.filter(s => s.status === 'Travelled').length }
      ];
      const sources = students.reduce((acc: any, s) => { const src = s.source || 'Unknown'; acc[src] = (acc[src] || 0) + 1; return acc; }, {});
      setData({
        total: students.length,
        distribution: [],
        sourceData: Object.entries(sources).map(([name, count]) => ({ name, count })),
        moneyInPipeline: (funnel[1].value * 50000) + (funnel[2].value * 150000),
        funnel,
        revenueProjection: (funnel[1].value * 50000) + (funnel[2].value * 150000),
        counselorPerf: []
      });
    });
    return () => unsubscribe();
  }, [isAdmin, isFinance, profile]);

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Lead Portfolio" value={data.total} icon={<Users className="w-6 h-6" />} color="bg-white dark:bg-slate-900" />
        {(isAdmin || isFinance) && <MetricCard title="Revenue Projection" value={`₦${(data.revenueProjection / 1000000).toFixed(1)}M`} icon={<TrendingUp className="w-6 h-6 text-emerald-600" />} color="bg-white dark:bg-slate-900" />}
      </div>
      <Card className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardHeader className="px-0 pt-0">
          <CardTitle className="text-base flex items-center gap-2">
            <LineChart className="w-5 h-5 text-primary" /> 
            {isAdmin || isFinance ? 'Global Agency Funnel' : 'Personal Conversion Funnel'}
          </CardTitle>
        </CardHeader>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.funnel} layout="vertical" margin={{ left: 40, right: 40 }}>
              <XAxis type="number" hide /><YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 'bold' }} />
              <Tooltip cursor={{ fill: '#f8fafc' }} /><Bar dataKey="value" fill="#2463eb" radius={[0, 8, 8, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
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
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div><h2 className="text-3xl font-bold tracking-tight uppercase">Settings & Terminal</h2></div>
        <Button variant="destructive" onClick={handleLogout} className="rounded-xl gap-2 font-bold uppercase text-xs h-11"><LogOut className="w-4 h-4" /> Sign Out</Button>
      </div>
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl h-14 w-fit">
          <TabsTrigger value="profile" className="rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-widest">Profile</TabsTrigger>
          <TabsTrigger value="display" className="rounded-xl px-8 h-12 text-xs font-bold uppercase tracking-widest">Display</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="space-y-6">
          <Card className="rounded-2xl bg-white dark:bg-slate-900"><CardHeader><CardTitle>Personnel Identity</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2"><Label className="text-xs uppercase font-bold">Display Name</Label><Input value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="rounded-xl h-11" /></div>
                <div className="space-y-2"><Label className="text-xs uppercase font-bold">Contact Number</Label><Input value={profileForm.phoneNumber} onChange={e => setProfileForm({...profileForm, phoneNumber: e.target.value})} className="rounded-xl h-11" /></div>
              </div>
              <Button onClick={handleSaveProfile} className="w-full h-12 font-bold uppercase text-xs rounded-xl bg-primary">Synchronize Profile</Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="display" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button onClick={() => setTheme('light')} className={cn("p-6 rounded-2xl border-2", theme === 'light' ? "border-primary bg-primary/5" : "border-slate-100")}>Standard Light</button>
          <button onClick={() => setTheme('dark')} className={cn("p-6 rounded-2xl border-2", theme === 'dark' ? "border-primary bg-primary/5" : "border-slate-100")}>Modern Dark</button>
          <button onClick={() => setTheme('amoled')} className={cn("p-6 rounded-2xl border-2", theme === 'amoled' ? "border-primary bg-primary/5" : "border-slate-100")}>Pure AMOLED</button>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MetricCard({ title, value, icon, color, subValue, onClick }: any) {
  return (
    <Card 
      onClick={onClick}
      className={cn(
        "p-6 rounded-2xl shadow-sm flex flex-col justify-between h-40 transition-all border border-slate-200 dark:border-slate-800 group hover:shadow-md hover:-translate-y-0.5 cursor-pointer", 
        color === 'bg-primary text-white' ? "bg-primary text-white border-transparent" : "bg-white dark:bg-slate-900"
      )}
    >
      <div className="flex justify-between items-start">
        <div className={cn("p-3 rounded-xl shadow-inner", color === 'bg-primary text-white' ? "bg-white/10" : "bg-slate-50 dark:bg-slate-800")}>{icon}</div>
        {subValue && <Badge variant="outline" className="text-[9px] uppercase tracking-widest px-2 border-red-200 text-red-600 bg-red-50">{subValue}</Badge>}
      </div>
      <div><div className="text-4xl font-extrabold leading-none tracking-tighter mb-1.5">{value}</div><div className={cn("text-[10px] font-bold uppercase tracking-widest", color === 'bg-primary text-white' ? "text-white/70" : "text-slate-400")}>{title}</div></div>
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

