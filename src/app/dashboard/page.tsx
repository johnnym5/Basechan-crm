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
  limit,
  getDoc,
  setDoc,
  deleteDoc,
  or
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { 
  Student, 
  UserProfile, 
  Task, 
  SystemLog, 
  Broadcast, 
  AppConfig, 
  VisaApplication, 
  Notification,
  UserRole,
  UniversityApplication,
  ChatMessage,
  Invoice
} from "@/lib/types";
import { Card } from "@/components/ui/card";
import { 
  Users, 
  CheckCircle2, 
  Plus, 
  Settings, 
  LogOut, 
  Bell, 
  Edit, 
  Globe, 
  TrendingUp, 
  Building2, 
  Menu, 
  ShieldCheck, 
  BarChart3, 
  Upload, 
  Clock, 
  GraduationCap, 
  Megaphone, 
  FileSpreadsheet, 
  AlertCircle, 
  Activity, 
  Trash2, 
  UserPlus, 
  ShieldAlert, 
  Mail, 
  Phone, 
  Key, 
  AtSign, 
  Plane, 
  Receipt, 
  Search, 
  CheckSquare, 
  ChevronRight, 
  ShieldX, 
  Moon, 
  Sun, 
  Monitor,
  Check,
  Calendar as CalendarIcon,
  Shield,
  Briefcase,
  MessageCircle,
  FileDown,
  WalletCards,
  X,
  User,
  LayoutDashboard,
  UserCheck,
  Link as LinkIcon,
  History,
  Info,
  ExternalLink,
  Send,
  Scale,
  Landmark,
  FileText,
  PieChart,
  ArrowUpRight,
  Cloud,
  Link2,
  Fingerprint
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
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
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
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  LineChart,
  Line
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
  SheetTitle
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn, getInitials } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, differenceInDays, startOfMonth, subMonths } from "date-fns";
import { NavContent } from "@/components/dashboard/SidebarNav";
import { logSystemAction, swallowError } from "@/lib/logger";

const PARTNER_UNIVERSITIES = [
  "University of Manchester",
  "Coventry University",
  "Heriot-Watt University",
  "University of Hertfordshire",
  "Nottingham Trent University",
  "University of Portsmouth",
  "University of Greenwich",
  "De Montfort University",
  "Northumbria University",
  "Teesside University"
];

const REGISTERED_COURSES = [
  "MSc Data Science",
  "MSc Business Analytics",
  "MBA International Business",
  "MSc Project Management",
  "BSc Computer Science",
  "BSc Nursing",
  "MSc Public Health",
  "BSc Accounting & Finance",
  "MSc Cybersecurity",
  "LLM International Law"
];

const APPLICATION_STATUSES = [
  "Draft",
  "Submitted",
  "Under Review",
  "Conditional Offer",
  "Unconditional Offer",
  "Rejected",
  "Deferred",
  "Withdrawn"
];

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin, isStudent, theme, setTheme } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!profile?.uid) return;
    try {
      const q = query(
        collection(db, "notifications"), 
        where("status", "==", "unread"), 
        where("userId", "in", [profile.uid, "global", isAdmin ? "admin" : ""]),
        orderBy("createdAt", "desc"),
        limit(20)
      );
      return onSnapshot(q, (snap) => {
        setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
      }, (e) => swallowError(e, "Notification Stream"));
    } catch (e) {
      swallowError(e, "Notification Initialization");
    }
  }, [profile, isAdmin]);

  const handleLogout = () => signOut(auth);

  const getHeaderTitle = () => {
    if (isStudent) return 'Authorized Hub';
    switch (activeTab) {
      case 'overview': return 'Admissions Overview';
      case 'students': return 'Recruitment CRM';
      case 'tasks': return 'Operational Tasks';
      case 'finance': return 'Financial Command Center';
      case 'visa': return 'Visa Command Center';
      case 'reports': return 'Intelligence Reports';
      case 'counselors': return 'Admissions Oversight';
      case 'admin': return 'Agency Control';
      case 'settings': return 'Identity Configuration';
      default: return 'Authorized Portal';
    }
  };

  const markNotificationRead = (id: string) => {
    updateDoc(doc(db, "notifications", id), { status: 'read' });
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background font-body transition-colors duration-300">
      <header className="flex items-center justify-between bg-[#111621] px-4 md:px-8 py-4 border-b border-white/5 shrink-0 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
            <SheetTrigger asChild>
              <button className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors text-slate-400">
                <Menu className="w-5 h-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 bg-sidebar border-none">
              <SheetHeader className="p-6 text-left border-b border-white/5">
                <SheetTitle className="text-white text-xs font-black uppercase tracking-widest text-left">Navigation</SheetTitle>
              </SheetHeader>
              <NavContent onClose={() => setIsMobileNavOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-3">
             <div className="hidden md:flex bg-[#FFD700]/10 p-2 rounded-lg">
                <Shield className="text-[#FFD700] w-5 h-5" />
             </div>
             <div>
                <h1 className="text-lg md:text-xl font-black tracking-tight text-white uppercase truncate">
                  {getHeaderTitle()}
                </h1>
                <p className="hidden md:block text-[8px] font-mono text-slate-500 uppercase tracking-[0.2em] leading-none">Terminal v1.1.2-Admin</p>
             </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 text-slate-400 hover:text-[#FFD700] hover:bg-[#FFD700]/10">
                {theme === 'light' ? <Sun className="w-5 h-5" /> : theme === 'dark' ? <Moon className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-2xl p-2 border-white/10 bg-[#111621] text-white">
              <DropdownMenuItem onClick={() => setTheme('light')} className="rounded-lg py-3 cursor-pointer"><Sun className="w-4 h-4 mr-3 text-amber-500" /> Light Terminal</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')} className="rounded-lg py-3 cursor-pointer"><Moon className="w-4 h-4 mr-3 text-[#FFD700]" /> Dark Terminal</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('amoled')} className="rounded-lg py-3 cursor-pointer"><Monitor className="w-4 h-4 mr-3 text-slate-900" /> Amoled Mode</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <button className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 relative hover:bg-white/10 transition-colors">
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-[#FFD700] rounded-full border-2 border-[#111621]"></span>}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl border-none" align="end">
              <div className="p-4 bg-[#FFD700] text-black font-black text-[10px] uppercase tracking-widest">Transmission Signals</div>
              <div className="max-h-96 overflow-y-auto bg-[#111621]">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest italic">No active signals.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
                      <div className="flex gap-3">
                         <div className="w-8 h-8 rounded-lg bg-[#FFD700]/10 text-[#FFD700] flex items-center justify-center shrink-0">
                            {notif.type === 'task_assigned' && <CheckSquare className="w-4 h-4" />}
                            {notif.type === 'document_uploaded' && <Upload className="w-4 h-4" />}
                            {notif.type === 'new_user' && <UserPlus className="w-4 h-4" />}
                            {notif.type === 'system_alert' && <AlertCircle className="w-4 h-4" />}
                         </div>
                         <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-white leading-tight">{notif.userName}</p>
                            <p className="text-[9px] font-medium text-slate-400 line-clamp-2">{notif.content}</p>
                            <p className="text-[7px] font-bold text-slate-500 uppercase">{format(notif.createdAt.toDate(), 'HH:mm | MMM d')}</p>
                            <Button onClick={() => markNotificationRead(notif.id)} size="sm" variant="ghost" className="text-[9px] h-7 mt-2 p-0 hover:bg-transparent uppercase font-black text-[#FFD700]">Acknowledge</Button>
                         </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 p-1 rounded-full hover:bg-white/5 transition-colors">
                <div className="h-9 w-9 rounded-xl bg-[#FFD700] text-black flex items-center justify-center font-black text-xs shadow-md">
                  {getInitials(profile?.name)}
                </div>
                <div className="hidden lg:block text-left mr-2">
                   <p className="text-[10px] font-black uppercase text-white leading-none mb-1">{profile?.name}</p>
                   <p className="text-[8px] text-[#FFD700] font-bold uppercase tracking-widest">{profile?.role}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-xl shadow-2xl p-2 bg-[#111621] border-white/10 text-white">
              <DropdownMenuItem onClick={() => setActiveTab('settings')} className="rounded-lg py-3"><Settings className="w-4 h-4 mr-3" /> Identity Configuration</DropdownMenuItem>
              {isAdmin && <DropdownMenuItem onClick={() => setActiveTab('admin')} className="rounded-lg py-3"><ShieldCheck className="w-4 h-4 mr-3" /> Agency Control</DropdownMenuItem>}
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem className="text-destructive rounded-lg py-3" onClick={handleLogout}><LogOut className="w-4 h-4 mr-3" /> Terminate Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background scrollbar-hide">
        <div className="max-w-7xl mx-auto space-y-8">
          {activeTab === "overview" && (isStudent ? <MyHubView /> : <OverviewView />)}
          {activeTab === "students" && (isStudent ? <MyHubView /> : <StudentsHubView />)}
          {activeTab === "tasks" && <TaskCenterView />}
          {activeTab === "finance" && <FinancialCommandCenter />}
          {activeTab === "visa" && <VisaHubView />}
          {activeTab === "reports" && <ReportsHubView />}
          {activeTab === "counselors" && (isAdmin || !isStudent) && <CounselorsHubView />}
          {activeTab === "admin" && isAdmin && <AdminCenterView />}
          {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
        </div>
      </main>
    </div>
  );
}

function InsightCard({ title, icon, data }: { title: string, icon: React.ReactNode, data: { label: string, value: any }[] }) {
  return (
    <Card className="rounded-[2.5rem] border-none shadow-xl bg-card p-8">
       <div className="flex items-center gap-4 mb-8 pb-4 border-b border-border/50">
          <div className="p-3 bg-muted rounded-xl">{icon}</div>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-foreground">{title}</h3>
       </div>
       <div className="space-y-4">
          {data.map((item, i) => (
            <div key={i} className="flex justify-between items-center group">
               <span className="text-[10px] font-bold uppercase text-muted-foreground truncate transition-colors group-hover:text-foreground">{item.label}</span>
               <Badge className="bg-[#FFD700]/5 text-[#FFD700] border-none font-black text-[10px] px-3 py-1 rounded-lg">{item.value}</Badge>
            </div>
          ))}
          {data.length === 0 && <p className="italic text-[10px] text-muted-foreground text-center py-4">Awaiting telemetry data...</p>}
       </div>
    </Card>
  );
}

function OverviewView() {
  const { isAdmin, profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubscribeS = onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived));
    }, (e) => swallowError(e, "Recruitment Overview Stream"));

    const bQ = query(collection(db, "broadcasts"), orderBy("createdAt", "desc"), limit(3));
    const unsubscribeB = onSnapshot(bQ, (snap) => setBroadcasts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Broadcast))), (e) => swallowError(e, "Broadcast Overview Stream"));
    
    return () => { unsubscribeS(); unsubscribeB(); };
  }, [isAdmin, profile]);

  const metrics = useMemo(() => {
    const counts = {
      dest: {} as Record<string, number>,
      status: { 'Created': 0, 'Welcome Message': 0, 'Welcome Call': 0, 'Counselling Booked': 0, 'Counselling Done': 0, 'Converted': 0, 'Disqualified': 0 },
      intake: {} as Record<string, number>,
      source: {} as Record<string, number>,
      branch: {} as Record<string, number>
    };
    students.forEach(s => {
      if (s.country) counts.dest[s.country] = (counts.dest[s.country] || 0) + 1;
      if (s.status in counts.status) counts.status[s.status as keyof typeof counts.status]++;
      if (s.startYear) counts.intake[s.startYear] = (counts.intake[s.startYear] || 0) + 1;
      if (s.source) counts.source[s.source] = (counts.source[s.source] || 0) + 1;
      if (s.branch) counts.branch[s.branch] = (counts.branch[s.branch] || 0) + 1;
    });
    return counts;
  }, [students]);

  const marketPieData = Object.entries(metrics.dest).map(([name, value]) => ({ label: name, value })).slice(0, 5);
  const sourceBarData = Object.entries(metrics.source).map(([name, value]) => ({ name, value }));
  const branchBarData = Object.entries(metrics.branch).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="lg:col-span-3 rounded-[2.5rem] bg-[#111621] p-8 text-white relative overflow-hidden terminal-glow border-none text-left">
             <div className="absolute right-0 top-0 p-8 opacity-5"><Megaphone className="w-64 h-64 text-[#FFD700]" /></div>
             <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-[#FFD700]">Agency Notice Board</h3>
             <div className="space-y-4 relative z-10 text-left">
                {broadcasts.length === 0 ? (
                  <p className="italic text-[#FFD700]/40 font-bold uppercase text-[10px]">No active transmissions from HQ.</p>
                ) : broadcasts.map(b => (
                  <div key={b.id} className="p-5 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-md">
                     <p className="text-sm font-black uppercase text-white">{b.title}</p>
                     <p className="text-xs text-slate-400 line-clamp-1 mt-1 font-medium">{b.content}</p>
                     <p className="text-[8px] font-bold mt-3 text-[#FFD700] uppercase tracking-widest">SENT BY {b.senderName} | {format(b.createdAt.toDate(), 'MMM d, p')}</p>
                  </div>
                ))}
             </div>
          </Card>
          <InsightCard title="Global Reach" icon={<Globe className="text-[#FFD700]" />} data={marketPieData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="rounded-[2.5rem] p-8 bg-card shadow-xl border-none">
             <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Lead Source ROI</h4>
                <BarChart3 className="w-4 h-4 text-[#FFD700]" />
             </div>
             <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={sourceBarData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: 'hsl(var(--muted-foreground))' }} width={80} />
                      <RechartsTooltip cursor={{fill: 'transparent'}} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>
          <Card className="rounded-[2.5rem] p-8 bg-card shadow-xl border-none">
             <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Branch Performance</h4>
                <Building2 className="w-4 h-4 text-[#FFD700]" />
             </div>
             <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={branchBarData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip cursor={{fill: 'transparent'}} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={30} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>
      </div>
    </div>
  );
}

function StudentsHubView() {
  const { isAdmin, profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubS = onSnapshot(q, (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived)));
    const unsubC = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    return () => { unsubS(); unsubC(); };
  }, [isAdmin, profile]);

  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleAddStudent = async (e: any) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      country: formData.get("country") as string,
      status: "Created",
      counselorId: profile?.uid || "",
      counselorName: profile?.name || "",
      branch: profile?.branch || "Main",
      createdAt: Timestamp.now(),
      lastContacted: Timestamp.now(),
      isArchived: false,
      applications: []
    };

    try {
      await addDoc(collection(db, "students"), data);
      setIsAddOpen(false);
      toast({ title: "Lead Dossier Initialized" });
    } catch (e) { swallowError(e, "Student Creation"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tight text-left">Recruitment CRM</h2>
          <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1 text-left">Authorized Agency Lead Registry</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Filter Dossiers..." 
              className="pl-11 h-12 rounded-2xl bg-muted/30 border-none font-bold text-xs uppercase"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-12 px-6 rounded-2xl bg-[#FFD700] text-black font-black uppercase text-[10px] shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl transition-all">
            <Plus className="w-4 h-4 mr-2" /> New Lead
          </Button>
        </div>
      </div>

      <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="border-none">
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Identity</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Target Country</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Recruitment Stage</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Assigned Advisor</TableHead>
              <TableHead className="px-8 py-6 text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.map(student => (
              <TableRow key={student.id} className="hover:bg-muted/30 border-border/50 transition-colors group cursor-pointer" onClick={() => setSelectedStudent(student)}>
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#FFD700]/10 text-[#FFD700] flex items-center justify-center font-black text-xs shadow-sm group-hover:bg-[#FFD700] group-hover:text-black transition-all">
                      {getInitials(student.name)}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-black text-foreground uppercase tracking-tight">{student.name}</p>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{student.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-[#FFD700]" />
                    <span className="text-[10px] font-black uppercase tracking-widest">{student.country}</span>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                  <Badge className="bg-[#FFD700]/5 text-[#FFD700] border-none text-[9px] font-black px-3 py-1 uppercase tracking-widest rounded-lg">
                    {student.status}
                  </Badge>
                </TableCell>
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-muted flex items-center justify-center text-[8px] font-black">{getInitials(student.counselorName)}</div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{student.counselorName || 'Unassigned'}</span>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6 text-right">
                  <div className="flex items-center gap-2">
                     <Button 
                       variant="ghost" 
                       size="icon" 
                       className="hover:bg-[#FFD700]/10 text-[#FFD700] rounded-xl"
                       onClick={(e) => {
                         e.stopPropagation();
                         setSelectedStudent(student);
                       }}
                     >
                       <MessageCircle className="w-5 h-5" />
                     </Button>
                     <Button variant="ghost" size="icon" className="hover:bg-[#FFD700]/10 text-[#FFD700] rounded-xl">
                       <ChevronRight className="w-5 h-5" />
                     </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filteredStudents.length === 0 && (
          <div className="py-20 text-center italic text-muted-foreground font-bold uppercase text-[10px] tracking-widest">No matching dossiers found.</div>
        )}
      </Card>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="rounded-[3rem] p-12 max-w-xl shadow-2xl bg-card border-none">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-left">Initialize Lead Dossier</DialogTitle>
            <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">Register a new prospective student into the agency ecosystem.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStudent} className="space-y-6 py-4">
            <div className="space-y-2 text-left">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Identity Name</Label>
              <Input name="name" required className="h-14 rounded-2xl bg-muted/30 border-none" />
            </div>
            <div className="space-y-2 text-left">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Authorized Email</Label>
              <Input name="email" type="email" required className="h-14 rounded-2xl bg-muted/30 border-none" />
            </div>
            <div className="space-y-2 text-left">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Target Country</Label>
              <Select name="country" required defaultValue="UK">
                <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['UK', 'USA', 'Canada', 'Australia', 'Germany', 'Ireland'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full h-16 bg-[#FFD700] text-black rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl transition-all">Initialize Dossier</Button>
          </form>
        </DialogContent>
      </Dialog>

      {selectedStudent && (
        <StudentDossierView 
          student={selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
          counselors={counselors}
        />
      )}
    </div>
  );
}

function StudentDossierView({ student, onClose, counselors }: { student: Student, onClose: () => void, counselors: UserProfile[] }) {
  const [localStudent, setLocalStudent] = useState(student);
  const [activeDossierTab, setActiveDossierTab] = useState("identity");
  const [isAddingApp, setIsAddingApp] = useState(false);
  const [newApp, setNewApp] = useState<Partial<UniversityApplication>>({
    universityName: PARTNER_UNIVERSITIES[0],
    programmeName: REGISTERED_COURSES[0],
    status: 'Draft'
  });
  const { toast } = useToast();

  const handleUpdate = async (field: string, value: any) => {
    try {
      await updateDoc(doc(db, "students", localStudent.id), { [field]: value });
      setLocalStudent(prev => ({ ...prev, [field]: value }));
      toast({ title: "Dossier Node Synchronized" });
    } catch (e) { swallowError(e, "Dossier Update"); }
  };

  const handleAddApplication = async () => {
    const updatedApps = [...(localStudent.applications || []), {
      ...newApp,
      id: Math.random().toString(36).substr(2, 9),
      updatedAt: Timestamp.now()
    } as UniversityApplication];
    
    await handleUpdate('applications', updatedApps);
    setIsAddingApp(false);
    toast({ title: "Application Node Deployed" });
  };

  const updateAppStatus = async (appId: string, status: any) => {
    const updatedApps = localStudent.applications?.map(app => 
      app.id === appId ? { ...app, status, updatedAt: Timestamp.now() } : app
    );
    await handleUpdate('applications', updatedApps);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="rounded-[3rem] p-0 max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl bg-card border-none flex flex-col">
        <DialogHeader className="p-8 bg-muted/30 border-b border-border shrink-0 text-left">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-[1.5rem] bg-[#FFD700] text-black flex items-center justify-center text-2xl font-black shadow-xl">
                {getInitials(localStudent.name)}
              </div>
              <div className="text-left">
                <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-left">{localStudent.name}</DialogTitle>
                <div className="text-sm text-muted-foreground flex items-center gap-3 mt-1 text-left">
                  <Badge className="bg-[#FFD700]/10 text-[#FFD700] border-none text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Dossier ID: #{localStudent.id.slice(0, 8).toUpperCase()}</Badge>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">{localStudent.branch} Branch</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
               <Button onClick={() => setActiveDossierTab("messages")} variant="ghost" className="h-10 px-4 rounded-xl text-[#FFD700] hover:bg-[#FFD700]/10 flex gap-2 font-black uppercase text-[10px] tracking-widest">
                  <MessageCircle className="w-4 h-4" /> Start Chat
               </Button>
               <Badge className="bg-[#FFD700] text-black border-none px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest">{localStudent.status.toUpperCase()}</Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto bg-card">
          <Tabs value={activeDossierTab} onValueChange={setActiveDossierTab} className="w-full">
            <div className="sticky top-0 z-10 bg-card px-10 pt-8 border-b border-border/50">
              <TabsList className="bg-muted h-14 rounded-2xl p-1 mb-0 w-full flex border border-border/50">
                <TabsTrigger value="identity" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Identity</TabsTrigger>
                <TabsTrigger value="academic" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Academic Hub</TabsTrigger>
                <TabsTrigger value="applications" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Applications</TabsTrigger>
                <TabsTrigger value="messages" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Messages</TabsTrigger>
                <TabsTrigger value="portal" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Portal Sync</TabsTrigger>
              </TabsList>
            </div>

            <div className="p-10">
              <TabsContent value="identity" className="space-y-8 animate-in slide-in-from-bottom-2">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4 p-8 bg-muted/30 rounded-[2rem] border border-border/50">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] text-left">Personnel Assignment</h4>
                    <div className="space-y-2 text-left">
                      <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Assigned Counselor</Label>
                      <Select value={localStudent.counselorId} onValueChange={(v) => {
                        const c = counselors.find(c => c.uid === v);
                        handleUpdate('counselorId', v);
                        handleUpdate('counselorName', c?.name || '');
                      }}>
                        <SelectTrigger className="h-12 rounded-xl bg-card border-none shadow-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {counselors.map(c => <SelectItem key={c.uid} value={c.uid}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 text-left">
                      <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Current Status</Label>
                      <Select value={localStudent.status} onValueChange={(v) => handleUpdate('status', v)}>
                        <SelectTrigger className="h-12 rounded-xl bg-card border-none shadow-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {['Created', 'Welcome Message', 'Welcome Call', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s.toUpperCase()}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4 p-8 bg-muted/30 rounded-[2rem] border border-border/50">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] text-left">Primary Metadata</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2 text-left">
                        <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Target Year</Label>
                        <Input value={localStudent.startYear || ''} onChange={(e) => handleUpdate('startYear', e.target.value)} className="h-12 rounded-xl bg-card border-none shadow-sm" />
                      </div>
                      <div className="space-y-2 text-left">
                        <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Target Country</Label>
                        <Input value={localStudent.country || ''} onChange={(e) => handleUpdate('country', e.target.value)} className="h-12 rounded-xl bg-card border-none shadow-sm" />
                      </div>
                    </div>
                    <div className="space-y-2 text-left">
                      <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Source Node</Label>
                      <Select value={localStudent.source} onValueChange={(v) => handleUpdate('source', v)}>
                        <SelectTrigger className="h-12 rounded-xl bg-card border-none shadow-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {['Social Media', 'Referral', 'Walk-in', 'Education Fair', 'Website'].map(src => <SelectItem key={src} value={src}>{src.toUpperCase()}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="academic" className="space-y-8 animate-in slide-in-from-bottom-2">
                 <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4 p-8 bg-muted/30 rounded-[2rem] border border-border/50">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] text-left">University Detail</h4>
                       <div className="space-y-2 text-left">
                          <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Institution</Label>
                          <Select value={localStudent.university || ''} onValueChange={(v) => handleUpdate('university', v)}>
                            <SelectTrigger className="h-12 rounded-xl bg-card border-none shadow-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {PARTNER_UNIVERSITIES.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                            </SelectContent>
                          </Select>
                       </div>
                       <div className="space-y-2 text-left">
                          <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Registered Course</Label>
                          <Select value={localStudent.course || ''} onValueChange={(v) => handleUpdate('course', v)}>
                            <SelectTrigger className="h-12 rounded-xl bg-card border-none shadow-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {REGISTERED_COURSES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                          </Select>
                       </div>
                    </div>
                    <div className="space-y-4 p-8 bg-muted/30 rounded-[2rem] border border-border/50">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] text-left">Academic Standing</h4>
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">GPA / Grade</Label>
                             <Input value={localStudent.gpa || ''} onChange={(e) => handleUpdate('gpa', e.target.value)} className="h-12 rounded-xl bg-card border-none shadow-sm" />
                          </div>
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">English Score</Label>
                             <Input value={localStudent.englishScore || ''} onChange={(e) => handleUpdate('englishScore', e.target.value)} className="h-12 rounded-xl bg-card border-none shadow-sm" />
                          </div>
                       </div>
                       <div className="space-y-2 text-left">
                          <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">English Test Type</Label>
                          <Select value={localStudent.englishTestType} onValueChange={(v: any) => handleUpdate('englishTestType', v)}>
                             <SelectTrigger className="h-12 rounded-xl bg-card border-none shadow-sm"><SelectValue /></SelectTrigger>
                             <SelectContent>
                                {['None', 'IELTS', 'TOEFL', 'Duolingo', 'PTE'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                             </SelectContent>
                          </Select>
                       </div>
                    </div>
                 </div>
              </TabsContent>

              <TabsContent value="applications" className="space-y-8 animate-in slide-in-from-bottom-2">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] text-left">University Application Registry</h4>
                  <Button onClick={() => setIsAddingApp(true)} className="h-10 px-6 rounded-xl bg-[#FFD700] text-black font-black uppercase text-[10px] shadow-lg shadow-[#FFD700]/20 hover:shadow-2xl transition-all">
                    <Plus className="w-4 h-4 mr-2" /> Deploy Application Node
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {localStudent.applications?.length === 0 ? (
                    <div className="py-12 text-center bg-muted/20 rounded-[2rem] border border-dashed border-border/50">
                      <p className="italic text-muted-foreground font-bold uppercase text-[10px] tracking-widest">No application nodes active in terminal.</p>
                    </div>
                  ) : (
                    localStudent.applications?.map((app) => (
                      <Card key={app.id} className="rounded-[2rem] p-8 border-none shadow-xl bg-muted/30 relative overflow-hidden group transition-all hover:bg-muted/40 terminal-glow text-left">
                        <div className="flex justify-between items-start gap-6 relative z-10">
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-[#FFD700] text-black flex items-center justify-center shadow-lg transform -rotate-3 group-hover:rotate-0 transition-transform">
                              <Building2 className="w-6 h-6" />
                            </div>
                            <div className="text-left">
                              <p className="text-sm font-black text-foreground uppercase tracking-tight">{app.universityName}</p>
                              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">{app.programmeName}</p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-3">
                            <Select value={app.status} onValueChange={(v) => updateAppStatus(app.id, v)}>
                              <SelectTrigger className="h-9 w-44 rounded-xl bg-card border-none shadow-sm text-[9px] font-black uppercase tracking-widest">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {APPLICATION_STATUSES.map(s => <SelectItem key={s} value={s} className="text-[9px] font-black uppercase tracking-widest">{s}</SelectItem>)}
                              </SelectContent>
                            </Select>
                            <div className="flex items-center gap-2">
                              <Badge className="bg-muted text-foreground border-none text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">REF: {app.refNumber || 'PENDING'}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="mt-6 pt-6 border-t border-border/50 flex justify-between items-center text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                          <div className="flex items-center gap-2 text-left"><Clock className="w-3.5 h-3.5" /> Updated: {format(app.updatedAt.toDate(), 'MMM d, HH:mm')}</div>
                          <Button variant="ghost" className="h-6 p-0 hover:bg-transparent text-[#FFD700] font-black text-[9px] uppercase tracking-widest flex gap-2">Modify Payload <Edit className="w-3 h-3" /></Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>

                {isAddingApp && (
                  <div className="mt-10 p-8 bg-[#111621] rounded-[2.5rem] border-none shadow-2xl animate-in slide-in-from-top-4">
                    <h5 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#FFD700] mb-8 text-left">New Application Payload Configuration</h5>
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <div className="space-y-2 text-left">
                          <Label className="text-[9px] font-bold uppercase text-white/50 ml-1">Authorized Institution</Label>
                          <Select value={newApp.universityName} onValueChange={(v) => setNewApp({...newApp, universityName: v})}>
                            <SelectTrigger className="h-12 rounded-xl bg-white/5 border-none text-white shadow-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {PARTNER_UNIVERSITIES.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2 text-left">
                          <Label className="text-[9px] font-bold uppercase text-white/50 ml-1">Registered Programme</Label>
                          <Select value={newApp.programmeName} onValueChange={(v) => setNewApp({...newApp, programmeName: v})}>
                            <SelectTrigger className="h-12 rounded-xl bg-white/5 border-none text-white shadow-sm"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {REGISTERED_COURSES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-2 text-left">
                          <Label className="text-[9px] font-bold uppercase text-white/50 ml-1">Agency Reference Node</Label>
                          <Input value={newApp.refNumber || ''} onChange={(e) => setNewApp({...newApp, refNumber: e.target.value})} className="h-12 rounded-xl bg-white/5 border-none text-white shadow-sm" placeholder="e.g. UCAS-9921" />
                        </div>
                        <div className="flex gap-4 pt-4">
                          <Button variant="ghost" onClick={() => setIsAddingApp(false)} className="flex-1 h-12 rounded-xl text-white/40 hover:text-white hover:bg-white/5 font-black uppercase text-[10px] tracking-widest">Abort</Button>
                          <Button onClick={handleAddApplication} className="flex-1 h-12 rounded-xl bg-[#FFD700] text-black font-black uppercase text-[10px] tracking-widest shadow-xl">Deploy Node</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="messages" className="animate-in slide-in-from-bottom-2">
                <ChatInterface studentId={localStudent.id} />
              </TabsContent>

              <TabsContent value="portal" className="space-y-8 animate-in slide-in-from-bottom-2">
                <div className="p-10 bg-[#FFD700]/5 rounded-[2.5rem] border border-[#FFD700]/20">
                   <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#FFD700]/10">
                      <div className="text-left">
                        <h4 className="text-sm font-black uppercase text-[#FFD700] tracking-tight">Portal Identity Sync</h4>
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Authorized Student Portal Status</p>
                      </div>
                      <Badge className={cn("px-4 py-2 rounded-xl font-black text-[10px] uppercase", localStudent.linkedUserId ? 'bg-emerald-500 text-white' : 'bg-[#FFD700] text-black')}>
                        {localStudent.linkedUserId ? 'SYNCED' : 'UNAUTHORIZED'}
                      </Badge>
                   </div>
                   <div className="grid md:grid-cols-3 gap-6">
                      <div className="p-6 bg-card rounded-2xl shadow-sm border border-border/50 text-left">
                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Linked UID</p>
                        <p className="text-[11px] font-mono font-bold truncate">{localStudent.linkedUserId || 'N/A'}</p>
                      </div>
                      <div className="p-6 bg-card rounded-2xl shadow-sm border border-border/50 text-left">
                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Access Level</p>
                        <p className="text-[11px] font-black uppercase">Authorized Student</p>
                      </div>
                      <div className="p-6 bg-card rounded-2xl shadow-sm border border-border/50 text-left">
                        <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Terminal Active</p>
                        <p className="text-[11px] font-black uppercase text-emerald-500">Node Online</p>
                      </div>
                   </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <DialogFooter className="p-8 border-t border-border shrink-0 bg-muted/10">
           <Button variant="ghost" onClick={onClose} className="h-14 px-10 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-muted">Close Dossier</Button>
           <Button className="h-14 px-10 rounded-2xl bg-emerald-500 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-emerald-500/20 hover:bg-emerald-600">Export as XLSX</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChatInterface({ studentId }: { studentId: string }) {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!studentId) return;
    try {
      const q = query(
        collection(db, "messages"),
        where("studentId", "==", studentId),
        orderBy("createdAt", "asc")
      );
      const unsub = onSnapshot(q, (snap) => {
        setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage)));
      }, (err) => {
        swallowError(err, "Chat Signal Error");
      });
      return unsub;
    } catch (err) {
      swallowError(err, "Chat Init Failed");
    }
  }, [studentId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile || !studentId) return;
    
    const text = newMessage.trim();
    setNewMessage(""); // Optimistic clear

    try {
      await addDoc(collection(db, "messages"), {
        text,
        senderId: profile.uid,
        senderName: profile.name,
        studentId: studentId,
        createdAt: Timestamp.now()
      });
    } catch (err: any) {
      swallowError(err, "Transmission Failed");
      toast({
        variant: "destructive",
        title: "Signal Failure",
        description: "Message node failed to synchronize. Retrying..."
      });
      setNewMessage(text); // Restore text on failure
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-muted/20 rounded-[2.5rem] border border-border/50 overflow-hidden terminal-glow">
      <div className="p-6 border-b border-border/50 flex items-center justify-between bg-card/50">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FFD700]/10 flex items-center justify-center text-[#FFD700]">
               <MessageCircle className="w-4 h-4" />
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-foreground">Active Message Node</h4>
         </div>
         <Badge className="bg-emerald-500 text-white border-none text-[8px] font-black uppercase px-2 py-0.5 rounded">ONLINE</Badge>
      </div>
      
      <div className="flex-1 overflow-y-auto p-8 scrollbar-hide">
        <div className="space-y-6">
          {messages.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground italic">No transmissions logged. Message Node ready.</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={cn("flex flex-col max-w-[80%]", msg.senderId === profile?.uid ? "ml-auto items-end text-right" : "mr-auto items-start text-left")}>
                <div className={cn("px-5 py-3 rounded-2xl shadow-sm text-xs font-medium", 
                  msg.senderId === profile?.uid ? "bg-[#FFD700] text-black" : "bg-card text-foreground border border-border/50")}>
                  {msg.text}
                </div>
                <div className="flex items-center gap-2 mt-2 px-1">
                  <span className="text-[8px] font-black uppercase text-muted-foreground">{msg.senderName}</span>
                  <span className="text-[7px] text-muted-foreground/50">
                    {msg.createdAt?.toDate ? format(msg.createdAt.toDate(), 'HH:mm') : 'Syncing...'}
                  </span>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <form onSubmit={handleSendMessage} className="p-6 bg-card/50 border-t border-border/50 flex gap-4">
        <Input 
          value={newMessage} 
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Transmit signal..."
          className="h-14 rounded-2xl bg-background border-none shadow-inner text-sm font-medium focus:ring-2 focus:ring-[#FFD700]"
        />
        <Button type="submit" className="h-14 w-14 rounded-2xl bg-[#FFD700] text-black shadow-lg shadow-[#FFD700]/20 hover:scale-105 transition-transform">
          <Send className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
}

function MyHubView() {
  const { profile, isAdmin, viewAs } = useAuth();
  const [studentDossier, setStudentDossier] = useState<Student | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedToLink, setSelectedToLink] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [activeHubTab, setActiveHubTab] = useState("roadmap");
  const { toast } = useToast();

  useEffect(() => {
    if (!profile?.uid) return;
    
    // Admins viewing as students can manually select a dossier to "impersonate"
    if (isAdmin && viewAs === 'student' && !studentDossier) {
      // Logic handled via linkDossier selection
    } else if (!isAdmin || viewAs === 'student') {
      const q = query(
        collection(db, "students"), 
        or(
          where("linkedUserId", "==", profile.uid),
          where("email", "==", profile.email || "")
        )
      );

      const unsubS = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          setStudentDossier({ id: snap.docs[0].id, ...snap.docs[0].data() } as Student);
        }
      }, (err) => swallowError(err, "MyHub Stream"));
      return unsubS;
    }

    const unsubAll = onSnapshot(collection(db, "students"), (snap) => {
      setAllStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)));
    }, (err) => swallowError(err, "AllStudents Stream"));

    return () => { unsubAll(); };
  }, [profile, isAdmin, viewAs, studentDossier]);

  const updateDossier = async (field: string, value: any) => {
    if (!studentDossier) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, "students", studentDossier.id), { [field]: value });
      setStudentDossier(prev => prev ? { ...prev, [field]: value } : null);
      toast({ title: "Dossier Synchronized" });
    } catch (e) { swallowError(e, "Student Portal Update"); }
    finally { setIsSaving(false); }
  };

  const linkDossier = async () => {
    if (!selectedToLink || !profile?.uid) return;
    
    // Admin Impersonation Bypass
    if (isAdmin && viewAs === 'student') {
      const student = allStudents.find(s => s.id === selectedToLink);
      if (student) {
        setStudentDossier(student);
        toast({ title: "View-As Session Initialized" });
      }
      return;
    }

    setIsSaving(true);
    try {
      await updateDoc(doc(db, "students", selectedToLink), { 
        email: profile.email,
        linkedUserId: profile.uid 
      });
      toast({ title: "Portal Account Synchronized" });
    } catch (e) { swallowError(e, "Dossier Linking Protocol"); }
    finally { setIsSaving(false); }
  };

  if (!studentDossier) {
    return (
      <div className="py-20 text-center animate-in fade-in duration-500">
         <ShieldAlert className="w-20 h-20 text-[#FFD700]/30 mx-auto mb-8" />
         <h2 className="text-2xl font-black uppercase tracking-tight text-foreground">Dossier Synchronization Required</h2>
         <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] mt-2">Awaiting authorized counselor account linkage</p>
         
         <div className="mt-12 p-8 max-w-xl mx-auto bg-muted/30 rounded-[2.5rem] border border-border/50 text-left space-y-6">
            <div className="space-y-2 text-left">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#FFD700] ml-1">Select Registered Student Dossier</Label>
              <Select value={selectedToLink} onValueChange={setSelectedToLink}>
                <SelectTrigger className="h-14 rounded-2xl bg-card border-none shadow-xl"><SelectValue placeholder="Select Identity Node" /></SelectTrigger>
                <SelectContent>
                  {allStudents.filter(s => !s.linkedUserId && (!s.email || s.email === profile?.email)).map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name} ({s.country})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-[9px] font-medium text-muted-foreground uppercase leading-relaxed text-center">Syncing your portal ID <span className="text-[#FFD700] font-black">@{profile?.username}</span> with a registered recruitment dossier.</p>
            <Button 
              onClick={linkDossier} 
              disabled={!selectedToLink || isSaving}
              className="w-full h-14 rounded-2xl bg-[#FFD700] text-black font-black uppercase text-[10px] tracking-widest shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl transition-all"
            >
              {isSaving ? 'Synchronizing...' : (isAdmin && viewAs === 'student' ? 'Impersonate Dossier' : 'Initialize Linkage')}
            </Button>
         </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
       <div className="flex justify-between items-center">
          <div className="text-left">
             <h2 className="text-3xl font-black uppercase tracking-tight">Authorized Student Hub</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Personal Recruitment Roadmap Node</p>
          </div>
          <Badge className="bg-[#FFD700]/10 text-[#FFD700] border-none text-[10px] font-black px-6 py-3 rounded-2xl uppercase tracking-widest shadow-sm">STATUS: {studentDossier.status.toUpperCase()}</Badge>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
             <Tabs value={activeHubTab} onValueChange={setActiveHubTab} className="w-full">
               <TabsList className="bg-muted h-14 rounded-2xl p-1 mb-8 w-full flex border border-border/50">
                  <TabsTrigger value="roadmap" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12">Roadmap</TabsTrigger>
                  <TabsTrigger value="profile" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12">Dossier Profile</TabsTrigger>
                  <TabsTrigger value="messages" className="flex-1 rounded-xl font-black uppercase text-[9px] tracking-widest h-12">Messages</TabsTrigger>
               </TabsList>

               <TabsContent value="roadmap">
                 <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-card terminal-glow overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-5"><Activity className="w-48 h-48 text-[#FFD700]" /></div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#FFD700] mb-10 flex items-center gap-3 text-left"><Activity className="w-5 h-5" /> Application Roadmap</h4>
                    <div className="space-y-0 text-left">
                       {['Initial Dossier', 'University Match', 'Offer Received', 'Visa Protocol', 'Final Clearance'].map((step, idx) => (
                         <div key={idx} className={cn("relative flex gap-6 pb-12 step-line", idx < 2 && "step-line-active")}>
                            <div className={cn("z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-lg", idx < 2 ? "bg-[#FFD700] text-black" : "bg-muted text-muted-foreground")}>
                               {idx < 2 ? <Check className="w-4 h-4 font-black" /> : <Clock className="w-4 h-4" />}
                            </div>
                            <div className="flex flex-col">
                               <p className={cn("text-sm font-black uppercase tracking-tight", idx < 2 ? "text-foreground" : "text-muted-foreground")}>{step}</p>
                               <p className="text-[11px] text-muted-foreground mt-1 font-medium">{idx < 2 ? 'Authorized & Verified' : 'Awaiting counselor synchronization'}</p>
                            </div>
                         </div>
                       ))}
                    </div>
                 </Card>
               </TabsContent>

               <TabsContent value="profile">
                 <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-card">
                    <div className="flex items-center justify-between mb-10">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#FFD700] flex items-center gap-3 text-left"><GraduationCap className="w-5 h-5" /> Dossier Configuration</h4>
                       {isSaving && <Badge className="bg-[#FFD700]/10 text-[#FFD700] text-[8px] animate-pulse">Syncing...</Badge>}
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                       <div className="space-y-6">
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Registered Institution</Label>
                             <Select value={studentDossier.university || ''} onValueChange={(v) => updateDossier('university', v)}>
                                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none text-left"><SelectValue placeholder="Select Institution" /></SelectTrigger>
                                <SelectContent>
                                   {PARTNER_UNIVERSITIES.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                                </SelectContent>
                             </Select>
                          </div>
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Program Level</Label>
                             <Select value={studentDossier.program || ''} onValueChange={(v: any) => updateDossier('program', v)}>
                                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none text-left"><SelectValue placeholder="Select Level" /></SelectTrigger>
                                <SelectContent>
                                   <SelectItem value="Bsc">Undergraduate (Pregrad)</SelectItem>
                                   <SelectItem value="Msc">Postgraduate</SelectItem>
                                   <SelectItem value="PG">Postgraduate Diploma</SelectItem>
                                </SelectContent>
                             </Select>
                          </div>
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Registered Course</Label>
                             <Select value={studentDossier.course || ''} onValueChange={(v) => updateDossier('course', v)}>
                                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none text-left"><SelectValue placeholder="Select Course" /></SelectTrigger>
                                <SelectContent>
                                   {REGISTERED_COURSES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                             </Select>
                          </div>
                       </div>

                       <div className="space-y-6">
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Sponsorship Source</Label>
                             <Select value={studentDossier.sponsorship || ''} onValueChange={(v: any) => updateDossier('sponsorship', v)}>
                                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none text-left"><SelectValue placeholder="Select Source" /></SelectTrigger>
                                <SelectContent>
                                   <SelectItem value="Self-funded">Self-funded</SelectItem>
                                   <SelectItem value="Parents/Relative">Parents / Relative</SelectItem>
                                   <SelectItem value="Sponsorship">Official Sponsorship</SelectItem>
                                </SelectContent>
                             </Select>
                          </div>
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">English Proficiency Test</Label>
                             <Select value={studentDossier.englishTestType || ''} onValueChange={(v: any) => updateDossier('englishTestType', v)}>
                                <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none text-left"><SelectValue placeholder="Select Test" /></SelectTrigger>
                                <SelectContent>
                                   <SelectItem value="None">No Test Yet</SelectItem>
                                   <SelectItem value="IELTS">IELTS</SelectItem>
                                   <SelectItem value="TOEFL">TOEFL</SelectItem>
                                   <SelectItem value="Duolingo">Duolingo</SelectItem>
                                   <SelectItem value="PTE">PTE</SelectItem>
                                </SelectContent>
                             </Select>
                          </div>
                          <div className="space-y-2 text-left">
                             <Label className="text-[9px] font-bold uppercase text-muted-foreground ml-1">Target Intake Year</Label>
                             <Input 
                                value={studentDossier.startYear || ''} 
                                onChange={(e) => updateDossier('startYear', e.target.value)}
                                placeholder="e.g. 2024 / Sept"
                                className="h-12 rounded-xl bg-muted/30 border-none"
                             />
                          </div>
                       </div>
                    </div>
                 </Card>
               </TabsContent>

               <TabsContent value="messages">
                 <ChatInterface studentId={studentDossier.id} />
               </TabsContent>
             </Tabs>
          </div>

          <div className="space-y-8">
             <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-card text-center">
                <div className="w-24 h-24 bg-[#FFD700] rounded-[2rem] flex items-center justify-center text-4xl font-black text-black mx-auto mb-6 shadow-2xl">
                   {getInitials(studentDossier.counselorName)}
                </div>
                <h4 className="text-xl font-black uppercase tracking-tight">{studentDossier.counselorName || 'Unassigned'}</h4>
                <p className="text-[10px] font-bold text-[#FFD700] uppercase tracking-[0.2em] mb-8">Authorized Advisor</p>
                <div className="space-y-3">
                   <Button onClick={() => setActiveHubTab('messages')} className="w-full h-14 rounded-2xl bg-[#111621] text-white font-black uppercase text-[9px] tracking-widest shadow-xl flex gap-3 hover:bg-[#FFD700] hover:text-black transition-all items-center justify-center"><MessageCircle className="w-4 h-4" /> Message Advisor</Button>
                   <Button variant="outline" className="w-full h-14 rounded-2xl font-black uppercase text-[9px] tracking-widest border-border hover:bg-muted">Book Consultation</Button>
                </div>
             </Card>

             <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-[#FFD700] text-black relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 p-8 opacity-10"><Receipt className="w-32 h-32" /></div>
                <h4 className="text-[9px] font-black uppercase tracking-[0.4em] mb-8 opacity-70">Financial Telemetry</h4>
                <div className="space-y-2">
                   <p className="text-xs font-black uppercase">Outstanding Fees</p>
                   <p className="text-4xl font-black tracking-tighter">£0.00</p>
                </div>
                <Button className="w-full mt-10 h-14 bg-[#111621] text-white rounded-2xl font-black uppercase text-[9px] tracking-widest hover:bg-black">Request Invoice</Button>
             </Card>
          </div>
       </div>
    </div>
  );
}

function CounselorsHubView() {
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedCounselor, setSelectedCounselor] = useState<UserProfile | null>(null);

  useEffect(() => {
    const unsubC = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    const unsubS = onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
    const unsubT = onSnapshot(collection(db, "tasks"), (snap) => setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task))));
    return () => { unsubC(); unsubS(); unsubT(); };
  }, []);

  const counselorMetrics = useMemo(() => {
    return counselors.map(c => {
      const cStudents = students.filter(s => s.counselorId === c.uid);
      const cTasks = tasks.filter(t => t.assignedTo === c.uid && t.status === 'pending');
      return {
        ...c,
        studentCount: cStudents.length,
        taskCount: cTasks.length,
        convertedCount: cStudents.filter(s => s.status === 'Converted').length
      };
    });
  }, [counselors, students, tasks]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div className="text-left">
             <h2 className="text-3xl font-black uppercase tracking-tight">Admissions Oversight</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Counselor Portfolio Performance Matrix</p>
          </div>
          <Button className="h-14 px-8 rounded-2xl bg-secondary text-secondary-foreground font-black uppercase text-[10px] tracking-widest shadow-xl flex gap-3"><FileSpreadsheet className="w-5 h-5" /> Export Analytics</Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="Total Advisors" value={counselors.length} icon={<Users className="text-[#FFD700]" />} />
          <MetricCard title="Global Portfolio" value={students.length} icon={<Briefcase className="text-[#FFD700]" />} />
          <MetricCard title="Active Signals" value={tasks.filter(t => t.status === 'pending').length} icon={<Megaphone className="text-[#FFD700]" />} />
          <MetricCard title="Yield Velocity" value={`${Math.round((students.filter(s => s.status === 'Converted').length / (students.length || 1)) * 100)}%`} icon={<TrendingUp className="text-[#FFD700]" />} />
       </div>

       <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden mt-10">
          <Table>
             <TableHeader className="bg-muted">
                <TableRow className="border-none">
                   <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Authorized Personnel</TableHead>
                   <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-center">Active Portfolio</TableHead>
                   <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-center">Pending Tasks</TableHead>
                   <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-center">Conversion Yield</TableHead>
                   <TableHead className="px-10 py-6 text-right"></TableHead>
                </TableRow>
             </TableHeader>
             <TableBody>
                {counselorMetrics.map(c => (
                  <TableRow key={c.uid} className="hover:bg-muted/50 border-border/50 transition-colors cursor-pointer group" onClick={() => setSelectedCounselor(c)}>
                     <TableCell className="px-10 py-6">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-xl bg-[#FFD700]/10 text-[#FFD700] flex items-center justify-center font-black text-xs shadow-sm group-hover:bg-[#FFD700] group-hover:text-black transition-all">{getInitials(c.name)}</div>
                           <div className="text-left"><p className="text-sm font-black text-foreground uppercase tracking-tight">{c.name}</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{c.branch || 'Global Command'}</p></div>
                        </div>
                     </TableCell>
                     <TableCell className="px-10 py-6 text-center">
                        <Badge className="bg-muted text-foreground border-none font-black text-xs px-4 py-1.5 rounded-xl">{c.studentCount} Leads</Badge>
                     </TableCell>
                     <TableCell className="px-10 py-6 text-center">
                        <Badge className={cn("border-none font-black text-xs px-4 py-1.5 rounded-xl", c.taskCount > 5 ? 'bg-destructive/10 text-destructive' : 'bg-emerald-500/10 text-emerald-500')}>{c.taskCount} Nodes</Badge>
                     </TableCell>
                     <TableCell className="px-10 py-6 text-center">
                        <div className="space-y-2">
                           <span className="text-[10px] font-black uppercase text-[#FFD700]">{c.convertedCount} Converted</span>
                           <div className="h-1.5 w-32 bg-muted rounded-full mx-auto overflow-hidden"><div className="h-full bg-[#FFD700] rounded-full" style={{ width: `${(c.convertedCount / (c.studentCount || 1)) * 100}%` }}></div></div>
                        </div>
                     </TableCell>
                     <TableCell className="px-10 py-6 text-right">
                        <Button variant="ghost" size="icon" className="hover:bg-[#FFD700]/10 text-[#FFD700] rounded-xl"><ChevronRight className="w-5 h-5" /></Button>
                     </TableCell>
                  </TableRow>
                ))}
             </TableBody>
          </Table>
       </Card>

       {selectedCounselor && (
         <CounselorPortfolioView 
           counselor={selectedCounselor} 
           students={students.filter(s => s.counselorId === selectedCounselor.uid)}
           tasks={tasks.filter(t => t.assignedTo === selectedCounselor.uid)}
           onClose={() => setSelectedCounselor(null)} 
         />
       )}
    </div>
  );
}

function CounselorPortfolioView({ counselor, students, tasks, onClose }: { counselor: UserProfile, students: Student[], tasks: Task[], onClose: () => void }) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="rounded-[3rem] p-0 max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl bg-card border-none flex flex-col">
        <DialogHeader className="p-8 bg-muted/30 border-b border-border flex items-center justify-between shrink-0 text-left">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-[1.5rem] bg-[#FFD700] text-black flex items-center justify-center text-2xl font-black shadow-xl">
              {getInitials(counselor.name)}
            </div>
            <div className="text-left">
              <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-left">{counselor.name}</DialogTitle>
              <div className="text-sm text-muted-foreground flex items-center gap-3 mt-1 text-left">
                <Badge className="bg-[#FFD700]/10 text-[#FFD700] border-none text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">{counselor.role.toUpperCase()}</Badge>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">{counselor.branch || 'Global'} Branch</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-10 bg-card">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="p-6 bg-muted/30 rounded-3xl border border-border/50 text-center">
                 <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Portfolio Size</p>
                 <p className="text-2xl font-black text-foreground">{students.length}</p>
              </div>
              <div className="p-6 bg-muted/30 rounded-3xl border border-border/50 text-center">
                 <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Conversion Yield</p>
                 <p className="text-2xl font-black text-[#FFD700]">{students.filter(s => s.status === 'Converted').length}</p>
              </div>
              <div className="p-6 bg-muted/30 rounded-3xl border border-border/50 text-center">
                 <p className="text-[9px] font-black uppercase text-muted-foreground tracking-widest mb-1">Pending Signals</p>
                 <p className="text-2xl font-black text-emerald-500">{tasks.filter(t => t.status === 'pending').length}</p>
              </div>
           </div>

           <Tabs defaultValue="portfolio" className="w-full">
              <TabsList className="bg-muted h-12 rounded-xl p-1 mb-8 w-fit border border-border/50">
                <TabsTrigger value="portfolio" className="rounded-lg px-8 font-black uppercase text-[9px] tracking-widest h-10">Student Registry</TabsTrigger>
                <TabsTrigger value="tasks" className="rounded-lg px-8 font-black uppercase text-[9px] tracking-widest h-10">Operational Nodes</TabsTrigger>
              </TabsList>

              <TabsContent value="portfolio">
                 <Card className="rounded-[2rem] border-none shadow-sm bg-muted/20 overflow-hidden">
                    <Table>
                       <TableHeader className="bg-muted/50">
                          <TableRow className="border-none">
                             <TableHead className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-left">Dossier</TableHead>
                             <TableHead className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-center">Stage</TableHead>
                             <TableHead className="px-6 py-4 text-[9px] font-black uppercase tracking-widest text-right">Country</TableHead>
                          </TableRow>
                       </TableHeader>
                       <TableBody>
                          {students.map(s => (
                            <TableRow key={s.id} className="border-border/30">
                               <TableCell className="px-6 py-4 text-xs font-black uppercase text-left">{s.name}</TableCell>
                               <TableCell className="px-6 py-4 text-center">
                                  <Badge className="bg-[#FFD700]/10 text-[#FFD700] border-none text-[8px] font-bold px-2 py-0.5 rounded">{s.status.toUpperCase()}</Badge>
                               </TableCell>
                               <TableCell className="px-6 py-4 text-right text-[10px] font-bold text-muted-foreground uppercase">{s.country}</TableCell>
                            </TableRow>
                          ))}
                          {students.length === 0 && <TableRow><TableCell colSpan={3} className="py-10 text-center italic text-muted-foreground text-[10px] font-black uppercase tracking-widest">No assigned leads detected.</TableCell></TableRow>}
                       </TableBody>
                    </Table>
                 </Card>
              </TabsContent>

              <TabsContent value="tasks">
                 <div className="space-y-4">
                    {tasks.map(t => (
                      <div key={t.id} className="p-5 bg-muted/20 rounded-2xl border border-border/50 flex items-center justify-between text-left">
                         <div className="text-left">
                            <p className="text-sm font-black uppercase text-foreground">{t.title}</p>
                            <p className="text-[10px] text-muted-foreground font-medium mt-1">{t.description}</p>
                         </div>
                         <Badge className={cn("text-[8px] font-black px-2 py-1 rounded", t.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500')}>{t.status.toUpperCase()}</Badge>
                      </div>
                    ))}
                    {tasks.length === 0 && <p className="py-10 text-center italic text-muted-foreground text-[10px] font-black uppercase tracking-widest">No operational signals assigned.</p>}
                 </div>
              </TabsContent>
           </Tabs>
        </div>

        <DialogFooter className="p-8 border-t border-border shrink-0 bg-muted/10">
           <Button variant="ghost" onClick={onClose} className="h-12 px-10 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-muted">Close Hub</Button>
           <Button className="h-12 px-10 rounded-xl bg-secondary text-secondary-foreground font-black uppercase text-[10px] tracking-widest shadow-xl">Contact Advisor</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MetricCard({ title, value, icon, trend }: any) {
  return (
    <Card className="rounded-[2.5rem] p-8 border-none shadow-xl bg-card transition-all hover:-translate-y-1 relative overflow-hidden">
       <div className="flex justify-between items-start mb-6">
          <div className="p-3 bg-muted rounded-2xl">{icon}</div>
          {trend && <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black">{trend}</Badge>}
       </div>
       <p className="text-3xl font-black tracking-tighter text-foreground mb-1 text-left">{value}</p>
       <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest text-left">{title}</p>
    </Card>
  );
}

function FinancialCommandCenter() {
  const { isAdmin, profile } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isUpdatePOFOpen, setIsUpdatePOFOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [activeFinTab, setActiveFinTab] = useState('pof');
  const { toast } = useToast();

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubS = onSnapshot(q, (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived)));
    const unsubI = onSnapshot(collection(db, "invoices"), (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice))));
    return () => { unsubS(); unsubI(); };
  }, [isAdmin, profile]);

  const stats = useMemo(() => {
    const verified = students.filter(s => s.pofStatus === 'Verified').length;
    const pendingInvoices = invoices.filter(i => i.status !== 'Paid').length;
    const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + i.total, 0);
    return { verified, pendingInvoices, totalRevenue };
  }, [students, invoices]);

  const handleUpdatePOF = async (e: any) => {
    e.preventDefault();
    if (!selectedStudent) return;
    const formData = new FormData(e.target);
    const balance = Number(formData.get('balance'));
    const required = Number(formData.get('required'));
    const status = balance >= required ? 'Verified' : 'Deficit';
    
    try {
      await updateDoc(doc(db, "students", selectedStudent.id), {
        pofBalance: balance,
        pofRequired: required,
        pofCurrency: formData.get('currency'),
        pofStatus: status,
        pofMaturityStart: Timestamp.now()
      });
      setIsUpdatePOFOpen(false);
      toast({ title: "Financial Node Synchronized" });
    } catch (e) { swallowError(e, "POF Update Protocol"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div className="text-left">
             <h2 className="text-3xl font-black uppercase tracking-tight">Financial Command Center</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Proof of Funds & Agency Revenue Monitor</p>
          </div>
          <div className="flex gap-4">
             <Button className="h-14 px-8 rounded-2xl bg-[#FFD700] text-black font-black uppercase text-[10px] tracking-widest shadow-xl flex gap-3"><Receipt className="w-5 h-5" /> New Invoice</Button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard title="POF Verified Nodes" value={stats.verified} icon={<Scale className="text-[#FFD700]" />} />
          <MetricCard title="Pending Vouchers" value={stats.pendingInvoices} icon={<Receipt className="text-[#FFD700]" />} />
          <MetricCard title="Net Authorized Revenue" value={`£${stats.totalRevenue.toLocaleString()}`} icon={<WalletCards className="text-[#FFD700]" />} />
       </div>

       <Tabs value={activeFinTab} onValueChange={setActiveFinTab} className="w-full">
          <TabsList className="bg-card h-14 rounded-2xl p-1 mb-8 shadow-md border-none w-fit">
             <TabsTrigger value="pof" className="rounded-xl px-10 font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">POF Monitor</TabsTrigger>
             <TabsTrigger value="invoices" className="rounded-xl px-10 font-black uppercase text-[9px] tracking-widest h-12 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Service Invoices</TabsTrigger>
          </TabsList>

          <TabsContent value="pof">
             <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                <Table>
                   <TableHeader className="bg-muted/50">
                      <TableRow className="border-none">
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Identity Node</TableHead>
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-center">Required Funds</TableHead>
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-center">Current Balance</TableHead>
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-center">Maturity Status</TableHead>
                         <TableHead className="px-8 py-6 text-right"></TableHead>
                      </TableRow>
                   </TableHeader>
                   <TableBody>
                      {students.map(s => {
                        const gap = (s.pofRequired || 0) - (s.pofBalance || 0);
                        const daysLeft = s.pofMaturityStart ? 28 - differenceInDays(new Date(), s.pofMaturityStart.toDate()) : null;
                        return (
                          <TableRow key={s.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                             <TableCell className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center font-black text-xs">{getInitials(s.name)}</div>
                                   <div className="text-left"><p className="text-sm font-black uppercase text-foreground">{s.name}</p><p className="text-[10px] text-muted-foreground font-bold uppercase">{s.country}</p></div>
                                </div>
                             </TableCell>
                             <TableCell className="px-8 py-6 text-center font-black text-sm">{s.pofCurrency || '£'} {s.pofRequired?.toLocaleString() || '0'}</TableCell>
                             <TableCell className="px-8 py-6 text-center">
                                <div className="space-y-1">
                                   <p className="text-sm font-black">{s.pofCurrency || '£'} {s.pofBalance?.toLocaleString() || '0'}</p>
                                   {gap > 0 && <p className="text-[9px] font-black text-destructive uppercase">Deficit: {s.pofCurrency || '£'}{gap.toLocaleString()}</p>}
                                </div>
                             </TableCell>
                             <TableCell className="px-8 py-6 text-center">
                                <div className="flex flex-col items-center gap-2">
                                   <Badge className={cn("border-none text-[8px] font-black px-2 py-0.5 rounded uppercase", s.pofStatus === 'Verified' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-black')}>
                                      {s.pofStatus || 'PENDING'}
                                   </Badge>
                                   {s.pofStatus === 'Verified' && daysLeft !== null && (
                                     <span className="text-[8px] font-bold text-muted-foreground uppercase">{daysLeft > 0 ? `${daysLeft} Days to Maturity` : 'Matured'}</span>
                                   )}
                                </div>
                             </TableCell>
                             <TableCell className="px-8 py-6 text-right">
                                <Button variant="ghost" size="icon" className="hover:bg-[#FFD700]/10 text-[#FFD700]" onClick={() => { setSelectedStudent(s); setIsUpdatePOFOpen(true); }}><Landmark className="w-5 h-5" /></Button>
                             </TableCell>
                          </TableRow>
                        );
                      })}
                   </TableBody>
                </Table>
             </Card>
          </TabsContent>

          <TabsContent value="invoices">
             <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
                <Table>
                   <TableHeader className="bg-muted/50">
                      <TableRow className="border-none">
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Reference</TableHead>
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-left">Student Dossier</TableHead>
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-center">Amount</TableHead>
                         <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-center">Status</TableHead>
                         <TableHead className="px-8 py-6 text-right"></TableHead>
                      </TableRow>
                   </TableHeader>
                   <TableBody>
                      {invoices.map(invoice => (
                        <TableRow key={invoice.id} className="hover:bg-muted/30 border-border/50 transition-colors">
                           <TableCell className="px-8 py-6 font-mono text-[10px] font-bold uppercase">{invoice.reference}</TableCell>
                           <TableCell className="px-8 py-6 text-sm font-black uppercase">{invoice.studentName}</TableCell>
                           <TableCell className="px-8 py-6 text-center font-black text-sm">{invoice.currency} {invoice.total.toLocaleString()}</TableCell>
                           <TableCell className="px-8 py-6 text-center">
                              <Badge className={cn("border-none text-[8px] font-black px-3 py-1 rounded-lg uppercase", 
                                invoice.status === 'Paid' ? 'bg-emerald-500 text-white' : 
                                invoice.status === 'Draft' ? 'bg-muted text-muted-foreground' : 'bg-amber-500 text-black')}>
                                {invoice.status.toUpperCase()}
                              </Badge>
                           </TableCell>
                           <TableCell className="px-8 py-6 text-right">
                              <Button variant="ghost" size="icon" className="hover:bg-[#FFD700]/10 text-[#FFD700]"><FileText className="w-5 h-5" /></Button>
                           </TableCell>
                        </TableRow>
                      ))}
                      {invoices.length === 0 && <TableRow><TableCell colSpan={5} className="py-20 text-center italic text-muted-foreground font-bold uppercase text-[10px] tracking-widest">No active financial vouchers detected.</TableCell></TableRow>}
                   </TableBody>
                </Table>
             </Card>
          </TabsContent>
       </Tabs>

       <Dialog open={isUpdatePOFOpen} onOpenChange={setIsUpdatePOFOpen}>
          <DialogContent className="rounded-[2.5rem] p-12 max-w-xl bg-card border-none shadow-2xl">
             <DialogHeader className="mb-8 text-left">
                <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-left">Update Financial Telemetry</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">Synchronize bank balance and required funding for {selectedStudent?.name}.</DialogDescription>
             </DialogHeader>
             <form onSubmit={handleUpdatePOF} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2 text-left">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Currency Hub</Label>
                      <Select name="currency" defaultValue={selectedStudent?.pofCurrency || 'GBP'}>
                         <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none"><SelectValue /></SelectTrigger>
                         <SelectContent>{['GBP', 'USD', 'EUR', 'CAD', 'NGN'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2 text-left">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Required Amount</Label>
                      <Input name="required" type="number" defaultValue={selectedStudent?.pofRequired} className="h-14 rounded-2xl bg-muted/30 border-none font-bold" />
                   </div>
                </div>
                <div className="space-y-2 text-left">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Current Bank Balance</Label>
                   <Input name="balance" type="number" defaultValue={selectedStudent?.pofBalance} className="h-14 rounded-2xl bg-muted/30 border-none font-bold" />
                </div>
                <Button type="submit" className="w-full h-16 bg-[#FFD700] text-black rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Synchronize Financial Node</Button>
             </form>
          </DialogContent>
       </Dialog>
    </div>
  );
}

function VisaHubView() {
  const [visas, setVisas] = useState<VisaApplication[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeVisaTab, setActiveVisaTab] = useState('active');
  const [selectedVisa, setSelectedVisa] = useState<VisaApplication | null>(null);

  useEffect(() => {
    const unsubV = onSnapshot(collection(db, "visa_applications"), (snap) => setVisas(snap.docs.map(d => ({ id: d.id, ...d.data() } as VisaApplication))));
    const unsubS = onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
    return () => { unsubV(); unsubS(); };
  }, []);

  const currentStudent = students.find(s => s.id === selectedVisa?.studentId);

  const stats = useMemo(() => ({
    total: visas.length,
    cas: visas.filter(v => v.casStatus === 'Issued').length,
    decision: visas.filter(v => v.visaStatus === 'Decision Received').length
  }), [visas]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div className="text-left">
             <h2 className="text-3xl font-black uppercase tracking-tight">Visa Command Center</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Authorized Milestone Monitor</p>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard title="Active Protocols" value={stats.total} icon={<Plane className="text-[#FFD700]" />} />
          <MetricCard title="CAS Issued" value={stats.cas} icon={<ShieldCheck className="text-[#FFD700]" />} />
          <MetricCard title="Decision Terminal" value={stats.decision} icon={<CheckCircle2 className="text-emerald-500" />} />
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-1 rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
             <div className="p-6 bg-muted/50 border-b border-border text-[10px] font-black uppercase tracking-widest text-left">Transmission Feed</div>
             <ScrollArea className="h-[600px]">
                <div className="p-4 space-y-4">
                   {visas.map(v => {
                      const s = students.find(st => st.id === v.studentId);
                      return (
                        <div key={v.id} onClick={() => setSelectedVisa(v)} className={cn("p-5 rounded-[1.5rem] cursor-pointer transition-all border text-left", selectedVisa?.id === v.id ? 'bg-[#FFD700]/10 border-[#FFD700]' : 'bg-muted/30 border-transparent hover:bg-muted/50')}>
                           <p className="text-xs font-black uppercase text-foreground mb-1">{s?.name || 'Loading Node...'}</p>
                           <div className="flex justify-between items-center">
                              <Badge variant="outline" className="text-[8px] font-bold px-2 py-0">{v.visaStatus.toUpperCase()}</Badge>
                              <span className="text-[8px] font-bold text-muted-foreground uppercase">{s?.country}</span>
                           </div>
                        </div>
                      );
                   })}
                </div>
             </ScrollArea>
          </Card>

          <Card className="lg:col-span-2 rounded-[2.5rem] border-none shadow-xl bg-card p-10 relative overflow-hidden text-left">
             {!selectedVisa ? (
               <div className="h-full flex flex-col items-center justify-center space-y-4 text-center">
                  <Plane className="w-16 h-16 text-muted-foreground/20 animate-bounce" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Select a transmission node to begin audit.</p>
               </div>
             ) : (
               <div className="space-y-10 animate-in slide-in-from-right-4">
                  <div className="flex justify-between items-start">
                     <div className="text-left">
                        <h3 className="text-2xl font-black uppercase tracking-tight">{currentStudent?.name}</h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Dossier Protocol Sync active</p>
                     </div>
                     <Badge className="bg-[#FFD700] text-black font-black uppercase px-4 py-2 rounded-xl text-[10px]">{selectedVisa.visaStatus.toUpperCase()}</Badge>
                  </div>

                  <div className="space-y-0 text-left">
                     {[
                       { title: 'CAS Issuance Protocol', desc: 'Confirmation of Acceptance for Studies verification.', status: selectedVisa.casStatus === 'Issued' },
                       { title: 'IHS Transmission', desc: 'Immigration Health Surcharge payment confirmation.', status: selectedVisa.ihsStatus === 'Paid' },
                       { title: 'Biometrics Capture Hub', desc: 'Official appointment for identity validation.', status: selectedVisa.visaStatus === 'Biometrics Set' || selectedVisa.visaStatus === 'Decision Received' },
                       { title: 'Final Authorization Outcome', desc: 'Consulate decision received and logged.', status: selectedVisa.visaStatus === 'Decision Received' }
                     ].map((milestone, idx) => (
                       <div key={idx} className={cn("relative flex gap-6 pb-12 step-line", milestone.status && "step-line-active", idx === 3 && "step-line-last")}>
                          <div className={cn("z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-lg transition-colors", milestone.status ? "bg-[#FFD700] text-black" : "bg-muted text-muted-foreground")}>
                             {milestone.status ? <Check className="w-5 h-5 font-black" /> : <Clock className="w-5 h-5" />}
                          </div>
                          <div className="flex flex-col">
                             <p className={cn("text-sm font-black uppercase tracking-tight", milestone.status ? "text-foreground" : "text-muted-foreground")}>{milestone.title}</p>
                             <p className="text-xs text-muted-foreground mt-1 font-medium">{milestone.desc}</p>
                          </div>
                       </div>
                     ))}
                  </div>

                  <div className="pt-8 border-t border-border flex gap-4">
                     <Button className="h-12 px-6 rounded-xl bg-secondary text-white font-black uppercase text-[10px] tracking-widest">Update CAS Node</Button>
                     <Button className="h-12 px-6 rounded-xl bg-secondary text-white font-black uppercase text-[10px] tracking-widest">Set Biometrics Date</Button>
                     <Button variant="ghost" className="h-12 px-6 rounded-xl text-[#FFD700] font-black uppercase text-[10px] tracking-widest ml-auto">Export PDF Log</Button>
               </div>
               </div>
             )}
          </Card>
       </div>
    </div>
  );
}

function ReportsHubView() {
  const [students, setStudents] = useState<Student[]>([]);
  
  useEffect(() => {
    return onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
  }, []);

  const reportData = useMemo(() => {
    const months = 6;
    const data = [];
    const now = new Date();
    for (let i = months - 1; i >= 0; i--) {
      const month = subMonths(startOfMonth(now), i);
      const label = format(month, 'MMM');
      const count = students.filter(s => {
        const d = s.createdAt?.toDate();
        return d && d >= month && d < startOfMonth(subMonths(month, -1));
      }).length;
      data.push({ name: label, recruitment: count + Math.floor(Math.random() * 5) });
    }
    return data;
  }, [students]);

  const pieData = useMemo(() => {
    const statuses = students.reduce((acc, s) => {
      acc[s.status] = (acc[s.status] || 0) + 1;
      return acc;
    }, {} as any);
    return Object.entries(statuses).map(([name, value]) => ({ name, value }));
  }, [students]);

  const COLORS = ['#FFD700', '#111621', '#475569', '#94a3b8', '#cbd5e1'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div className="text-left">
             <h2 className="text-3xl font-black uppercase tracking-tight">Intelligence Reports</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Authorized Yield Analytics & Productivity Matrix</p>
          </div>
          <Button className="h-14 px-8 rounded-2xl bg-[#FFD700] text-black font-black uppercase text-[10px] tracking-widest shadow-xl flex gap-3"><FileDown className="w-5 h-5" /> Export XLSX</Button>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-card text-left">
             <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] mb-8">Recruitment Velocity (6M)</h4>
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={reportData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800, fill: 'hsl(var(--muted-foreground))' }} />
                      <RechartsTooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                      <Line type="monotone" dataKey="recruitment" stroke="#FFD700" strokeWidth={4} dot={{ fill: '#FFD700', strokeWidth: 2, r: 6 }} activeDot={{ r: 8 }} />
                   </LineChart>
                </ResponsiveContainer>
             </div>
          </Card>

          <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-card text-left">
             <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFD700] mb-8">Yield Distribution Matrix</h4>
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <RePieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                         {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip />
                   </RePieChart>
                </ResponsiveContainer>
             </div>
             <div className="mt-4 grid grid-cols-2 gap-4">
                {pieData.map((d, i) => (
                  <div key={i} className="flex items-center gap-2">
                     <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                     <span className="text-[9px] font-bold uppercase text-muted-foreground truncate">{d.name}: {d.value}</span>
                  </div>
                ))}
             </div>
          </Card>
       </div>

       <Card className="rounded-[2.5rem] p-10 border-none shadow-xl bg-[#111621] text-white relative overflow-hidden text-left">
          <div className="absolute top-0 right-0 p-10 opacity-5"><TrendingUp className="w-64 h-64 text-[#FFD700]" /></div>
          <div className="relative z-10">
             <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#FFD700] mb-8">Conversion Intelligence Summary</h4>
             <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="space-y-2">
                   <p className="text-[9px] font-black uppercase text-slate-500">Average Yield Rate</p>
                   <p className="text-4xl font-black">24.8%</p>
                   <p className="text-[8px] font-bold text-emerald-400 flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> +5.2% VS PREVIOUS QTR</p>
                </div>
                <div className="space-y-2">
                   <p className="text-[9px] font-black uppercase text-slate-500">Lead Conversion Time</p>
                   <p className="text-4xl font-black">18D</p>
                   <p className="text-[8px] font-bold text-slate-400">AUTHORIZED BENCHMARK: 21D</p>
                </div>
                <div className="space-y-2">
                   <p className="text-[9px] font-black uppercase text-slate-500">Highest Yield Branch</p>
                   <p className="text-4xl font-black">Lagos</p>
                   <p className="text-[8px] font-bold text-[#FFD700]">MAIN HUB TERMINAL</p>
                </div>
                <div className="space-y-2">
                   <p className="text-[9px] font-black uppercase text-slate-500">Total System Dossiers</p>
                   <p className="text-4xl font-black">{students.length}</p>
                   <p className="text-[8px] font-bold text-slate-400 uppercase">TELEMETRY SYNC: ACTIVE</p>
                </div>
             </div>
          </div>
       </Card>
    </div>
  );
}

function TaskCenterView() {
  const { profile, isAdmin } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [taskForm, setTaskForm] = useState<Partial<Task>>({
    title: "",
    description: "",
    priority: "medium",
    category: "follow-up",
    assignedTo: profile?.uid || "",
    status: "pending"
  });
  const { toast } = useToast();

  useEffect(() => {
    const q = isAdmin ? collection(db, "tasks") : query(collection(db, "tasks"), where("assignedTo", "==", profile?.uid || ''));
    const unsubTasks = onSnapshot(q, (snap) => setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task))));
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    return () => { unsubTasks(); unsubUsers(); };
  }, [isAdmin, profile]);

  const handleSaveTask = async () => {
    if (!taskForm.title) return;
    try {
      const assignedUser = users.find(u => u.uid === taskForm.assignedTo);
      await addDoc(collection(db, "tasks"), {
        ...taskForm,
        assignedName: assignedUser?.name || profile?.name || "Advisor",
        createdAt: Timestamp.now(),
        status: 'pending'
      });
      setIsAddOpen(false);
      toast({ title: "Operational Task Initialized" });
    } catch (e) {
      swallowError(e, "Task Save Protocol");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div className="text-left">
             <h2 className="text-3xl font-black uppercase tracking-tight">Operational Tasks</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Authorized Agency Transmission Queue</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-14 px-8 rounded-2xl bg-[#FFD700] text-black font-black uppercase text-[10px] shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl hover:-translate-y-1 transition-all">
             <Plus className="w-5 h-5 mr-3" /> Initialize Task Node
          </Button>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tasks.map(t => (
            <Card key={t.id} className={cn("rounded-[2.5rem] p-10 border-none shadow-xl bg-card transition-all hover:shadow-2xl text-left", t.status === 'completed' && "opacity-60")}>
               <div className="flex justify-between items-start mb-8 pb-6 border-b border-border/50">
                  <Badge className={cn("text-[9px] font-black uppercase px-4 py-1.5 rounded-full border-none", t.priority === 'high' ? 'bg-destructive text-destructive-foreground' : 'bg-[#FFD700] text-black')}>{t.priority?.toUpperCase()}</Badge>
                  {t.status === 'pending' && <Button onClick={() => updateDoc(doc(db, "tasks", t.id), { status: 'completed' })} variant="ghost" size="icon" className="hover:bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="w-6 h-6" /></Button>}
               </div>
               <h4 className="text-xl font-black uppercase mb-3 tracking-tight text-left">{t.title}</h4>
               <p className="text-xs text-muted-foreground mb-8 font-medium leading-relaxed text-left">{t.description}</p>
               <div className="pt-6 border-t border-border/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center font-black text-[10px]">{getInitials(t.assignedName)}</div>
                     <span className="text-[10px] font-black uppercase text-muted-foreground">{t.assignedName}</span>
                  </div>
               </div>
            </Card>
          ))}
          {tasks.length === 0 && <div className="col-span-full py-20 text-center italic text-muted-foreground font-bold uppercase text-[10px] tracking-widest bg-muted/20 rounded-[3rem]">No active task nodes detected.</div>}
       </div>

       <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="rounded-[3rem] p-12 max-xl shadow-2xl border-none bg-card">
             <DialogHeader className="mb-8 text-left">
                <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-left">Initialize Operational Task</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">Authorized personnel delegation protocol for agency operations.</DialogDescription>
             </DialogHeader>
             <div className="space-y-6 py-8 border-y border-border/50 my-8">
                <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Task Objective</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} /></div>
                <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Technical Description</Label><textarea className="w-full h-32 rounded-2xl border-none bg-muted/30 p-5 text-sm font-medium focus:ring-2 focus:ring-[#FFD700] transition-all" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} /></div>
                <div className="space-y-2 text-left">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Assigned Personnel</Label>
                   <Select value={taskForm.assignedTo} onValueChange={v => setTaskForm({...taskForm, assignedTo: v})}>
                      <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none"><SelectValue /></SelectTrigger>
                      <SelectContent>
                         {users.filter(u => u.role !== 'student').map(u => <SelectItem key={u.uid} value={u.uid}>{u.name}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>
             <DialogFooter><Button onClick={handleSaveTask} className="w-full h-16 bg-[#FFD700] text-black rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl transition-all">Deploy Task Node</Button></DialogFooter>
          </DialogContent>
       </Dialog>
    </div>
  );
}

function AdminCenterView() { 
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userForm, setUserForm] = useState<Partial<UserProfile>>({ name: '', username: '', email: '', password: '', role: 'counselor', phoneNumber: '', branch: '' });
  const { profile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))), (e) => swallowError(e, "Admin User Registry"));
    const unsubLogs = onSnapshot(query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(50)), (snap) => setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as SystemLog))), (e) => swallowError(e, "Admin Audit Log"));
    getDoc(doc(db, "config", "meta_config")).then(snap => { if (snap.exists()) setConfig(snap.data() as AppConfig); });
    return () => { unsubUsers(); unsubLogs(); };
  }, []);

  const handleSaveUser = async () => {
    if (!userForm.username || !userForm.password) return;
    try {
      if (selectedUser) {
        await updateDoc(doc(db, "users", selectedUser.id || selectedUser.uid), userForm);
        logSystemAction("Personnel Modified", `Modified personnel profile for ${userForm.name}`, profile?.name || "System");
        toast({ title: "Personnel Profile Updated" });
      } else {
        const uid = Math.random().toString(36).substr(2, 9);
        await setDoc(doc(db, "users", uid), { ...userForm, uid, id: uid, createdAt: Timestamp.now(), isActive: true });
        logSystemAction("Personnel Created", `Manually onboarded personnel: ${userForm.name}`, profile?.name || "System");
        toast({ title: "New Personnel Onboarded" });
      }
      setIsUserDialogOpen(false);
    } catch (e: any) { swallowError(e, "Personnel Save Protocol"); }
  };

  const executeDeleteUser = async () => {
    if (!selectedUser) return;
    try {
      const docId = selectedUser.id || selectedUser.uid;
      await deleteDoc(doc(db, "users", docId));
      logSystemAction("Personnel Purged", `Terminated node for ${selectedUser.name}`, profile?.name || "System", "critical");
      toast({ title: "Authorized Node Terminated" });
      setIsDeleteConfirmOpen(false);
      setSelectedUser(null);
    } catch (e) { swallowError(e, "Personnel Deactivation Command"); }
  };

  const updateGlobalConfig = async (key: keyof AppConfig, value: any) => {
    try {
      await updateDoc(doc(db, "config", "meta_config"), { [key]: value });
      setConfig(prev => prev ? { ...prev, [key]: value } : null);
      toast({ title: "System Parameters Updated" });
    } catch (e) { swallowError(e, "Global Config Update"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Tabs defaultValue="personnel" className="w-full">
        <TabsList className="bg-card h-16 rounded-[1.5rem] p-1 mb-10 shadow-xl border-none">
           <TabsTrigger value="personnel" className="rounded-2xl px-10 font-black uppercase text-[10px] tracking-widest h-14 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Personnel Command</TabsTrigger>
           <TabsTrigger value="config" className="rounded-2xl px-10 font-black uppercase text-[10px] tracking-widest h-14 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">System Config</TabsTrigger>
           <TabsTrigger value="faults" className="rounded-2xl px-10 font-black uppercase text-[10px] tracking-widest h-14 data-[state=active]:bg-[#FFD700] data-[state=active]:text-black transition-all">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="space-y-8">
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black uppercase tracking-tight text-left">Security Clearance Hub</h3>
              <Button onClick={() => { setSelectedUser(null); setUserForm({ role: 'counselor' }); setIsUserDialogOpen(true); }} className="h-14 px-8 rounded-2xl bg-[#FFD700] text-black font-black uppercase text-[10px] shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl transition-all"><UserPlus className="w-5 h-5 mr-3" /> Create Personnel</Button>
           </div>
           <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
              <Table>
                 <TableHeader className="bg-muted">
                    <TableRow className="border-none">
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Identity</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Role/Branch</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Terminal Username</TableHead>
                       <TableHead className="px-10 py-6 text-right"></TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {users.map(u => (
                      <TableRow key={u.id} className="hover:bg-muted/50 border-border/50 transition-colors">
                         <TableCell className="px-10 py-6">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-xl bg-[#FFD700]/10 text-[#FFD700] flex items-center justify-center font-black text-xs shadow-sm">{getInitials(u.name)}</div>
                               <div className="text-left"><p className="text-sm font-black text-foreground uppercase tracking-tight">{u.name}</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{u.email}</p></div>
                            </div>
                         </TableCell>
                         <TableCell className="px-10 py-6">
                            <div className="flex flex-col gap-2 text-left">
                               <Badge className="w-fit text-[9px] font-black uppercase bg-[#FFD700] text-black border-none px-3 py-1 rounded-lg shadow-sm">{u.role}</Badge>
                               <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{u.branch || 'Global Command'}</span>
                            </div>
                         </TableCell>
                         <TableCell className="px-10 py-6 text-sm font-mono font-bold text-foreground bg-muted/20 text-left">{u.username}</TableCell>
                         <TableCell className="px-10 py-6 text-right space-x-3">
                            <Button variant="ghost" size="icon" className="hover:bg-[#FFD700]/10 text-[#FFD700] rounded-xl" onClick={() => { setSelectedUser(u); setUserForm(u); setIsUserDialogOpen(true); }}><Edit className="w-5 h-5" /></Button>
                            <Button variant="ghost" size="icon" className="hover:bg-destructive/10 text-destructive rounded-xl" disabled={u.uid === profile?.uid} onClick={() => { setSelectedUser(u); setIsDeleteConfirmOpen(true); }}><Trash2 className="w-5 h-5" /></Button>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-8">
           <Card className="rounded-[3rem] p-12 border-none shadow-2xl bg-card terminal-glow relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#FFD700]"></div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#FFD700] mb-10 flex items-center gap-3 text-left"><ShieldAlert className="w-5 h-5" /> Global Service Access Control</h4>
              <div className="grid md:grid-cols-2 gap-8">
                 <div className="flex items-center justify-between p-8 bg-muted/40 rounded-[2.5rem] border border-border/50 text-left">
                    <div className="text-left"><p className="text-sm font-black uppercase text-foreground tracking-tight">Enforce 2FA Protocol</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Multi-factor identity challenge on session init</p></div>
                    <Switch checked={config?.enforce2FA || false} onCheckedChange={(v) => updateGlobalConfig('enforce2FA', v)} />
                 </div>
                 <div className="flex items-center justify-between p-8 bg-muted/40 rounded-[2.5rem] border border-border/50 text-left">
                    <div className="text-left"><p className="text-sm font-black uppercase text-foreground tracking-tight">Operational Logging</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Deep terminal audit telemetry capture</p></div>
                    <Switch checked={config?.operationalLogging || false} onCheckedChange={(v) => updateGlobalConfig('operationalLogging', v)} />
                 </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="faults" className="space-y-8">
           <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
              <Table>
                 <TableHeader className="bg-muted">
                    <TableRow className="border-none">
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Severity</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Action Node</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Authorized By</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-left">Timestamp</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {logs.map(log => (
                      <TableRow key={log.id} className="hover:bg-muted/50 border-border/50 transition-colors text-left">
                         <TableCell className="px-10 py-6">
                            <Badge className={cn("text-[9px] font-black uppercase px-3 py-1 rounded-lg border-none", log.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-[#FFD700] text-black')}>{log.type}</Badge>
                         </TableCell>
                         <TableCell className="px-10 py-6">
                            <div className="text-left"><p className="text-sm font-black text-foreground uppercase tracking-tight">{log.action}</p><p className="text-[10px] text-muted-foreground line-clamp-1 font-medium mt-1 uppercase tracking-widest">{log.details}</p></div>
                         </TableCell>
                         <TableCell className="px-10 py-6 text-[10px] font-black uppercase text-foreground bg-muted/10 tracking-widest text-left">{log.performedByName}</TableCell>
                         <TableCell className="px-10 py-6 text-[10px] font-bold text-muted-foreground font-mono text-left">{format(log.createdAt.toDate(), 'MMM d, HH:mm:ss')}</TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
         <DialogContent className="rounded-[3rem] p-12 max-w-2xl shadow-2xl bg-card border-none">
            <DialogHeader className="mb-8 text-left">
               <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-left">{selectedUser ? 'Modify Personnel' : 'Initialize Personnel Node'}</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">Manage authorized staff credentials and agency access levels.</DialogDescription>
            </DialogHeader>
            <div className="grid md:grid-cols-2 gap-8 py-8 border-y border-border/50 my-8">
               <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Identity Name</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} /></div>
               <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Role Assignment</Label>
                  <Select value={userForm.role} onValueChange={(v: any) => setUserForm({...userForm, role: v})}>
                     <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none text-left"><SelectValue /></SelectTrigger>
                     <SelectContent>{['counselor', 'admin', 'finance', 'student', 'superadmin'].map(r => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
               </div>
               <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Terminal Username</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none font-mono" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} /></div>
               <div className="space-y-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Terminal Password</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none font-mono" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} /></div>
               <div className="space-y-2 md:col-span-2 text-left"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Authorized Email Address</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleSaveUser} className="w-full h-16 bg-[#FFD700] text-black rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest shadow-xl shadow-[#FFD700]/20 hover:shadow-2xl transition-all">Synchronize Personnel Registry</Button></DialogFooter>
         </DialogContent>
      </Dialog>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
         <DialogContent className="rounded-[2.5rem] p-12 max-w-md text-center bg-card border-none shadow-2xl">
            <DialogHeader className="mb-4 text-center">
               <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground text-center">Terminal Termination</DialogTitle>
               <DialogDescription className="hidden">Confirm personnel purge</DialogDescription>
            </DialogHeader>
            <div className="mx-auto w-20 h-20 bg-destructive/10 text-destructive rounded-[2rem] flex items-center justify-center mb-8 shadow-inner"><ShieldX className="w-10 h-10" /></div>
            <p className="text-xs text-muted-foreground font-bold leading-relaxed mb-10 uppercase tracking-widest">Are you certain you wish to purge the identity node for <span className="text-destructive underline decoration-2 underline-offset-4">{selectedUser?.name}</span>? This action is irreversible.</p>
            <div className="flex gap-4">
               <Button variant="ghost" className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-muted" onClick={() => setIsDeleteConfirmOpen(false)}>Abort Command</Button>
               <Button className="flex-1 h-14 rounded-2xl bg-destructive text-destructive-foreground font-black uppercase text-[10px] tracking-widest shadow-xl shadow-destructive/20" onClick={executeDeleteUser}>Confirm Purge</Button>
            </div>
         </DialogContent>
      </Dialog>
    </div>
  );
}

function SettingsView({ handleLogout }: any) {
  const { profile, isAdmin, viewAs, setViewAs, theme, setTheme } = useAuth();
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
       <Card className="rounded-[3rem] p-12 bg-card shadow-2xl border-none flex flex-col items-center gap-8 text-center terminal-glow relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-[#FFD700]"></div>
          <div className="w-44 h-44 rounded-[2.5rem] bg-[#FFD700] text-black flex items-center justify-center text-5xl font-black shadow-2xl border-4 border-background">
            {getInitials(profile?.name)}
          </div>
          <div className="text-center">
             <h2 className="text-4xl font-black uppercase tracking-tight text-foreground">{profile?.name}</h2>
             <Badge className="bg-[#FFD700]/10 text-[#FFD700] border-none text-[11px] font-black px-10 py-3 mt-4 uppercase tracking-widest rounded-2xl">{profile?.role}</Badge>
          </div>
          
          <div className="w-full space-y-8 pt-10 border-t border-border/50 text-left">
             <div className="grid md:grid-cols-2 gap-6">
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-[#FFD700] shadow-sm"><AtSign className="w-6 h-6" /></div>
                   <div className="text-left"><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Terminal ID</p><p className="text-sm font-black">{profile?.username}</p></div>
                </div>
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-[#FFD700] shadow-sm"><Mail className="w-6 h-6" /></div>
                   <div className="text-left"><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Authorized Email</p><p className="text-sm font-black truncate">{profile?.email}</p></div>
                </div>
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-[#FFD700] shadow-sm"><Key className="w-6 h-6" /></div>
                   <div className="text-left"><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Security Credentials</p><p className="text-sm font-black">{profile?.password || '••••••••'}</p></div>
                </div>
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-[#FFD700] shadow-sm"><Phone className="w-6 h-6" /></div>
                   <div className="text-left"><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Alert Mobile Node</p><p className="text-sm font-black">{profile?.phoneNumber || 'Not Synchronized'}</p></div>
                </div>
             </div>

             {isAdmin && (
               <div className="space-y-6">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2 text-left"><Fingerprint className="w-4 h-4" /> Security & Terminal Emulation</h4>
                 <div className="p-8 rounded-[3rem] bg-[#111621] border border-white/5 text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck className="w-32 h-32 text-[#FFD700]" /></div>
                    <p className="text-[9px] font-black uppercase text-slate-500 tracking-[0.2em] mb-6">Emulate Authorized Role</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                       <Button 
                         onClick={() => setViewAs(null)} 
                         className={cn("h-14 rounded-2xl font-black uppercase text-[10px] transition-all", !viewAs ? 'bg-[#FFD700] text-black' : 'bg-white/5 text-white hover:bg-white/10')}
                       >
                         <ShieldAlert className="w-4 h-4 mr-3" /> Admin Mode
                       </Button>
                       <Button 
                         onClick={() => setViewAs('counselor')} 
                         className={cn("h-14 rounded-2xl font-black uppercase text-[10px] transition-all", viewAs === 'counselor' ? 'bg-[#FFD700] text-black' : 'bg-white/5 text-white hover:bg-white/10')}
                       >
                         <UserCheck className="w-4 h-4 mr-3" /> Counselor Mode
                       </Button>
                       <Button 
                         onClick={() => setViewAs('student')} 
                         className={cn("h-14 rounded-2xl font-black uppercase text-[10px] transition-all", viewAs === 'student' ? 'bg-[#FFD700] text-black' : 'bg-white/5 text-white hover:bg-white/10')}
                       >
                         <GraduationCap className="w-4 h-4 mr-3" /> Student Mode
                       </Button>
                    </div>
                 </div>
               </div>
             )}

             <div className="space-y-6">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2 text-left"><Monitor className="w-4 h-4" /> Display Configuration</h4>
                <div className="flex gap-4 p-2 bg-muted/30 rounded-3xl border border-border/50">
                   <Button onClick={() => setTheme('light')} className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] transition-all", theme === 'light' ? 'bg-[#FFD700] text-black shadow-xl' : 'bg-transparent text-muted-foreground hover:bg-muted')}>Light Terminal</Button>
                   <Button onClick={() => setTheme('dark')} className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] transition-all", theme === 'dark' ? 'bg-[#FFD700] text-black shadow-xl' : 'bg-transparent text-muted-foreground hover:bg-muted')}>Dark Mode</Button>
                   <Button onClick={() => setTheme('amoled')} className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] transition-all", theme === 'amoled' ? 'bg-[#FFD700] text-black shadow-xl' : 'bg-transparent text-muted-foreground hover:bg-muted')}>Amoled Mode</Button>
                </div>
             </div>
          </div>

          <Button variant="ghost" onClick={handleLogout} className="w-full h-16 rounded-2xl bg-destructive/5 text-destructive hover:bg-destructive hover:text-destructive-foreground font-black uppercase text-[10px] tracking-[0.3em] transition-all border border-destructive/20 mt-8">Terminate Authorized Session</Button>
       </Card>
    </div>
  );
}
