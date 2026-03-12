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
  limit,
  getDoc,
  setDoc,
  deleteDoc
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { 
  Student, 
  UserProfile, 
  PartnerSchool, 
  ChatMessage,
  Task,
  SystemLog,
  Broadcast,
  AppConfig,
  VisaApplication,
  Invoice,
  Notification,
  POFRecord
} from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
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
  Send,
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
  MapPin,
  FileText,
  Search,
  CheckSquare,
  ChevronRight,
  UserCheck,
  ShieldX,
  Moon,
  Sun,
  Monitor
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
  SheetTitle
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn, getInitials } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, subDays } from "date-fns";
import { NavContent } from "@/components/dashboard/SidebarNav";
import { logSystemAction, swallowError } from "@/lib/logger";
import * as XLSX from 'xlsx';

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
      case 'pof': return 'Financial Tracker';
      case 'visa': return 'Visa Command Center';
      case 'finance': return 'Financial Hub';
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
      <header className="flex items-center justify-between bg-card px-4 md:px-8 py-4 border-b border-border shrink-0 sticky top-0 z-10 shadow-sm">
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
          <h1 className="text-lg md:text-xl font-black tracking-tight text-foreground uppercase truncate">
            {getHeaderTitle()}
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 text-muted-foreground hover:text-primary">
                {theme === 'light' ? <Sun className="w-5 h-5" /> : theme === 'dark' ? <Moon className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-2xl p-2">
              <DropdownMenuItem onClick={() => setTheme('light')} className="rounded-lg py-3"><Sun className="w-4 h-4 mr-3" /> Light Mode</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')} className="rounded-lg py-3"><Moon className="w-4 h-4 mr-3" /> Dark Mode</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('amoled')} className="rounded-lg py-3"><Monitor className="w-4 h-4 mr-3" /> Amoled Mode</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <button className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground relative hover:bg-muted/80 transition-colors">
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background"></span>}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl border-none" align="end">
              <div className="p-4 bg-primary text-primary-foreground font-black text-[10px] uppercase tracking-widest">Transmission Signals</div>
              <div className="max-h-96 overflow-y-auto bg-card">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-[10px] text-muted-foreground font-bold uppercase tracking-widest italic">No active signals.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-4 border-b border-border hover:bg-muted/50 transition-colors">
                      <div className="flex gap-3">
                         <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            {notif.type === 'task_assigned' && <CheckSquare className="w-4 h-4" />}
                            {notif.type === 'document_uploaded' && <Upload className="w-4 h-4" />}
                            {notif.type === 'new_user' && <UserPlus className="w-4 h-4" />}
                            {notif.type === 'system_alert' && <AlertCircle className="w-4 h-4" />}
                         </div>
                         <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase text-foreground leading-tight">{notif.userName}</p>
                            <p className="text-[9px] font-medium text-muted-foreground line-clamp-2">{notif.content}</p>
                            <p className="text-[7px] font-bold text-muted-foreground/50 uppercase">{format(notif.createdAt.toDate(), 'HH:mm | MMM d')}</p>
                            <Button onClick={() => markNotificationRead(notif.id)} size="sm" variant="ghost" className="text-[9px] h-7 mt-2 p-0 hover:bg-transparent uppercase font-black text-primary">Acknowledge</Button>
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
              <button className="flex items-center gap-3 p-1 rounded-full hover:bg-muted transition-colors">
                <div className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-black text-xs shadow-md">
                  {getInitials(profile?.name)}
                </div>
                <div className="hidden lg:block text-left mr-2">
                   <p className="text-[10px] font-black uppercase text-foreground leading-none mb-1">{profile?.name}</p>
                   <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest">{profile?.role}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-xl shadow-2xl p-2">
              <DropdownMenuItem onClick={() => setActiveTab('settings')} className="rounded-lg py-3"><Settings className="w-4 h-4 mr-3" /> Identity Configuration</DropdownMenuItem>
              {isAdmin && <DropdownMenuItem onClick={() => setActiveTab('admin')} className="rounded-lg py-3"><ShieldCheck className="w-4 h-4 mr-3" /> Agency Control</DropdownMenuItem>}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive rounded-lg py-3" onClick={handleLogout}><LogOut className="w-4 h-4 mr-3" /> Terminate Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background">
        <div className="max-w-7xl mx-auto space-y-8">
          {activeTab === "overview" && (isStudent ? <MyHubView /> : <OverviewView />)}
          {activeTab === "students" && (isStudent ? <MyHubView /> : <StudentsHubView />)}
          {activeTab === "tasks" && <TaskCenterView />}
          {activeTab === "pof" && <POFView />}
          {activeTab === "visa" && <VisaHubView />}
          {activeTab === "finance" && <FinanceHubView />}
          {activeTab === "reports" && <ReportsHubView />}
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

  const marketPieData = Object.entries(metrics.dest).map(([name, value]) => ({ name, value })).slice(0, 5);
  const sourceBarData = Object.entries(metrics.source).map(([name, value]) => ({ name, value }));
  const branchBarData = Object.entries(metrics.branch).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="lg:col-span-3 rounded-[2rem] bg-secondary p-8 text-secondary-foreground relative overflow-hidden terminal-glow">
             <div className="absolute right-0 top-0 p-8 opacity-10"><Megaphone className="w-64 h-64" /></div>
             <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-4 text-primary/60">Agency Notice Board</h3>
             <div className="space-y-4 relative z-10">
                {broadcasts.length === 0 ? (
                  <p className="italic text-primary/40">No active transmissions from HQ.</p>
                ) : broadcasts.map(b => (
                  <div key={b.id} className="p-4 bg-primary/10 rounded-2xl border border-primary/20 backdrop-blur-sm">
                     <p className="text-sm font-black uppercase">{b.title}</p>
                     <p className="text-xs text-secondary-foreground/70 line-clamp-1">{b.content}</p>
                     <p className="text-[8px] font-bold mt-2 text-primary/40">SENT BY {b.senderName} | {format(b.createdAt.toDate(), 'MMM d, p')}</p>
                  </div>
                ))}
             </div>
          </Card>
          <InsightCard title="Global Reach" icon={<Globe className="text-primary" />} data={marketPieData.map(d => ({ label: d.name, value: d.value }))} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="rounded-[2rem] p-8 bg-card shadow-xl border-none">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-8">Lead Source ROI</h4>
             <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={sourceBarData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} width={80} />
                      <RechartsTooltip cursor={{fill: 'transparent'}} />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>
          <Card className="rounded-[2rem] p-8 bg-card shadow-xl border-none">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-8">Branch Performance</h4>
             <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={branchBarData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} />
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

function ReportsHubView() {
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    return onSnapshot(collection(db, "students"), (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)));
    }, (e) => swallowError(e, "Reports Hub Stream"));
  }, []);

  const exportCRM = () => {
    const data = students.map(s => ({
      Name: s.name,
      Email: s.email,
      Country: s.country,
      Status: s.status,
      Advisor: s.counselorName,
      Intake: s.startYear,
      University: s.university || 'N/A',
      Source: s.source || 'N/A',
      Branch: s.branch || 'N/A'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.utils.writeFile(wb, "BSIhub_Recruitment_Report.xlsx");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
             <h2 className="text-3xl font-black uppercase">Intelligence Reports</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Authorized Data Extraction Hub</p>
          </div>
          <Button onClick={exportCRM} className="h-12 px-8 rounded-xl bg-primary text-primary-foreground font-black uppercase text-[10px]">
             <FileSpreadsheet className="w-4 h-4 mr-2" /> Export Dossier Matrix
          </Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <ReportCard 
            title="Recruitment Yield" 
            description="Overall conversion rate from initial prospect to converted student." 
            metric={`${Math.round((students.filter(s => s.status === 'Converted').length / (students.length || 1)) * 100)}%`}
            icon={<TrendingUp className="text-emerald-500" />}
          />
          <ReportCard 
            title="Institutional Reach" 
            description="Number of active partner institutions linked in current dossiers." 
            metric={new Set(students.map(s => s.university).filter(Boolean)).size.toString()}
            icon={<Building2 className="text-primary" />}
          />
          <ReportCard 
            title="Pipeline Velocity" 
            description="Leads added in the last 30 calendar days." 
            metric={students.filter(s => {
               const d = s.lastContacted?.toDate() || new Date();
               return d > subDays(new Date(), 30);
            }).length.toString()}
            icon={<BarChart3 className="text-primary" />}
          />
       </div>
    </div>
  );
}

function ReportCard({ title, description, metric, icon }: any) {
  return (
    <Card className="rounded-[2rem] p-8 bg-card border-none shadow-xl hover:-translate-y-1 transition-transform">
       <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-muted rounded-2xl">{icon}</div>
          <h4 className="text-[10px] font-black uppercase tracking-widest">{title}</h4>
       </div>
       <p className="text-4xl font-black mb-4">{metric}</p>
       <p className="text-xs text-muted-foreground italic leading-relaxed">{description}</p>
    </Card>
  );
}

function StudentsHubView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { profile, isAdmin } = useAuth();
  const { toast } = useToast();
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubStudents = onSnapshot(q, (snapshot) => setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]), (e) => swallowError(e, "Student Hub Data Stream"));
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))), (e) => swallowError(e, "User Registry Stream"));
    
    getDoc(doc(db, "config", "meta_config")).then(snap => {
       if (snap.exists()) setConfig(snap.data() as AppConfig);
    });

    return () => { unsubStudents(); unsubUsers(); };
  }, [isAdmin, profile]);

  const filtered = students.filter(s => !s.isArchived && (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase())));

  const [form, setForm] = useState<Partial<Student>>({
    name: "", email: "", status: "Created", country: "", startYear: "2025", documentsStatus: {}, documentUrls: {}, applications: [], gpa: "", lastQualification: "", englishScore: "", budget: 0, counselorId: ""
  });

  const handleSave = async () => {
    if (!form.name || !form.email) return;
    const data = { 
      ...form, 
      lastContacted: Timestamp.now(), 
      isArchived: false,
      counselorId: form.counselorId || profile?.uid || "unassigned",
      counselorName: form.counselorName || profile?.name || "Advisor"
    };
    try {
      if (selectedStudent) {
        await updateDoc(doc(db, "students", selectedStudent.id), data);
        logSystemAction("Student Dossier Modified", `Modified dossier for ${form.name}`, profile?.name || "System");
        toast({ title: "Recruitment Dossier Updated" });
      } else {
        await addDoc(collection(db, "students"), data);
        logSystemAction("New Student Entry", `Created new dossier for ${form.name}`, profile?.name || "System");
        toast({ title: "New Entry Profiled" });
      }
      setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null);
    } catch (e) {
      swallowError(e, "Student Save Protocol");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Input placeholder="Search recruitment directory..." className="h-12 pl-6 rounded-xl border-none bg-card shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <Button onClick={() => { setForm({ name: "", email: "", status: "Created", country: "", startYear: "2025", applications: [], counselorId: profile?.uid || "" }); setIsAddOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-primary-foreground font-black uppercase text-[10px] tracking-widest"><Plus className="w-4 h-4 mr-2" /> New Entry</Button>
      </div>

      <Card className="rounded-[2rem] border-none shadow-xl bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Identity</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Applications</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Source/Branch</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Status</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(s => (
              <TableRow key={s.id} className="hover:bg-muted/50 border-border">
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs">{getInitials(s.name)}</div>
                    <div><p className="text-sm font-black mb-1">{s.name}</p><p className="text-[10px] text-muted-foreground font-bold uppercase">{s.email} | {s.country}</p></div>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                   <div className="flex -space-x-2">
                      {(s.applications || []).map((app, i) => (
                         <div key={i} className="w-8 h-8 rounded-full bg-muted border-2 border-card flex items-center justify-center text-[8px] font-black uppercase" title={app.universityName}>{getInitials(app.universityName)}</div>
                      ))}
                      {(s.applications || []).length === 0 && <span className="text-[10px] text-muted-foreground italic">None</span>}
                   </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                   <div className="flex flex-col gap-1">
                      <Badge variant="ghost" className="w-fit text-[8px] font-black uppercase bg-muted text-muted-foreground">{s.source || 'Direct'}</Badge>
                      <Badge variant="ghost" className="w-fit text-[8px] font-black uppercase bg-primary/5 text-primary">{s.branch || 'Unassigned'}</Badge>
                   </div>
                </TableCell>
                <TableCell className="px-8 py-6"><Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20 text-primary">{s.status}</Badge></TableCell>
                <TableCell className="px-8 py-6 text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setForm(s as any); setIsEditOpen(true); }}><Edit className="w-4 h-4 text-primary" /></Button>
                  <Button variant="ghost" size="icon" onClick={async () => { if(confirm("Archive dossier?")) { try { await updateDoc(doc(db, "students", s.id), { isArchived: true }); logSystemAction("Student Dossier Archived", `Archived dossier for ${s.name}`, profile?.name || "System"); toast({ title: "Entry Archived" }); } catch(e) { swallowError(e, "Student Archive Node"); } } }}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { if(!v) { setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null); } }}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col rounded-[3rem] p-0 border-none shadow-2xl bg-card">
          <DialogHeader className="p-10 bg-muted border-b">
             <div className="flex justify-between items-center">
                <div>
                   <DialogTitle className="text-2xl font-black uppercase">{selectedStudent ? 'Modify Dossier' : 'Initialize Entry'}</DialogTitle>
                   <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Authorized Dossier Node: {form.name || 'UNNAMED'}</DialogDescription>
                </div>
                <div className="flex items-center gap-4">
                   <Badge className="bg-primary text-primary-foreground text-[10px] px-6 py-2 rounded-full uppercase font-black">{form.status}</Badge>
                </div>
             </div>
          </DialogHeader>
          <Tabs defaultValue="identity" className="flex-1 overflow-hidden flex flex-col">
             <TabsList className="bg-muted px-10 h-14 border-b">
                <TabsTrigger value="identity" className="text-[10px] font-black uppercase tracking-widest">Identity</TabsTrigger>
                <TabsTrigger value="academic" className="text-[10px] font-black uppercase tracking-widest">Academic Hub</TabsTrigger>
                <TabsTrigger value="documents" className="text-[10px] font-black uppercase tracking-widest">Vault</TabsTrigger>
                <TabsTrigger value="portal" className="text-[10px] font-black uppercase tracking-widest">Portal Sync</TabsTrigger>
             </TabsList>
             <ScrollArea className="flex-1 p-10">
                <TabsContent value="identity" className="space-y-8 mt-0">
                   <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Legal Name</Label><Input value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} /></div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input value={form.email || ""} onChange={e => setForm({...form, email: e.target.value})} /></div>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Agency Branch</Label>
                               <Select value={form.branch || ""} onValueChange={v => setForm({...form, branch: v})}>
                                  <SelectTrigger><SelectValue placeholder="Select Branch" /></SelectTrigger>
                                  <SelectContent>{config?.branches?.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                               </Select>
                            </div>
                            <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Lead Source</Label>
                               <Select value={form.source || ""} onValueChange={(v: any) => setForm({...form, source: v})}>
                                  <SelectTrigger><SelectValue placeholder="Source" /></SelectTrigger>
                                  <SelectContent>
                                     {['Social Media', 'Referral', 'Walk-in', 'Education Fair', 'Website'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                  </SelectContent>
                               </Select>
                            </div>
                         </div>
                      </div>
                      <div className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Country</Label><Input value={form.country || ""} onChange={e => setForm({...form, country: e.target.value})} /></div>
                            <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Intake Year</Label><Input value={form.startYear || "2025"} onChange={e => setForm({...form, startYear: e.target.value})} /></div>
                         </div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Assigned Advisor</Label>
                            <Select value={form.counselorId || "unassigned"} onValueChange={(v: any) => {
                               const counselor = users.find(u => u.uid === v);
                               setForm({...form, counselorId: v, counselorName: counselor?.name || "Unassigned"});
                            }}>
                               <SelectTrigger><SelectValue /></SelectTrigger>
                               <SelectContent>
                                  <SelectItem value="unassigned">Unassigned</SelectItem>
                                  {users.filter(u => u.role === 'counselor' || u.role === 'admin' || u.role === 'superadmin').map(u => (
                                     <SelectItem key={u.uid} value={u.uid}>{u.name}</SelectItem>
                                  ))}
                               </SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Workflow Status</Label>
                            <Select value={form.status || "Created"} onValueChange={(v: any) => setForm({...form, status: v})}>
                               <SelectTrigger><SelectValue /></SelectTrigger>
                               <SelectContent>{['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                            </Select>
                         </div>
                      </div>
                   </div>
                </TabsContent>
                <TabsContent value="academic" className="space-y-8 mt-0">
                   <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Last Qualification</Label><Input placeholder="e.g. B.Sc Economics" value={form.lastQualification || ""} onChange={e => setForm({...form, lastQualification: e.target.value})} /></div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">GPA / Grade Point</Label><Input placeholder="e.g. 3.5/5.0" value={form.gpa || ""} onChange={e => setForm({...form, gpa: e.target.value})} /></div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Annual Budget (USD)</Label><Input type="number" value={form.budget || 0} onChange={e => setForm({...form, budget: Number(e.target.value)})} /></div>
                      </div>
                      <div className="space-y-4">
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">English Test Type</Label>
                            <Select value={form.englishTestType || "None"} onValueChange={(v: any) => setForm({...form, englishTestType: v})}>
                               <SelectTrigger><SelectValue /></SelectTrigger>
                               <SelectContent>{['None', 'IELTS', 'TOEFL', 'Duolingo', 'PTE'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                            </Select>
                         </div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Test Score</Label><Input placeholder="e.g. 7.5" value={form.englishScore || ""} onChange={e => setForm({...form, englishScore: e.target.value})} /></div>
                      </div>
                   </div>
                </TabsContent>
                <TabsContent value="documents" className="space-y-6 mt-0">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {['Degree Certificate', 'Transcripts', 'CV', 'IELTS/TOEFL', 'Passport', 'References', 'Marriage Cert'].map(docName => (
                        <Card key={docName} className="p-5 rounded-2xl bg-muted border-none flex flex-col gap-4">
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-widest">{docName}</span>
                              <Switch checked={!!form.documentsStatus?.[docName]} onCheckedChange={v => setForm({ ...form, documentsStatus: { ...form.documentsStatus, [docName]: v } })} />
                           </div>
                           {form.documentUrls?.[docName] ? (
                              <div className="flex items-center gap-3 p-3 bg-card rounded-xl">
                                 <FileText className="w-5 h-5 text-primary" />
                                 <div className="flex-1 overflow-hidden">
                                    <p className="text-[9px] font-black uppercase text-muted-foreground">Authorized Asset</p>
                                    <a href={form.documentUrls[docName]} target="_blank" className="text-[10px] font-bold text-primary truncate block">View Documentation</a>
                                 </div>
                              </div>
                           ) : (
                              <div className="p-3 bg-muted/50 rounded-xl border border-dashed text-center">
                                 <p className="text-[9px] font-bold text-muted-foreground uppercase">Awaiting Student Submission</p>
                              </div>
                           )}
                        </Card>
                      ))}
                   </div>
                </TabsContent>
                <TabsContent value="portal" className="space-y-4 mt-0">
                   <div className="p-8 bg-secondary text-secondary-foreground rounded-[2rem] space-y-4 terminal-glow">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-primary/60">Identity Synchronization</h4>
                      <p className="text-xs italic text-secondary-foreground/60 leading-relaxed">Linking this dossier to a student user account enables them to track their progress via the BSIhub Portal.</p>
                      <div className="space-y-1">
                         <Label className="text-[10px] font-black uppercase text-primary/60">Select Registered User</Label>
                         <Select value={form.linkedUserId || "none"} onValueChange={v => setForm({...form, linkedUserId: v === 'none' ? '' : v})}>
                            <SelectTrigger className="bg-background/10 border-background/10 h-12 rounded-xl text-secondary-foreground"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="none">Unlinked</SelectItem>{users.filter(u => u.role === 'student').map(u => <SelectItem key={u.id} value={u.uid}>{u.name} ({u.username})</SelectItem>)}</SelectContent>
                         </Select>
                      </div>
                   </div>
                </TabsContent>
             </ScrollArea>
          </Tabs>
          <div className="p-10 border-t bg-card">
             <Button onClick={handleSave} className="w-full h-14 bg-primary text-primary-foreground rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 transition-all hover:-translate-y-1 hover:shadow-2xl">Synchronize Command Node</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SettingsView({ handleLogout }: any) {
  const { profile, theme, setTheme } = useAuth();
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
       <Card className="rounded-[3rem] p-12 bg-card shadow-2xl border-none flex flex-col items-center gap-8 text-center terminal-glow">
          <div className="w-40 h-40 rounded-[2.5rem] bg-primary text-primary-foreground flex items-center justify-center text-5xl font-black shadow-2xl">{getInitials(profile?.name)}</div>
          <div>
             <h2 className="text-4xl font-black uppercase tracking-tight text-foreground">{profile?.name}</h2>
             <Badge className="bg-primary/10 text-primary border-none text-[11px] font-black px-8 py-2.5 mt-3 uppercase tracking-widest">{profile?.role}</Badge>
          </div>
          
          <div className="w-full space-y-8 pt-8 border-t text-left">
             <div className="grid md:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-muted flex items-center gap-4">
                   <div className="w-12 h-12 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><AtSign className="w-5 h-5" /></div>
                   <div><p className="text-[10px] font-black uppercase text-muted-foreground">Terminal Username</p><p className="text-sm font-black">{profile?.username}</p></div>
                </div>
                <div className="p-6 rounded-3xl bg-muted flex items-center gap-4">
                   <div className="w-12 h-12 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><Mail className="w-5 h-5" /></div>
                   <div><p className="text-[10px] font-black uppercase text-muted-foreground">Registered Email</p><p className="text-sm font-black">{profile?.email}</p></div>
                </div>
                <div className="p-6 rounded-3xl bg-muted flex items-center gap-4">
                   <div className="w-12 h-12 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><Key className="w-5 h-5" /></div>
                   <div><p className="text-[10px] font-black uppercase text-muted-foreground">Terminal Password</p><p className="text-sm font-black">{profile?.password || '••••••••'}</p></div>
                </div>
                <div className="p-6 rounded-3xl bg-muted flex items-center gap-4">
                   <div className="w-12 h-12 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><Phone className="w-5 h-5" /></div>
                   <div><p className="text-[10px] font-black uppercase text-muted-foreground">Security Mobile</p><p className="text-sm font-black">{profile?.phoneNumber || 'Not Linked'}</p></div>
                </div>
             </div>

             <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Theme Command Node</h4>
                <div className="flex gap-4">
                   <Button onClick={() => setTheme('light')} variant={theme === 'light' ? 'default' : 'outline'} className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px]">Light Mode</Button>
                   <Button onClick={() => setTheme('dark')} variant={theme === 'dark' ? 'default' : 'outline'} className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px]">Dark Mode</Button>
                   <Button onClick={() => setTheme('amoled')} variant={theme === 'amoled' ? 'default' : 'outline'} className="flex-1 h-14 rounded-2xl font-black uppercase text-[10px]">Amoled Mode</Button>
                </div>
             </div>
          </div>

          <Button variant="ghost" onClick={handleLogout} className="h-14 px-12 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground font-black uppercase text-[10px] tracking-[0.2em] transition-all">Terminate Current Session</Button>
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
          <div>
             <h2 className="text-3xl font-black uppercase">Operational Tasks</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Authorized Agency Transmission Queue</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-12 px-8 rounded-xl bg-primary text-primary-foreground font-black uppercase text-[10px] shadow-lg shadow-primary/20">
             <Plus className="w-4 h-4 mr-2" /> Initialize Task Node
          </Button>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map(t => (
            <Card key={t.id} className={cn("rounded-[2rem] p-8 border-none shadow-xl bg-card", t.status === 'completed' && "opacity-60")}>
               <div className="flex justify-between items-start mb-6">
                  <Badge className={cn("text-[8px] font-black uppercase", t.priority === 'high' ? 'bg-destructive' : 'bg-primary')}>{t.priority?.toUpperCase()}</Badge>
                  {t.status === 'pending' && <Button onClick={() => updateDoc(doc(db, "tasks", t.id), { status: 'completed' })} variant="ghost" size="icon"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></Button>}
               </div>
               <h4 className="text-lg font-black uppercase mb-2">{t.title}</h4>
               <p className="text-xs text-muted-foreground mb-6">{t.description}</p>
            </Card>
          ))}
       </div>

       <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="rounded-[2.5rem] p-10 max-w-xl shadow-2xl border-none bg-card">
             <DialogHeader><DialogTitle className="text-xl font-black uppercase">Initialize Operational Task</DialogTitle></DialogHeader>
             <div className="space-y-6 py-6 border-y my-6">
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Task Objective</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} /></div>
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Technical Description</Label><textarea className="w-full h-24 rounded-xl border border-input bg-muted p-4 text-sm font-medium" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} /></div>
                <div className="space-y-1">
                   <Label className="text-[10px] font-black uppercase">Assigned Personnel</Label>
                   <Select value={taskForm.assignedTo} onValueChange={v => setTaskForm({...taskForm, assignedTo: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                         {users.filter(u => u.role !== 'student').map(u => <SelectItem key={u.uid} value={u.uid}>{u.name}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>
             <DialogFooter><Button onClick={handleSaveTask} className="w-full h-14 bg-primary text-primary-foreground rounded-2xl font-black uppercase text-[10px] shadow-xl">Deploy Task Node</Button></DialogFooter>
          </DialogContent>
       </Dialog>
    </div>
  );
}

function InsightCard({ title, icon, data }: any) {
  return (
    <Card className="rounded-[2rem] border-none shadow-md bg-card p-6">
       <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="p-2 bg-muted rounded-lg">{icon}</div>
          <h3 className="text-[10px] font-black uppercase tracking-widest">{title}</h3>
       </div>
       <div className="grid grid-cols-1 gap-2">
          {data.map((item: any, i: number) => (
            <div key={i} className="flex justify-between items-center text-[10px] font-bold uppercase">
               <span className="text-muted-foreground truncate">{item.label}</span>
               <span className="text-foreground">{item.value}</span>
            </div>
          ))}
       </div>
    </Card>
  );
}

function MyHubView() {
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (!profile?.uid) return;
    const q = query(collection(db, "students"), where("linkedUserId", "==", profile.uid), limit(1));
    return onSnapshot(q, (snap) => {
      if (!snap.empty) setStudent({ id: snap.docs[0].id, ...snap.docs[0].data() } as Student);
    }, (e) => swallowError(e, "Student Portal Dossier Stream"));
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

  if (!student) return <div className="h-96 flex flex-col items-center justify-center italic text-muted-foreground"><Activity className="w-12 h-12 opacity-20" /><p>Authorized Identity Nodes Synchronizing...</p></div>;

  return (
    <div className="grid lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-700">
       <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
             <div className="p-10 bg-primary text-primary-foreground relative terminal-glow">
                <h2 className="text-4xl font-black uppercase leading-none mb-4">Dossier Command</h2>
                <div className="flex flex-wrap gap-4 mt-8">
                   <div className="px-6 py-4 bg-background/10 rounded-2xl backdrop-blur-sm border border-background/10">
                      <p className="text-[8px] font-black uppercase text-primary-foreground/60 mb-1">Status Index</p>
                      <p className="text-sm font-black uppercase">{student.status}</p>
                   </div>
                </div>
             </div>
             <div className="p-10 space-y-12">
                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Institutional Application Roadmap</h4>
                   <div className="space-y-4">
                      {(student.applications || []).map((app, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-muted border-none flex items-center justify-between">
                           <div><p className="text-sm font-black uppercase leading-none mb-1 text-foreground">{app.universityName}</p><p className="text-[10px] text-muted-foreground font-bold uppercase">{app.programmeName}</p></div>
                           <Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20 text-primary">{app.status}</Badge>
                        </div>
                      ))}
                   </div>
                </section>
             </div>
          </Card>
       </div>

       <div className="space-y-8 flex flex-col h-[calc(100vh-140px)]">
          <Card className="rounded-[2.5rem] p-8 bg-card shadow-2xl flex-1 flex flex-col overflow-hidden border-none">
             <div className="pb-6 border-b flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Transmission Node</h4>
             </div>
             <ScrollArea className="flex-1 py-6 pr-4">
                <div className="space-y-4">
                   {messages.map((m, i) => (
                     <div key={i} className={cn("max-w-[85%] px-4 py-3 rounded-2xl text-[11px] font-bold", m.senderId === profile?.uid ? "ml-auto bg-primary text-primary-foreground" : "mr-auto bg-muted")}>{m.text}</div>
                   ))}
                </div>
             </ScrollArea>
             <div className="pt-6 border-t flex gap-2">
                <Input value={input} onChange={e => setInput(e.target.value)} placeholder="Send transmission..." className="h-12 bg-muted border-none rounded-xl" />
                <Button onClick={sendMessage} size="icon" className="h-12 w-12 bg-primary text-primary-foreground rounded-xl shadow-xl"><Send className="w-4 h-4" /></Button>
             </div>
          </Card>
       </div>
    </div>
  );
}

// ... other components (POFView, VisaHubView, FinanceHubView, AdminCenterView, CounselorsHubView) should follow similar patterns
// updating colors to use theme variables and terminal-glow class where appropriate.

function POFView() {
  const [pofRecords, setPofRecords] = useState<POFRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { isAdmin, isFinance, profile } = useAuth();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<POFRecord | null>(null);

  const [newPOF, setNewPOF] = useState({
    studentId: "",
    tuitionFees: 0,
    livingExpenses: 0,
    currency: 'GBP' as POFRecord['currency'],
    currentBalance: 0,
    maturityDate: ""
  });

  useEffect(() => {
    const studentsQ = isAdmin || isFinance
      ? collection(db, "students")
      : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));

    onSnapshot(studentsQ, (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Student[]));
    onSnapshot(query(collection(db, "pof_records"), orderBy("updatedAt", "desc")), (snap) => setPofRecords(snap.docs.map(d => ({ id: d.id, ...d.data() })) as POFRecord[]));
  }, [isAdmin, isFinance, profile]);

  const handleAddPOF = async () => {
    if (!newPOF.studentId || (newPOF.tuitionFees + newPOF.livingExpenses) <= 0) return;
    const student = students.find(s => s.id === newPOF.studentId);
    await addDoc(collection(db, "pof_records"), {
      studentId: newPOF.studentId,
      studentName: student?.name || "Unknown",
      tuitionFees: newPOF.tuitionFees,
      livingExpenses: newPOF.livingExpenses,
      requiredAmount: newPOF.tuitionFees + newPOF.livingExpenses,
      currentBalance: newPOF.currentBalance,
      currency: newPOF.currency,
      status: "Pending",
      updatedAt: Timestamp.now(),
      maturityDate: newPOF.maturityDate ? Timestamp.fromDate(new Date(newPOF.maturityDate)) : null
    });
    setIsDialogOpen(false);
    resetForm();
    toast({ title: "Financial Tracker Initialized" });
  };

  const handleEditPOF = (record: POFRecord) => {
    setSelectedRecord(record);
    setNewPOF({
      studentId: record.studentId,
      tuitionFees: record.tuitionFees,
      livingExpenses: record.livingExpenses,
      currency: record.currency,
      currentBalance: record.currentBalance,
      maturityDate: record.maturityDate ? format(record.maturityDate.toDate(), 'yyyy-MM-dd') : ""
    });
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setNewPOF({ studentId: "", tuitionFees: 0, livingExpenses: 0, currency: 'GBP', currentBalance: 0, maturityDate: "" });
    setSelectedRecord(null);
    setIsEditMode(false);
  };

  const filteredRecords = useMemo(() => {
    return pofRecords.filter(record => {
      const student = students.find(s => s.id === record.studentId);
      if (!student) return false;
      return student.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [pofRecords, students, searchTerm]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-foreground uppercase">Financial Hub</h2>
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-[10px] mt-1">Monitoring Proof of Funds for {filteredRecords.length} records</p>
        </div>
        <div className="flex items-center gap-4">
          <Input 
            placeholder="Filter by student..." 
            className="w-64 h-11 rounded-xl bg-card border-none shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button onClick={() => { resetForm(); setIsDialogOpen(true); }} className="gap-2 bg-primary text-primary-foreground rounded-xl px-8 font-black uppercase text-[10px] shadow-lg shadow-primary/20">
            <Plus className="w-5 h-5" /> New Tracker
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRecords.map((record) => {
          const student = students.find(s => s.id === record.studentId);
          const percent = Math.min(Math.round((record.currentBalance / record.requiredAmount) * 100), 100);
          
          return (
            <Card key={record.id} className="bg-card rounded-[2rem] shadow-sm border-none overflow-hidden transition-all hover:shadow-2xl terminal-glow">
              <div className="p-8 border-b border-border flex justify-between items-start">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">{getInitials(student?.name || 'S')}</div>
                  <div>
                    <h3 className="font-black text-foreground leading-none mb-2">{student?.name || "Processing..."}</h3>
                    <div className="flex items-center gap-1.5 text-muted-foreground text-[9px] font-black uppercase"><MapPin className="w-3.5 h-3.5" /><span>{student?.country || "DESTINATION TBD"}</span></div>
                  </div>
                </div>
                <Badge className={cn("text-[8px] font-black uppercase", record.status === 'Verified' ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700")}>{record.status}</Badge>
              </div>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[10px] font-black uppercase text-muted-foreground">Progress</p>
                    <p className="text-2xl font-black text-primary">{percent}%</p>
                  </div>
                  <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${percent}%` }}></div>
                  </div>
                </div>
                <div className="flex gap-2">
                   <Button variant="ghost" size="sm" onClick={() => handleEditPOF(record)} className="text-[9px] font-black uppercase"><Edit className="w-4 h-4 mr-1" /> Edit</Button>
                   <Button variant="ghost" size="sm" onClick={() => { if(confirm("Purge record?")) deleteDoc(doc(db, "pof_records", record.id)) }} className="text-destructive text-[9px] font-black uppercase"><Trash2 className="w-4 h-4 mr-1" /> Delete</Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(v) => { if(!v) resetForm(); setIsDialogOpen(v); }}>
        <DialogContent className="sm:max-w-[550px] rounded-[2.5rem] p-10 bg-card border-none">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase text-foreground">{isEditMode ? 'Adjust Financial Record' : 'Financial Tracker'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6">
            <div className="grid gap-2">
              <Label className="text-[10px] font-black uppercase">Target Student Profile</Label>
              <Select disabled={isEditMode} value={newPOF.studentId} onValueChange={(v) => setNewPOF({...newPOF, studentId: v})}>
                <SelectTrigger className="h-14 rounded-2xl"><SelectValue placeholder="Identify student profile..." /></SelectTrigger>
                <SelectContent>{students.map(s => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">Tuition</Label><Input type="number" value={newPOF.tuitionFees} onChange={e => setNewPOF({...newPOF, tuitionFees: Number(e.target.value)})} /></div>
              <div className="grid gap-2"><Label className="text-[10px] font-black uppercase">Balance</Label><Input type="number" value={newPOF.currentBalance} onChange={e => setNewPOF({...newPOF, currentBalance: Number(e.target.value)})} /></div>
            </div>
          </div>
          <DialogFooter className="mt-8">
            <Button onClick={isEditMode ? () => {} : handleAddPOF} className="w-full h-14 text-[10px] font-black uppercase bg-primary text-primary-foreground rounded-2xl shadow-xl shadow-primary/20">
                {isEditMode ? 'Apply Adjustments' : 'Deploy Financial Tracker'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VisaHubView() {
  const [visas, setVisas] = useState<VisaApplication[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    onSnapshot(collection(db, "visa_applications"), (snap) => setVisas(snap.docs.map(d => ({ id: d.id, ...d.data() } as VisaApplication))));
    onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
             <h2 className="text-3xl font-black uppercase text-foreground">Visa Command Center</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Milestone Tracking for CAS & Biometrics</p>
          </div>
       </div>

       <Card className="rounded-[2rem] border-none shadow-xl bg-card overflow-hidden">
          <Table>
             <TableHeader className="bg-muted">
                <TableRow>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Dossier</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">CAS Status</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">IHS Status</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Visa Decision</TableHead>
                </TableRow>
             </TableHeader>
             <TableBody>
                {visas.map(v => {
                   const s = students.find(x => x.id === v.studentId);
                   return (
                      <TableRow key={v.id} className="hover:bg-muted/50 border-border">
                         <TableCell className="px-8 py-4 text-xs font-black">{s?.name || 'Processing'}</TableCell>
                         <TableCell className="px-8 py-4"><Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{v.casStatus}</Badge></TableCell>
                         <TableCell className="px-8 py-4"><Badge variant="outline" className="text-[8px] font-black uppercase border-primary/20 text-primary">{v.ihsStatus}</Badge></TableCell>
                         <TableCell className="px-8 py-4"><Badge className={cn("text-[8px] font-black uppercase", v.visaStatus === 'Decision Received' ? 'bg-emerald-500 text-white' : 'bg-primary text-primary-foreground')}>{v.visaStatus}</Badge></TableCell>
                      </TableRow>
                   );
                })}
             </TableBody>
          </Table>
       </Card>
    </div>
  );
}

function FinanceHubView() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const { isAdmin, isFinance } = useAuth();

  useEffect(() => {
    onSnapshot(collection(db, "invoices"), (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice))));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
             <h2 className="text-3xl font-black uppercase text-foreground">Financial Hub</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Agency Revenue & Transaction Command</p>
          </div>
          <Button className="h-12 px-8 rounded-xl bg-primary text-primary-foreground font-black uppercase text-[10px] shadow-lg shadow-primary/20">
             <Receipt className="w-4 h-4 mr-2" /> New Voucher
          </Button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 rounded-[2rem] bg-card border-none shadow-xl">
             <p className="text-[10px] font-black uppercase text-muted-foreground mb-2">Collected Fees</p>
             <p className="text-2xl font-black text-foreground">₦{invoices.filter(i => i.status === 'Paid').reduce((acc, curr) => acc + curr.total, 0).toLocaleString()}</p>
          </Card>
          <Card className="p-6 rounded-[2rem] bg-card border-none shadow-xl">
             <p className="text-[10px] font-black uppercase text-muted-foreground mb-2">Outstanding</p>
             <p className="text-2xl font-black text-destructive">₦{invoices.filter(i => i.status === 'Sent').reduce((acc, curr) => acc + curr.total, 0).toLocaleString()}</p>
          </Card>
       </div>

       <Card className="rounded-[2rem] border-none shadow-xl bg-card overflow-hidden">
          <Table>
             <TableHeader className="bg-muted">
                <TableRow>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Reference</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Dossier</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Total</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Status</TableHead>
                </TableRow>
             </TableHeader>
             <TableBody>
                {invoices.map(inv => (
                  <TableRow key={inv.id} className="hover:bg-muted/50 border-border">
                     <TableCell className="px-8 py-4 font-mono text-xs text-foreground">{inv.reference}</TableCell>
                     <TableCell className="px-8 py-4 text-xs font-black text-foreground">{inv.studentName}</TableCell>
                     <TableCell className="px-8 py-4 text-xs font-black text-foreground">₦{inv.total.toLocaleString()}</TableCell>
                     <TableCell className="px-8 py-4"><Badge className={cn("text-[8px] font-black uppercase", inv.status === 'Paid' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white')}>{inv.status}</Badge></TableCell>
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
    
    getDoc(doc(db, "config", "meta_config")).then(snap => {
       if (snap.exists()) setConfig(snap.data() as AppConfig);
    });

    return () => { unsubUsers(); unsubLogs(); };
  }, []);

  const handleSaveUser = async () => {
    if (!userForm.username || !userForm.password) return;
    try {
      if (selectedUser) {
        await updateDoc(doc(db, "users", selectedUser.id), userForm);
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
    } catch (e) {
      swallowError(e, "Personnel Deactivation Command");
    }
  };

  const updateGlobalConfig = async (key: keyof AppConfig, value: any) => {
    try {
      await updateDoc(doc(db, "config", "meta_config"), { [key]: value });
      setConfig(prev => prev ? { ...prev, [key]: value } : null);
      toast({ title: "System Parameters Updated" });
    } catch (e) {
      swallowError(e, "Global Config Update");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Tabs defaultValue="personnel">
        <TabsList className="bg-card h-14 rounded-2xl p-1 mb-8 shadow-sm">
           <TabsTrigger value="personnel" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Personnel Command</TabsTrigger>
           <TabsTrigger value="config" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">System Config</TabsTrigger>
           <TabsTrigger value="faults" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="space-y-6">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase text-foreground">Security Clearance Hub</h3>
              <Button onClick={() => { setSelectedUser(null); setUserForm({ role: 'counselor' }); setIsUserDialogOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-primary-foreground font-black uppercase text-[10px] shadow-lg shadow-primary/20"><UserPlus className="w-4 h-4 mr-2" /> Create Personnel</Button>
           </div>
           <Card className="rounded-[2rem] border-none shadow-xl bg-card overflow-hidden">
              <Table>
                 <TableHeader className="bg-muted">
                    <TableRow>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Identity</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Role/Branch</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Username</TableHead>
                       <TableHead className="px-8 text-right"></TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {users.map(u => (
                      <TableRow key={u.id} className="hover:bg-muted/50 border-border">
                         <TableCell className="px-8 py-4">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-[10px]">{getInitials(u.name)}</div>
                               <div><p className="text-xs font-black text-foreground">{u.name}</p><p className="text-[9px] text-muted-foreground font-bold uppercase">{u.email}</p></div>
                            </div>
                         </TableCell>
                         <TableCell className="px-8 py-4">
                            <div className="flex flex-col gap-1">
                               <Badge className="w-fit text-[8px] font-black uppercase bg-primary text-primary-foreground">{u.role}</Badge>
                               <span className="text-[9px] font-bold text-muted-foreground uppercase">{u.branch || 'Global'}</span>
                            </div>
                         </TableCell>
                         <TableCell className="px-8 py-4 text-xs font-mono text-foreground">{u.username}</TableCell>
                         <TableCell className="px-8 py-4 text-right space-x-2">
                            <Button variant="ghost" size="icon" onClick={() => { setSelectedUser(u); setUserForm(u); setIsUserDialogOpen(true); }}><Edit className="w-4 h-4 text-primary" /></Button>
                            <Button variant="ghost" size="icon" disabled={u.uid === profile?.uid} onClick={() => { setSelectedUser(u); setIsDeleteConfirmOpen(true); }}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
           <Card className="rounded-[2rem] p-8 border-none shadow-xl bg-card terminal-glow">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-8 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Service Access Control</h4>
              <div className="space-y-6">
                 <div className="flex items-center justify-between p-5 bg-muted rounded-2xl">
                    <div><p className="text-xs font-black uppercase text-foreground">Enforce 2FA Protocol</p><p className="text-[9px] text-muted-foreground font-bold">Multi-factor identity challenge</p></div>
                    <Switch checked={config?.enforce2FA || false} onCheckedChange={(v) => updateGlobalConfig('enforce2FA', v)} />
                 </div>
                 <div className="flex items-center justify-between p-5 bg-muted rounded-2xl">
                    <div><p className="text-xs font-black uppercase text-foreground">Operational Logging</p><p className="text-[9px] text-muted-foreground font-bold">Deep terminal audit telemetry</p></div>
                    <Switch checked={config?.operationalLogging || false} onCheckedChange={(v) => updateGlobalConfig('operationalLogging', v)} />
                 </div>
              </div>
           </Card>
        </TabsContent>

        <TabsContent value="faults" className="space-y-6">
           <Card className="rounded-[2rem] border-none shadow-xl bg-card overflow-hidden">
              <Table>
                 <TableHeader className="bg-muted">
                    <TableRow>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Severity</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Action Node</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Authorized By</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Timestamp</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {logs.map(log => (
                      <TableRow key={log.id} className="hover:bg-muted/50 border-border">
                         <TableCell className="px-8 py-4">
                            <Badge className={cn("text-[8px] font-black uppercase", log.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground')}>{log.type}</Badge>
                         </TableCell>
                         <TableCell className="px-8 py-4">
                            <div><p className="text-xs font-black text-foreground">{log.action}</p><p className="text-[9px] text-muted-foreground line-clamp-1">{log.details}</p></div>
                         </TableCell>
                         <TableCell className="px-8 py-4 text-xs font-bold uppercase text-foreground">{log.performedByName}</TableCell>
                         <TableCell className="px-8 py-4 text-[10px] text-muted-foreground">{format(log.createdAt.toDate(), 'MMM d, p')}</TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
         <DialogContent className="rounded-[2.5rem] p-10 max-w-2xl shadow-2xl bg-card border-none">
            <DialogHeader>
               <DialogTitle className="text-xl font-black uppercase text-foreground">{selectedUser ? 'Modify Personnel' : 'Initialize Personnel Node'}</DialogTitle>
            </DialogHeader>
            <div className="grid md:grid-cols-2 gap-6 py-6 border-y border-border my-6">
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Full Name</Label><Input value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Role Assignment</Label>
                  <Select value={userForm.role} onValueChange={(v: any) => setUserForm({...userForm, role: v})}>
                     <SelectTrigger><SelectValue /></SelectTrigger>
                     <SelectContent>{['counselor', 'admin', 'finance', 'student', 'superadmin'].map(r => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
               </div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Username</Label><Input value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Password</Label><Input value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleSaveUser} className="w-full h-14 bg-primary text-primary-foreground rounded-2xl font-black uppercase text-[10px] shadow-xl shadow-primary/20">Synchronize Personnel Registry</Button></DialogFooter>
         </DialogContent>
      </Dialog>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
         <DialogContent className="rounded-[2rem] p-10 max-w-md text-center bg-card border-none">
            <div className="mx-auto w-16 h-16 bg-destructive/10 text-destructive rounded-2xl flex items-center justify-center mb-6"><ShieldX className="w-8 h-8" /></div>
            <h3 className="text-xl font-black uppercase mb-2 text-foreground">Terminal Termination</h3>
            <p className="text-xs text-muted-foreground font-bold leading-relaxed mb-8">Are you certain you wish to purge the identity node for <span className="text-destructive">{selectedUser?.name}</span>? This action is irreversible.</p>
            <div className="flex gap-4">
               <Button variant="ghost" className="flex-1 h-12 rounded-xl font-black uppercase text-[10px]" onClick={() => setIsDeleteConfirmOpen(false)}>Cancel</Button>
               <Button className="flex-1 h-12 rounded-xl bg-destructive text-destructive-foreground font-black uppercase text-[10px]" onClick={executeDeleteUser}>Confirm Purge</Button>
            </div>
         </DialogContent>
      </Dialog>
    </div>
  );
}

function CounselorsHubView() {
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    const unsubCounselors = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    const unsubStudents = onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived)));
    return () => { unsubCounselors(); unsubStudents(); };
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
      {counselors.map(c => {
        const assigned = students.filter(s => s.counselorId === c.uid);
        return (
          <Card key={c.id} className="rounded-[2.5rem] p-8 space-y-6 shadow-xl bg-card border-none transition-transform hover:-translate-y-1 terminal-glow">
             <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-black text-xl shadow-lg">{getInitials(c.name)}</div>
                <div className="flex-1 overflow-hidden">
                   <h4 className="text-lg font-black uppercase leading-none mb-1 truncate text-foreground">{c.name}</h4>
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{c.branch || 'Global'} Advisor</p>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-2xl">
                   <p className="text-[9px] font-black text-muted-foreground uppercase mb-1">Portfolio</p>
                   <span className="text-xl font-black text-foreground">{assigned.length}</span>
                </div>
                <div className="p-4 bg-primary/10 rounded-2xl">
                   <p className="text-[9px] font-black text-primary/40 uppercase mb-1">Converted</p>
                   <span className="text-xl font-black text-primary">{assigned.filter(s => s.status === 'Converted').length}</span>
                </div>
             </div>
             <div className="pt-4 border-t border-border flex justify-between items-center">
                <p className="text-[9px] font-black uppercase text-muted-foreground">Yield Velocity</p>
                <div className="flex items-center gap-1 text-emerald-500 font-black text-[10px]">
                   <TrendingUp className="w-3 h-3" />
                   {Math.round((assigned.filter(s => s.status === 'Converted').length / (assigned.length || 1)) * 100)}%
                </div>
             </div>
          </Card>
        );
      })}
    </div>
  );
}