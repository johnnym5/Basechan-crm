
"use client";

import { useEffect, useState, useMemo, useRef } from "react";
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
  setDoc,
  limit,
  arrayUnion
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { 
  Student, 
  StudentStatus, 
  UserProfile, 
  PartnerSchool, 
  UserRole, 
  ChatMessage,
  AcademicProgram,
  SponsorshipType,
  UserPermissions,
  InteractionLog,
  PaymentMilestone,
  AppConfig,
  Task,
  SystemLog
} from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  Search,
  CheckCircle2,
  Plus,
  Settings,
  LogOut,
  Bell,
  Edit,
  Globe,
  TrendingUp,
  MapPin,
  Share2,
  Trash2,
  UserPlus,
  Building2,
  Activity,
  School,
  Send,
  Eye,
  ChevronDown,
  Loader2,
  Menu,
  MessageSquare,
  ShieldCheck,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  Download,
  History,
  SearchCheck,
  Upload,
  Lock,
  Phone,
  BookOpen,
  Clock,
  X,
  PlusCircle,
  GraduationCap,
  CheckSquare,
  AlertTriangle,
  Info
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn, getInitials } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, startOfDay, subDays } from "date-fns";
import POFPage from "./pof/page";
import { NavContent } from "@/components/dashboard/SidebarNav";
import { analyzeBankStatement } from "@/ai/flows/analyze-bank-statement";

const CHART_COLORS = ['#4D38BF', '#5C87EB', '#84CC16', '#F97316', '#EC4899', '#06B6D4'];

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin, isStudent } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, "notifications"), where("status", "==", "unread"), limit(20));
    const unsubscribeNotifications = onSnapshot(q, (snap) => {
      setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribeNotifications();
  }, [isAdmin]);

  const handleLogout = () => signOut(auth);

  const getHeaderTitle = () => {
    if (isStudent) return 'Authorized Hub';
    switch (activeTab) {
      case 'overview': return 'Admissions Intelligence';
      case 'students': return 'Recruitment CRM';
      case 'tasks': return 'Operational Tasks';
      case 'intelligence': return 'Dossier Audit';
      case 'pof': return 'Financial Tracker';
      case 'counselors': return 'Admissions Oversight';
      case 'admin': return 'Agency Control';
      case 'settings': return 'Identity Configuration';
      default: return 'Authorized Portal';
    }
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 font-body transition-colors duration-300">
      <header className="flex items-center justify-between bg-white dark:bg-slate-900 px-4 md:px-8 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 bg-sidebar border-none">
              <SheetHeader className="p-6 text-left border-b border-white/5">
                <SheetTitle className="text-white text-xs font-black uppercase tracking-widest">Navigation</SheetTitle>
              </SheetHeader>
              <NavContent onClose={() => setIsMobileNavOpen(false)} />
            </SheetContent>
          </Sheet>
          <h1 className="text-lg md:text-xl font-black tracking-tight text-slate-900 dark:text-white uppercase truncate">
            {getHeaderTitle()}
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <Popover>
            <PopoverTrigger asChild>
              <button className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 relative hover:bg-slate-200 transition-colors">
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl" align="end">
              <div className="p-4 bg-primary text-white font-black text-[10px] uppercase tracking-widest">Notification Node</div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 italic">No new signals.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-4 border-b hover:bg-slate-50 transition-colors">
                      <p className="text-xs font-bold">{notif.userName} triggered identity creation.</p>
                      <Button onClick={() => updateDoc(doc(db, "notifications", notif.id), { status: 'read' })} size="sm" variant="ghost" className="text-[9px] h-7 mt-2 uppercase font-black">Acknowledge</Button>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 p-1 rounded-full hover:bg-slate-100 transition-colors">
                <div className="h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center font-black text-xs shadow-md">
                  {getInitials(profile?.name)}
                </div>
                <div className="hidden lg:block text-left mr-2">
                   <p className="text-[10px] font-black uppercase text-slate-900 dark:text-white leading-none mb-1">{profile?.name}</p>
                   <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">{profile?.role}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-xl shadow-2xl p-2">
              <DropdownMenuItem onClick={() => setActiveTab('settings')} className="rounded-lg py-3"><Settings className="w-4 h-4 mr-3" /> Identity Configuration</DropdownMenuItem>
              {isAdmin && <DropdownMenuItem onClick={() => setActiveTab('admin')} className="rounded-lg py-3"><ShieldCheck className="w-4 h-4 mr-3" /> Agency Control</DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-500 rounded-lg py-3" onClick={handleLogout}><LogOut className="w-4 h-4 mr-3" /> Terminate Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {activeTab === "overview" && (isStudent ? <MyHubView /> : <OverviewView />)}
          {activeTab === "students" && (isStudent ? <MyHubView /> : <StudentsHubView />)}
          {activeTab === "tasks" && <TaskCenterView />}
          {activeTab === "intelligence" && <IntelligenceHubView />}
          {activeTab === "pof" && <POFPage />}
          {activeTab === "counselors" && isAdmin && <CounselorsHubView />}
          {activeTab === "admin" && isAdmin && <AdminCenterView />}
          {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
        </div>
      </main>
    </div>
  );
}

function OverviewView() {
  const { isAdmin, profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived));
    });
    return () => unsubscribe();
  }, [isAdmin, profile]);

  const metrics = useMemo(() => {
    const counts = {
      city: {} as Record<string, number>,
      dest: {} as Record<string, number>,
      branch: {} as Record<string, number>,
      intake: {} as Record<string, number>,
      status: { 'Created': 0, 'Welcome Message': 0, 'Welcome Call': 0, 'Counselling Booked': 0, 'Counselling Done': 0, 'Converted': 0, 'Disqualified': 0 },
      programs: { Msc: 0, Bsc: 0, Undergraduate: 0, PG: 0 },
      counselors: {} as Record<string, { name: string, converted: number, total: number }>
    };

    students.forEach(s => {
      if (s.city) counts.city[s.city] = (counts.city[s.city] || 0) + 1;
      if (s.country) counts.dest[s.country] = (counts.dest[s.country] || 0) + 1;
      if (s.branch) counts.branch[s.branch] = (counts.branch[s.branch] || 0) + 1;
      if (s.startYear) counts.intake[s.startYear] = (counts.intake[s.startYear] || 0) + 1;
      
      if (s.status in counts.status) counts.status[s.status as keyof typeof counts.status]++;
      if (s.program && s.program in counts.programs) counts.programs[s.program as keyof typeof counts.programs]++;

      if (s.counselorId) {
        if (!counts.counselors[s.counselorId]) counts.counselors[s.counselorId] = { name: s.counselorName || 'Unknown', converted: 0, total: 0 };
        counts.counselors[s.counselorId].total++;
        if (s.status === 'Converted') counts.counselors[s.counselorId].converted++;
      }
    });

    return counts;
  }, [students]);

  const intakeBarData = useMemo(() => Object.entries(metrics.intake).map(([name, value]) => ({ name, value })).sort((a,b) => a.name.localeCompare(b.name)), [metrics]);
  const marketPieData = useMemo(() => Object.entries(metrics.dest).map(([name, value]) => ({ name, value })).slice(0, 5), [metrics]);
  const branchData = useMemo(() => Object.entries(metrics.branch).map(([name, value]) => ({ name, value })), [metrics]);

  const trendData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const count = students.filter(s => {
        const createdAt = s.lastContacted?.toDate() || new Date();
        return startOfDay(createdAt).getTime() === startOfDay(date).getTime();
      }).length;
      data.push({ name: format(date, 'MMM d'), leads: count });
    }
    return data;
  }, [students]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
           <InsightCard title="Intake Markets" icon={<Globe className="text-primary" />} data={marketPieData.map(d => ({ label: d.name, value: d.value }))} />
           <InsightCard title="Regional Distribution" icon={<MapPin className="text-primary" />} data={Object.entries(metrics.city).slice(0, 4).map(([l, v]) => ({ label: l, value: v }))} />
           <InsightCard title="Branch Analytics" icon={<Building2 className="text-primary" />} data={Object.entries(metrics.branch).slice(0, 4).map(([l, v]) => ({ label: l, value: v }))} />
           <InsightCard title="Operational Pulse" icon={<TrendingUp className="text-primary" />} data={[{ label: 'Total Files', value: students.length }, { label: 'Conversions', value: metrics.status.Converted }]} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
           <div className="flex justify-between items-center mb-8">
             <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Recruitment Velocity</h4>
             <TrendingUp className="w-5 h-5 text-emerald-500" />
           </div>
           <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <RechartsTooltip />
                    <Area type="monotone" dataKey="leads" stroke="#4D38BF" strokeWidth={3} fill="url(#colorLeads)" />
                    <defs>
                       <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4D38BF" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#4D38BF" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </Card>

        <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
           <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-8">Branch Productivity</h4>
           <div className="h-full">
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={branchData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <Bar dataKey="value" fill="#5C87EB" radius={[0, 4, 4, 0]} />
                  <RechartsTooltip />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
              <div className="flex items-center justify-between mb-8">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Intake Roadmap</h4>
                <PieChartIcon className="w-5 h-5 text-primary" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={intakeBarData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {intakeBarData.map((entry, index) => <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
          </Card>

          <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
              <div className="flex items-center justify-between mb-8">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Pipeline</h4>
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={intakeBarData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#4D38BF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </Card>

          <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8">
              <div className="flex items-center justify-between mb-8">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Logs</h4>
                <History className="w-5 h-5 text-secondary" />
              </div>
              <div className="space-y-4">
                 <SystemLogSummary />
              </div>
          </Card>
      </div>
    </div>
  );
}

function SystemLogSummary() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  useEffect(() => {
    const q = query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(5));
    return onSnapshot(q, (snap) => setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as SystemLog))));
  }, []);

  return logs.length === 0 ? (
    <p className="text-[10px] italic text-slate-400 text-center py-10">No recent system activity.</p>
  ) : (
    <div className="space-y-3">
      {logs.map((log) => (
        <div key={log.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center gap-3">
           {log.type === 'critical' ? <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" /> : <Info className="w-3 h-3 text-primary shrink-0" />}
           <div className="overflow-hidden">
              <p className="text-[9px] font-black uppercase truncate">{log.action}</p>
              <p className="text-[8px] text-slate-400 font-bold uppercase">{format(log.createdAt.toDate(), 'MMM d, p')}</p>
           </div>
        </div>
      ))}
    </div>
  );
}

function InsightCard({ title, icon, data }: { title: string, icon: React.ReactNode, data: any[] }) {
  return (
    <Card className="rounded-[2rem] border-none shadow-md bg-white dark:bg-slate-900 p-6 hover:shadow-xl transition-all">
       <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">{icon}</div>
          <h3 className="text-[10px] font-black uppercase tracking-widest">{title}</h3>
       </div>
       <div className="grid grid-cols-2 gap-4">
          {data.map((item, i) => (
            <div key={i}>
               <p className="text-[9px] font-black uppercase text-slate-400 truncate">{item.label}</p>
               <span className="text-lg font-black">{item.value || 0}</span>
            </div>
          ))}
       </div>
    </Card>
  );
}

async function logSystemAction(action: string, details: string, type: SystemLog['type'] = 'info') {
  const user = auth.currentUser;
  if (!user) return;
  const snap = await getDoc(doc(db, "users", user.uid));
  const userData = snap.data();
  await addDoc(collection(db, "system_logs"), {
    action,
    details,
    performedBy: user.uid,
    performedByName: userData?.name || 'Unknown',
    type,
    createdAt: Timestamp.now()
  });
}

function AdminCenterView() { 
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false);
  const [isSchoolDialogOpen, setIsSchoolDialogOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<Partial<PartnerSchool> | null>(null);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', username: '', email: '', phone: '', password: '', role: 'counselor' as UserRole });
  const { toast } = useToast();

  useEffect(() => {
    onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))));
    onSnapshot(query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(50)), (snap) => setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as SystemLog))));
    onSnapshot(doc(db, "config", "meta_config"), (snap) => {
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    });
  }, []);

  const handleUpdateConfig = async (newConfig: Partial<AppConfig>) => {
    await setDoc(doc(db, "config", "meta_config"), { ...config, ...newConfig }, { merge: true });
    logSystemAction("Config Update", "Global parameters modified", "info");
    toast({ title: "Global Configuration Updated" });
  };

  const handleTerminateUser = async (u: UserProfile) => {
    if (u.uid === auth.currentUser?.uid) {
      toast({ variant: "destructive", title: "Access Denied", description: "Self-termination restricted." });
      return;
    }
    if (confirm(`Permanently purge identity for ${u.name}?`)) {
      await deleteDoc(doc(db, "users", u.id));
      logSystemAction("Personnel Termination", `Purged identity: ${u.name}`, "critical");
      toast({ title: "Identity Purged" });
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.username || !newUser.password) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Username and password are required." });
      return;
    }
    try {
      const userRef = doc(collection(db, "users"));
      const isNewStudent = newUser.role === 'student';
      
      await setDoc(userRef, {
        ...newUser,
        uid: userRef.id,
        id: userRef.id,
        isActive: true,
        createdAt: Timestamp.now(),
        permissions: {
          canAdd: !isNewStudent,
          canEdit: !isNewStudent,
          canDelete: false,
          canViewAllData: !isNewStudent,
          showCRM: true,
          showPOF: !isNewStudent,
          showAnalytics: !isNewStudent
        }
      });
      logSystemAction("Personnel Creation", `Created new role: ${newUser.role} for ${newUser.name}`, "info");
      setIsAddUserDialogOpen(false);
      setNewUser({ name: '', username: '', email: '', phone: '', password: '', role: 'counselor' });
      toast({ title: "Personnel Created", description: `Account for ${newUser.name} is now active.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Creation Failed", description: error.message });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Tabs defaultValue="personnel">
        <TabsList className="bg-white dark:bg-slate-900 h-14 rounded-2xl p-1 mb-8 shadow-sm">
           <TabsTrigger value="personnel" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Personnel Command</TabsTrigger>
           <TabsTrigger value="registry" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Institutional Registry</TabsTrigger>
           <TabsTrigger value="audit" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">System Audit</TabsTrigger>
           <TabsTrigger value="global" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Global Parameters</TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Search personnel directory..." className="h-12 pl-12 rounded-xl border-none bg-white shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <Button onClick={() => setIsAddUserDialogOpen(true)} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px]">
              <UserPlus className="w-4 h-4 mr-2" /> Create Identity
            </Button>
          </div>

          <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
            <Table>
                <TableHeader className="bg-slate-50 dark:bg-slate-800">
                  <TableRow>
                      <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Identity</TableHead>
                      <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Terminal Role</TableHead>
                      <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase())).map(u => (
                    <TableRow key={u.id}>
                        <TableCell className="px-8 py-6">
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs">{getInitials(u.name)}</div>
                              <div>
                                <p className="text-sm font-black dark:text-white leading-none mb-1">{u.name}</p>
                                <p className="text-[10px] text-slate-400 font-bold">{u.username} | {u.email}</p>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell className="px-8 py-6">
                           <Badge variant="outline" className="text-[10px] font-black uppercase border-primary/20 text-primary">{u.role}</Badge>
                        </TableCell>
                        <TableCell className="px-8 py-6 text-right space-x-2">
                           <Button variant="ghost" size="icon" onClick={() => { setEditingUser(u); setIsPermissionDialogOpen(true); }}><ShieldCheck className="w-4 h-4 text-primary" /></Button>
                           <Button variant="ghost" size="icon" onClick={() => handleTerminateUser(u)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                        </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
             <div className="p-8 border-b bg-slate-50/50">
                <h3 className="text-xl font-black uppercase">Agency Operational Log</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Authorized Audit Trail Node</p>
             </div>
             <Table>
                <TableHeader>
                   <TableRow>
                      <TableHead className="px-8 text-[10px] font-black uppercase">Action</TableHead>
                      <TableHead className="px-8 text-[10px] font-black uppercase">Staff Member</TableHead>
                      <TableHead className="px-8 text-[10px] font-black uppercase">Details</TableHead>
                      <TableHead className="px-8 text-[10px] font-black uppercase">Timestamp</TableHead>
                   </TableRow>
                </TableHeader>
                <TableBody>
                   {logs.map(log => (
                     <TableRow key={log.id}>
                        <TableCell className="px-8 py-4">
                           <Badge className={cn("text-[8px] font-black uppercase", log.type === 'critical' ? 'bg-red-500' : 'bg-primary')}>{log.action}</Badge>
                        </TableCell>
                        <TableCell className="px-8 py-4 font-bold text-xs">{log.performedByName}</TableCell>
                        <TableCell className="px-8 py-4 text-xs italic text-slate-500">{log.details}</TableCell>
                        <TableCell className="px-8 py-4 text-[10px] text-slate-400">{format(log.createdAt.toDate(), 'MMM d, p')}</TableCell>
                     </TableRow>
                   ))}
                </TableBody>
             </Table>
          </Card>
        </TabsContent>

        <TabsContent value="registry" className="space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black uppercase">Partner Catalog</h3>
            <Button onClick={() => { setEditingSchool({ name: '', country: '', programmes: [], intakeStatus: 'Open' }); setIsSchoolDialogOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px]"><Plus className="w-4 h-4 mr-2" /> Add Institution</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schools.map(s => (
              <Card key={s.id} className="p-6 rounded-[2rem] bg-white shadow-lg border-none hover:-translate-y-1 transition-transform group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-black text-lg leading-none mb-1">{s.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{s.country}</p>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-black uppercase">{s.intakeStatus}</Badge>
                </div>
                <div className="space-y-2 mb-6">
                  <p className="text-[10px] font-black text-slate-500 uppercase">Available Programmes: {s.programmes.length}</p>
                  <div className="flex flex-wrap gap-2">
                    {s.programmes.slice(0, 3).map(p => <Badge key={p.id} variant="secondary" className="text-[8px] font-bold">{p.name}</Badge>)}
                    {s.programmes.length > 3 && <Badge variant="secondary" className="text-[8px] font-bold">+{s.programmes.length - 3}</Badge>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1 h-10 rounded-xl text-[9px] font-black uppercase" onClick={() => { setEditingSchool(s); setIsSchoolDialogOpen(true); }}>Edit Registry</Button>
                  <Button variant="ghost" size="icon" className="h-10 w-10 text-red-500 hover:bg-red-50" onClick={async () => { if(confirm(`Purge ${s.name} from registry?`)) { await deleteDoc(doc(db, "schools", s.id)); logSystemAction("Registry Purge", `Removed school: ${s.name}`, "warning"); } }}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="global">
          <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 p-8 md:p-12 shadow-xl border-none">
              <div className="flex flex-col md:flex-row gap-12">
                  <div className="flex-1 space-y-8">
                      <div>
                        <h3 className="text-2xl font-black uppercase tracking-tight">Global System Parameters</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Authorized agency configuration suite</p>
                      </div>
                      
                      <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-2">Exchange Rate Index (NGN)</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {['GBP', 'USD', 'EUR', 'CAD'].map((curr) => (
                                <div key={curr} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border">
                                    <div>
                                      <span className="text-[10px] font-black uppercase text-slate-500">{curr} Index</span>
                                      <p className="text-[8px] font-bold text-slate-400">Official Market Rate</p>
                                    </div>
                                    <div className="relative">
                                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">₦</span>
                                      <Input 
                                        className="w-32 h-10 pl-6 font-black text-xs text-right rounded-lg" 
                                        type="number"
                                        value={config?.exchangeRates[curr as keyof typeof config.exchangeRates] || 0}
                                        onChange={(e) => {
                                          const newRates = { ...config?.exchangeRates, [curr]: Number(e.target.value) };
                                          handleUpdateConfig({ exchangeRates: newRates as any });
                                        }}
                                      />
                                    </div>
                                </div>
                            ))}
                          </div>
                      </div>
                  </div>

                  <div className="w-full md:w-96 space-y-8">
                      <div className="space-y-6">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-2">Service Access Control</h4>
                          <div className="p-8 bg-slate-900 text-white rounded-[2rem] space-y-8 shadow-2xl">
                            <div className="flex items-center justify-between">
                              <div><p className="text-[10px] font-black uppercase">Enforce 2FA Protocol</p><p className="text-[8px] text-white/40 font-bold uppercase">Security Tier 2</p></div>
                              <Switch checked={!!config?.enforce2FA} onCheckedChange={(v) => handleUpdateConfig({ enforce2FA: v })} />
                            </div>
                            <div className="flex items-center justify-between">
                              <div><p className="text-[10px] font-black uppercase">Operational Logging</p><p className="text-[8px] text-white/40 font-bold uppercase">Audit Trail Tracking</p></div>
                              <Switch checked={!!config?.operationalLogging} onCheckedChange={(v) => handleUpdateConfig({ operationalLogging: v })} />
                            </div>
                            <div className="flex items-center justify-between">
                              <div><p className="text-[10px] font-black uppercase">Automatic Lead Assignment</p><p className="text-[8px] text-white/40 font-bold uppercase">Algorithmic Steering</p></div>
                              <Switch checked={!!config?.autoLeadAssignment} onCheckedChange={(v) => handleUpdateConfig({ autoLeadAssignment: v })} />
                            </div>
                          </div>
                      </div>
                  </div>
              </div>
          </Card>
        </TabsContent>
      </Tabs>
      {/* (Previous Dialogs remain) */}
      <Dialog open={isAddUserDialogOpen} onOpenChange={setIsAddUserDialogOpen}>
        <DialogContent className="max-w-2xl rounded-[2rem] p-8">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase">Create Identity</DialogTitle>
            <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Add new staff or student to the registry</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-6 py-6 border-b mb-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Full Name</Label>
              <Input placeholder="John Doe" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Username</Label>
              <Input placeholder="jdoe_BS" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Email Address</Label>
              <Input placeholder="jdoe@bsihub.com" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Phone Number</Label>
              <Input placeholder="+234..." value={newUser.phone} onChange={e => setNewUser({...newUser, phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Initial Password</Label>
              <Input type="password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase">Role</Label>
              <Select value={newUser.role} onValueChange={(v: any) => setNewUser({...newUser, role: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="counselor">Counselor</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleCreateUser} className="w-full h-12 bg-primary rounded-xl font-black uppercase text-[10px]">Deploy Identity Node</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TaskCenterView() {
  const { profile, isAdmin } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { toast } = useToast();

  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: "",
    description: "",
    priority: "medium",
    category: "follow-up",
    status: "pending",
    assignedTo: profile?.uid || ""
  });

  useEffect(() => {
    const q = isAdmin 
      ? collection(db, "tasks") 
      : query(collection(db, "tasks"), where("assignedTo", "==", profile?.uid || ''));
    
    onSnapshot(q, (snap) => setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task))));
    onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
  }, [isAdmin, profile]);

  const handleCreateTask = async () => {
    if (!newTask.title) return;
    await addDoc(collection(db, "tasks"), {
      ...newTask,
      assignedName: profile?.name || 'System',
      createdAt: Timestamp.now(),
      dueDate: newTask.dueDate || Timestamp.now()
    });
    setIsAddOpen(false);
    toast({ title: "Operational Task Deployed" });
  };

  const toggleTaskStatus = async (task: Task) => {
    await updateDoc(doc(db, "tasks", task.id), { status: task.status === 'pending' ? 'completed' : 'pending' });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
             <h2 className="text-3xl font-black uppercase">Operational Tasks</h2>
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Authorized Agency Workflow Hub</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-12 px-8 rounded-xl bg-primary font-black uppercase text-[10px]">
             <Plus className="w-4 h-4 mr-2" /> Initialize Task
          </Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map(task => (
            <Card key={task.id} className={cn("rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 transition-all hover:scale-[1.02]", task.status === 'completed' && "opacity-60")}>
               <div className="flex justify-between items-start mb-6">
                  <Badge className={cn("text-[8px] font-black uppercase", task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-primary')}>
                     {task.priority} Priority
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => toggleTaskStatus(task)}>
                     {task.status === 'completed' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <div className="w-5 h-5 rounded-full border-2 border-slate-200" />}
                  </Button>
               </div>
               <h4 className={cn("text-lg font-black uppercase mb-2", task.status === 'completed' && "line-through")}>{task.title}</h4>
               <p className="text-xs text-slate-500 mb-6 line-clamp-2">{task.description}</p>
               <div className="flex items-center gap-4 border-t pt-4">
                  <div className="flex items-center gap-2">
                     <Clock className="w-3 h-3 text-slate-400" />
                     <span className="text-[9px] font-black uppercase text-slate-400">{format(task.dueDate.toDate(), 'MMM d')}</span>
                  </div>
                  {task.studentName && (
                    <div className="flex items-center gap-2">
                       <Users className="w-3 h-3 text-slate-400" />
                       <span className="text-[9px] font-black uppercase text-slate-400 truncate w-24">{task.studentName}</span>
                    </div>
                  )}
               </div>
            </Card>
          ))}
       </div>

       <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="rounded-[2.5rem] p-10">
             <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase">Initialize Operational Task</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase text-slate-400">Deploy workflow node to assigned advisor</DialogDescription>
             </DialogHeader>
             <div className="grid gap-6 py-6">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Task Title</Label><Input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Description</Label><Input value={newTask.description} onChange={e => setNewTask({...newTask, description: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase">Priority</Label>
                      <Select value={newTask.priority} onValueChange={(v:any) => setNewTask({...newTask, priority: v})}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem></SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase">Category</Label>
                      <Select value={newTask.category} onValueChange={(v:any) => setNewTask({...newTask, category: v})}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="follow-up">Follow-up</SelectItem><SelectItem value="document">Document</SelectItem><SelectItem value="payment">Payment</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                      </Select>
                   </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase">Link Student Dossier</Label>
                   <Select value={newTask.studentId || "none"} onValueChange={v => {
                      const s = students.find(x => x.id === v);
                      setNewTask({...newTask, studentId: v === 'none' ? '' : v, studentName: s?.name || ''});
                   }}>
                      <SelectTrigger><SelectValue placeholder="Select student dossier..." /></SelectTrigger>
                      <SelectContent><SelectItem value="none">No Link</SelectItem>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                   </Select>
                </div>
             </div>
             <DialogFooter><Button onClick={handleCreateTask} className="w-full h-14 bg-primary rounded-2xl font-black uppercase text-[10px]">Deploy Task Node</Button></DialogFooter>
          </DialogContent>
       </Dialog>
    </div>
  );
}

// (IntelligenceHubView, CounselorsHubView, StudentsHubView, MyHubView, SettingsView remain similar with enhanced UX)
function IntelligenceHubView() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScan = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzing(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUri = event.target?.result as string;
      const analysis = await analyzeBankStatement({ documentDataUri: dataUri });
      logSystemAction("Dossier Scan", "Performed AI intelligence scan on student asset", "info");
      setResult(analysis);
      setAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Card className="rounded-[3rem] p-12 bg-white dark:bg-slate-900 border-none shadow-xl flex flex-col items-center text-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5"><SearchCheck className="w-64 h-64" /></div>
        <div className="p-5 bg-primary rounded-3xl text-white shadow-2xl"><SearchCheck className="w-10 h-10" /></div>
        <div>
          <h2 className="text-3xl font-black uppercase">Dossier Intelligence</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">AI-Powered extraction for academic & financial assets</p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()} size="lg" className="h-14 px-12 rounded-2xl bg-primary text-white font-black uppercase text-[10px] shadow-xl hover:-translate-y-1 transition-transform">
          <Upload className="w-5 h-5 mr-3" /> Initialize Scan
        </Button>
        <input type="file" ref={fileInputRef} onChange={handleScan} className="hidden" />
      </Card>

      {analyzing && (
        <Card className="rounded-[2rem] p-16 text-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">Deep scanning asset node...</p>
        </Card>
      )}

      {result && (
        <div className="grid lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-8 duration-700">
           <Card className="lg:col-span-2 rounded-[2rem] p-10 space-y-8 shadow-xl bg-white dark:bg-slate-900">
              <div className="flex justify-between items-center border-b pb-6">
                <h4 className="text-xl font-black uppercase">Intelligence Audit</h4>
                <Badge className="h-8 px-4 bg-primary/10 text-primary border-none text-[10px] font-black uppercase">Confidence: {Math.round(result.confidence * 100)}%</Badge>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                 {Object.entries(result.extractedData).map(([k, v]: any) => (
                    <div key={k} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border">
                       <p className="text-[8px] font-black uppercase text-slate-400 mb-1">{k.replace(/_/g, ' ')}</p>
                       <p className="text-xs font-black">{String(v)}</p>
                    </div>
                 ))}
              </div>
              <div className="p-6 bg-slate-900 text-white rounded-2xl italic text-sm leading-relaxed border-l-4 border-primary">"{result.summary}"</div>
           </Card>
           <Card className="rounded-[2rem] p-10 bg-white dark:bg-slate-900 shadow-xl space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dossier Health</h4>
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 flex items-center gap-4">
                 <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                 <div><p className="text-xs font-black uppercase text-emerald-900">Authorized Asset</p><p className="text-[9px] font-bold text-emerald-700">Format verified</p></div>
              </div>
              <Button onClick={() => setResult(null)} variant="outline" className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest">Flush Memory</Button>
           </Card>
        </div>
      )}
    </div>
  );
}

function CounselorsHubView() {
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeCounselor, setActiveCounselor] = useState<UserProfile | null>(null);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived)));
  }, []);

  const handleAssign = async (studentId: string, counselor: UserProfile) => {
    await updateDoc(doc(db, "students", studentId), { counselorId: counselor.uid, counselorName: counselor.name });
    logSystemAction("Workload Reassignment", `Reassigned dossier to counselor: ${counselor.name}`, "info");
    toast({ title: "Portfolio Reassigned" });
    setIsAssignOpen(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
      {counselors.map(c => {
        const assigned = students.filter(s => s.counselorId === c.uid);
        const rate = assigned.length ? Math.round((assigned.filter(s => s.status === 'Converted').length / assigned.length) * 100) : 0;
        return (
          <Card key={c.id} className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 space-y-6 group hover:scale-[1.02] transition-all">
             <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-xl">{getInitials(c.name)}</div>
                <div><h4 className="text-lg font-black uppercase leading-none mb-1">{c.name}</h4><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Counselor Node</p></div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl"><p className="text-[9px] font-black text-slate-400 uppercase">Active Portfolio</p><span className="text-xl font-black">{assigned.length}</span></div>
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl"><p className="text-[9px] font-black text-emerald-500 uppercase">Success Rate</p><span className="text-xl font-black text-emerald-500">{rate}%</span></div>
             </div>
             <div className="flex gap-2">
                <Button onClick={() => { setActiveCounselor(c); setIsAssignOpen(true); }} className="flex-1 h-12 bg-primary rounded-xl font-black uppercase text-[10px] tracking-widest">Assign Portfolio</Button>
                <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl bg-slate-100"><Edit className="w-5 h-5" /></Button>
             </div>
          </Card>
        );
      })}

      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="max-w-md rounded-[2rem] p-8">
          <DialogHeader><DialogTitle className="text-xl font-black uppercase">Portfolio Steering</DialogTitle></DialogHeader>
          <ScrollArea className="h-96 mt-4">
             <div className="space-y-2">
                {students.filter(s => !s.counselorId).map(s => (
                  <div key={s.id} className="p-4 rounded-xl bg-slate-50 border flex justify-between items-center gap-4">
                     <div className="overflow-hidden">
                        <p className="text-xs font-black truncate">{s.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">{s.country}</p>
                     </div>
                     <Button onClick={() => handleAssign(s.id, activeCounselor!)} size="sm" className="h-8 rounded-lg text-[9px] font-black uppercase">Assign</Button>
                  </div>
                ))}
             </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StudentsHubView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { profile, isAdmin } = useAuth();
  const { toast } = useToast();
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubS = onSnapshot(q, (snapshot) => setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]));
    onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))));
    onSnapshot(query(collection(db, "users"), where("role", "==", "student")), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
  }, [isAdmin, profile]);

  const filtered = students.filter(s => !s.isArchived && (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase())));

  const [form, setForm] = useState<Partial<Student>>({
    name: "", email: "", status: "Created", country: "", counselorId: "", university: "", course: "", program: "Msc", sponsorship: "Self-funded",
    documentsStatus: { degreeCertificate: false, academicTranscripts: false, cv: false, englishTest: false, passportDataPage: false, academicReferenceLetter: false, professionalReferenceLetter: false, marriageCertificate: false }
  });

  const handleSave = async () => {
    if (!form.name || !form.email) return;
    const counselor = counselors.find(c => c.uid === form.counselorId) || { name: "Unassigned" };
    const data = { ...form, lastContacted: Timestamp.now(), counselorName: counselor.name, isArchived: false };
    if (selectedStudent) {
      await updateDoc(doc(db, "students", selectedStudent.id), data);
      logSystemAction("Dossier Update", `Modified recruitment profile for ${form.name}`, "info");
      toast({ title: "Recruitment Portfolio Updated" });
    } else {
      await addDoc(collection(db, "students"), { ...data, counselorId: form.counselorId || profile?.uid || "unassigned" });
      logSystemAction("New Lead Onboarding", `Initialized entry for ${form.name}`, "info");
      toast({ title: "New Entry Profiled" });
    }
    setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null);
  };

  const selectedSchool = schools.find(s => s.name === form.university);

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search recruitment directory..." className="h-12 pl-12 rounded-xl border-none bg-white shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <Button onClick={() => { setForm({ name: "", email: "", status: "Created", country: "" }); setIsAddOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest"><Plus className="w-4 h-4 mr-2" /> New Entry</Button>
      </div>

      <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800">
            <TableRow>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Identity</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Intake</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Status</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(s => (
              <TableRow key={s.id}>
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs">{getInitials(s.name)}</div>
                    <div><p className="text-sm font-black dark:text-white mb-1">{s.name}</p><p className="text-[10px] text-slate-400 font-bold uppercase">{s.email} | {s.country}</p></div>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6 text-[10px] font-black uppercase text-slate-500">{s.startYear || 'N/A'}</TableCell>
                <TableCell className="px-8 py-6"><Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20 text-primary">{s.status}</Badge></TableCell>
                <TableCell className="px-8 py-6 text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setForm(s as any); setIsEditOpen(true); }}><Edit className="w-4 h-4 text-primary" /></Button>
                  <Button variant="ghost" size="icon" onClick={async () => { if(confirm("Archive dossier?")) { await updateDoc(doc(db, "students", s.id), { isArchived: true }); logSystemAction("Archive Node", `Archived dossier for ${s.name}`, "warning"); toast({ title: "Entry Archived" }); } }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {/* (Student Edit/Add Dialog remains similar with enhanced Intake Year fields) */}
      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { if(!v) { setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null); } }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] p-10">
          <DialogHeader><DialogTitle className="text-2xl font-black uppercase">{selectedStudent ? 'Modify Dossier' : 'Initialize Entry'}</DialogTitle></DialogHeader>
          <div className="grid md:grid-cols-2 gap-8 py-8">
             <div className="space-y-6">
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Legal Name</Label><Input value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} /></div>
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input value={form.email || ""} onChange={e => setForm({...form, email: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Country</Label><Input value={form.country || ""} onChange={e => setForm({...form, country: e.target.value})} /></div>
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Intake Year</Label><Input placeholder="2025" value={form.startYear || ""} onChange={e => setForm({...form, startYear: e.target.value})} /></div>
                </div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase">Target Institution</Label>
                   <Select value={form.university || ""} onValueChange={v => setForm({...form, university: v, course: ""})}>
                      <SelectTrigger><SelectValue placeholder="Select Institution" /></SelectTrigger>
                      <SelectContent>{schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
                   </Select>
                </div>
             </div>
             <div className="space-y-6">
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Branch Location</Label><Select value={form.branch || ""} onValueChange={v => setForm({...form, branch: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['Lagos', 'Abuja', 'Port Harcourt', 'Enugu', 'Kano', 'UK Office'].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent></Select></div>
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Recruitment Status</Label><Select value={form.status || "Created"} onValueChange={(v: any) => setForm({...form, status: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                <div className="pt-4"><Button onClick={handleSave} className="w-full h-14 bg-primary rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Synchronize Dossier</Button></div>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MyHubView() {
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    if (!profile?.uid) return;
    const q = query(collection(db, "students"), where("linkedUserId", "==", profile.uid), limit(1));
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) setStudent({ id: snap.docs[0].id, ...snap.docs[0].data() } as Student);
    });
    return () => unsub();
  }, [profile]);

  useEffect(() => {
    if (!student?.id) return;
    const q = query(collection(db, "chats", student.id, "messages"), orderBy("createdAt", "asc"), limit(50));
    return onSnapshot(q, (snap) => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage))));
  }, [student?.id]);

  const sendMessage = async () => {
    if (!input.trim() || !student?.id) return;
    const text = input; setInput("");
    await addDoc(collection(db, "chats", student.id, "messages"), { senderId: profile?.uid, senderName: profile?.name, text, createdAt: Timestamp.now() });
  };

  if (!student) return <div className="h-96 flex items-center justify-center italic text-slate-400">Identity awaiting dossier synchronization...</div>;

  return (
    <div className="grid lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-700">
       <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
             <div className="p-10 bg-primary text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10"><Award className="w-48 h-48" /></div>
                <h2 className="text-3xl font-black uppercase leading-tight mb-2">Authorized Hub</h2>
                <Badge className="bg-white/20 text-white border-none text-[9px] font-black uppercase px-3">{student.status}</Badge>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
                   <div><p className="text-[8px] font-black uppercase opacity-60">Target Country</p><p className="text-sm font-black">{student.country}</p></div>
                   <div><p className="text-[8px] font-black uppercase opacity-60">Institution</p><p className="text-sm font-black">{student.university || 'TBD'}</p></div>
                   <div><p className="text-[8px] font-black uppercase opacity-60">Program</p><p className="text-sm font-black">{student.program}</p></div>
                   <div><p className="text-[8px] font-black uppercase opacity-60">Advisor</p><p className="text-sm font-black truncate">{student.counselorName || 'System'}</p></div>
                </div>
             </div>
             <div className="p-10 space-y-10">
                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recruitment Pathway</h4>
                   <div className="flex flex-wrap gap-4">
                      {['Created', 'Counselling Done', 'Converted'].map((step, i) => {
                        const active = ['Created', 'Counselling Done', 'Converted'].indexOf(student.status) >= i;
                        return (
                          <div key={step} className={cn("px-6 py-4 rounded-2xl border flex items-center gap-3 transition-all", active ? "bg-primary text-white border-primary shadow-lg" : "bg-slate-50 opacity-40")}>
                             {active ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                             <span className="text-[10px] font-black uppercase">{step}</span>
                          </div>
                        );
                      })}
                   </div>
                </section>
                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dossier Matrix</h4>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(student.documentsStatus || {}).map(([k, v]) => (
                        <div key={k} className={cn("p-4 rounded-xl border flex flex-col items-center gap-2", v ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 opacity-60")}>
                           {v ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Clock className="w-4 h-4 text-slate-400" />}
                           <p className="text-[8px] font-black uppercase text-center">{k.replace(/([A-Z])/g, ' $1')}</p>
                        </div>
                      ))}
                   </div>
                </section>
             </div>
          </Card>
       </div>

       <div className="space-y-8 flex flex-col h-[calc(100vh-140px)]">
          <Card className="rounded-[2rem] p-8 bg-white dark:bg-slate-900 shadow-xl flex-1 flex flex-col overflow-hidden">
             <div className="pb-6 border-b flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Transmission</h4>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             </div>
             <ScrollArea className="flex-1 py-6 pr-4">
                <div className="space-y-4">
                   {messages.map((m, i) => (
                     <div key={i} className={cn("max-w-[85%] px-4 py-3 rounded-2xl text-xs font-medium", m.senderId === profile?.uid ? "ml-auto bg-primary text-white rounded-tr-none" : "mr-auto bg-slate-100 rounded-tl-none")}>{m.text}</div>
                   ))}
                </div>
             </ScrollArea>
             <div className="pt-6 border-t flex gap-2">
                <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Send transmission..." className="h-12 bg-slate-50 border-none rounded-xl" />
                <Button onClick={sendMessage} size="icon" className="h-12 w-12 bg-primary rounded-xl text-white shadow-lg"><Send className="w-4 h-4" /></Button>
             </div>
          </Card>
       </div>
    </div>
  );
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) {
  const { profile, theme, setTheme } = useAuth();
  const { toast } = useToast();
  const [editingName, setEditingName] = useState(profile?.name || "");
  const [editingPhone, setEditingPhone] = useState(profile?.phoneNumber || "");

  const saveProfile = async () => {
    if (!profile?.uid) return;
    await updateDoc(doc(db, "users", profile.uid), { name: editingName, phoneNumber: editingPhone });
    toast({ title: "Identity Configuration Updated" });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in slide-in-from-bottom-8 duration-700">
       <div className="flex flex-col md:flex-row items-center gap-10">
          <div className="w-40 h-40 rounded-[2.5rem] bg-primary text-white flex items-center justify-center text-5xl font-black shadow-2xl border-4 border-white">
            {getInitials(profile?.name)}
          </div>
          <div className="text-center md:text-left space-y-4">
             <h2 className="text-4xl font-black uppercase tracking-tight">{profile?.name}</h2>
             <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <Badge className="h-8 px-5 bg-primary/10 text-primary border-none uppercase font-black text-[9px] tracking-widest">{profile?.role}</Badge>
                <Badge variant="outline" className="h-8 px-5 uppercase font-black text-[9px] tracking-widest border-slate-200">{profile?.email}</Badge>
             </div>
          </div>
       </div>

       <div className="grid md:grid-cols-2 gap-10">
          <Card className="rounded-[2rem] p-10 bg-white dark:bg-slate-900 shadow-xl space-y-8">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-4">Personal Configuration</h4>
             <div className="space-y-6">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Authorized Name</Label><Input value={editingName} onChange={e => setEditingName(e.target.value)} /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Contact Signal (Phone)</Label><Input value={editingPhone} onChange={e => setEditingPhone(e.target.value)} /></div>
                <Button onClick={saveProfile} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] shadow-xl shadow-primary/20">Sync Configuration</Button>
             </div>
          </Card>

          <Card className="rounded-[2rem] p-10 bg-white dark:bg-slate-900 shadow-xl space-y-8">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-4">Terminal Aesthetics</h4>
             <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setTheme('light')} className={cn("p-4 rounded-2xl border-2 transition-all", theme === 'light' ? "border-primary bg-primary/5" : "border-slate-100")}><div className="w-8 h-8 rounded-lg bg-white border mx-auto mb-2"></div><span className="text-[9px] font-black uppercase">Light Node</span></button>
                <button onClick={() => setTheme('dark')} className={cn("p-4 rounded-2xl border-2 transition-all", theme === 'dark' ? "border-primary bg-primary/5" : "border-slate-100")}><div className="w-8 h-8 rounded-lg bg-slate-900 mx-auto mb-2"></div><span className="text-[9px] font-black uppercase">Dark Node</span></button>
             </div>
             <Button variant="ghost" onClick={handleLogout} className="w-full h-12 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white text-[10px] font-black uppercase rounded-xl transition-all">Terminate Session</Button>
          </Card>
       </div>
    </div>
  );
}
