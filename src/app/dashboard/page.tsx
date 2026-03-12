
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
  arrayUnion,
  getDocs,
  getDoc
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
  UniversityApplication,
  UserRole,
  AppConfig,
  VisaApplication,
  Invoice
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
  Loader2,
  Menu,
  ShieldCheck,
  BarChart3,
  SearchCheck,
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
  Save,
  UserCheck,
  Mail,
  Phone,
  Key,
  AtSign,
  Plane,
  Receipt,
  Search,
  Zap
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
  DialogDescription,
  DialogTrigger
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
  SheetTitle
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn, getInitials } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, subDays } from "date-fns";
import POFPage from "./pof/page";
import { NavContent } from "@/components/dashboard/SidebarNav";
import { analyzeBankStatement } from "@/ai/flows/analyze-bank-statement";
import { matchStudent } from "@/ai/flows/match-student";
import { logSystemAction, swallowError } from "@/lib/logger";
import * as XLSX from 'xlsx';

const CHART_COLORS = ['#4D38BF', '#5C87EB', '#84CC16', '#F97316', '#EC4899', '#06B6D4'];

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin, isStudent } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!isAdmin) return;
    try {
      const q = query(collection(db, "notifications"), where("status", "==", "unread"), limit(20));
      return onSnapshot(q, (snap) => {
        setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, (e) => swallowError(e, "Notification Stream"));
    } catch (e) {
      swallowError(e, "Notification Initialization");
    }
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
      case 'visa': return 'Visa Command Center';
      case 'finance': return 'Financial Hub';
      case 'reports': return 'Intelligence Reports';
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
      intake: {} as Record<string, number>
    };
    students.forEach(s => {
      if (s.country) counts.dest[s.country] = (counts.dest[s.country] || 0) + 1;
      if (s.status in counts.status) counts.status[s.status as keyof typeof counts.status]++;
      if (s.startYear) counts.intake[s.startYear] = (counts.intake[s.startYear] || 0) + 1;
    });
    return counts;
  }, [students]);

  const marketPieData = Object.entries(metrics.dest).map(([name, value]) => ({ name, value })).slice(0, 5);
  const intakeBarData = Object.entries(metrics.intake).map(([name, value]) => ({ name, value })).sort((a,b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="lg:col-span-3 rounded-[2rem] bg-primary p-8 text-white relative overflow-hidden">
             <div className="absolute right-0 top-0 p-8 opacity-10"><Megaphone className="w-64 h-64" /></div>
             <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-4 text-white/60">Agency Notice Board</h3>
             <div className="space-y-4 relative z-10">
                {broadcasts.length === 0 ? (
                  <p className="italic text-white/40">No active transmissions from HQ.</p>
                ) : broadcasts.map(b => (
                  <div key={b.id} className="p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm">
                     <p className="text-sm font-black uppercase">{b.title}</p>
                     <p className="text-xs text-white/70 line-clamp-1">{b.content}</p>
                     <p className="text-[8px] font-bold mt-2 text-white/40">SENT BY {b.senderName} | {format(b.createdAt.toDate(), 'MMM d, p')}</p>
                  </div>
                ))}
             </div>
          </Card>
          <InsightCard title="Global Reach" icon={<Globe className="text-primary" />} data={marketPieData.map(d => ({ label: d.name, value: d.value }))} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 rounded-[2rem] p-8 bg-white dark:bg-slate-900 shadow-xl border-none">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8">Intake Roadmap</h4>
             <div className="h-[300px]">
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
          <Card className="rounded-[2rem] p-8 bg-white dark:bg-slate-900 shadow-xl border-none">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8">Conversion Funnel</h4>
             <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                      <Pie data={Object.entries(metrics.status).map(([n,v])=>({name:n,value:v}))} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                         {Object.entries(metrics.status).map((_, i) => <Cell key={`cell-${i}`} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                      </Pie>
                      <RechartsTooltip />
                   </PieChart>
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
      University: s.university || 'N/A'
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
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Authorized Data Extraction Hub</p>
          </div>
          <Button onClick={exportCRM} className="h-12 px-8 rounded-xl bg-primary font-black uppercase text-[10px]">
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
            icon={<BarChart3 className="text-secondary" />}
          />
       </div>
    </div>
  );
}

function ReportCard({ title, description, metric, icon }: any) {
  return (
    <Card className="rounded-[2rem] p-8 bg-white dark:bg-slate-900 border-none shadow-xl hover:-translate-y-1 transition-transform">
       <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">{icon}</div>
          <h4 className="text-[10px] font-black uppercase tracking-widest">{title}</h4>
       </div>
       <p className="text-4xl font-black mb-4">{metric}</p>
       <p className="text-xs text-slate-500 italic leading-relaxed">{description}</p>
    </Card>
  );
}

function StudentsHubView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { profile, isAdmin } = useAuth();
  const { toast } = useToast();
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [matchingAI, setMatchingAI] = useState(false);

  useEffect(() => {
    const q = isAdmin ? collection(db, "students") : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubStudents = onSnapshot(q, (snapshot) => setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]), (e) => swallowError(e, "Student Hub Data Stream"));
    const unsubSchools = onSnapshot(collection(db, "schools"), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))), (e) => swallowError(e, "Schools Registry Stream"));
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))), (e) => swallowError(e, "User Registry Stream"));
    return () => { unsubStudents(); unsubSchools(); unsubUsers(); };
  }, [isAdmin, profile]);

  const filtered = students.filter(s => !s.isArchived && (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase())));

  const [form, setForm] = useState<Partial<Student>>({
    name: "", email: "", status: "Created", country: "", startYear: "2025", documentsStatus: {}, applications: [], gpa: "", lastQualification: "", englishScore: "", budget: 0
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

  const handleAIMatch = async () => {
     if (!form.name) return;
     setMatchingAI(true);
     try {
        const input = {
           studentProfile: {
              name: form.name,
              lastQualification: form.lastQualification,
              gpa: form.gpa,
              englishScore: form.englishScore,
              preferredCountry: form.country,
              budget: form.budget
           },
           availableSchools: schools.map(s => ({ name: s.name, country: s.country, intakeStatus: s.intakeStatus }))
        };
        const result = await matchStudent(input);
        const advice = `AI RECOMMENDED: ${result.topMatches.map(m => `${m.schoolName} (${m.compatibilityScore}%)`).join(', ')}\n\nADVICE: ${result.strategicAdvice}`;
        setForm({...form, aiRecommendations: advice});
        toast({ title: "AI Consultant Analysis Complete" });
     } catch (e) {
        swallowError(e, "AI Matcher Node");
     } finally {
        setMatchingAI(false);
     }
  };

  const addApplication = () => {
    const app: UniversityApplication = {
      id: Math.random().toString(36).substr(2, 9),
      universityId: '',
      universityName: '',
      programmeName: '',
      status: 'Draft',
      updatedAt: Timestamp.now()
    };
    setForm(prev => ({ ...prev, applications: [...(prev.applications || []), app] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Input placeholder="Search recruitment directory..." className="h-12 pl-6 rounded-xl border-none bg-white shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <Button onClick={() => { setForm({ name: "", email: "", status: "Created", country: "", startYear: "2025", applications: [] }); setIsAddOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest"><Plus className="w-4 h-4 mr-2" /> New Entry</Button>
      </div>

      <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800">
            <TableRow>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Identity</TableHead>
              <TableHead className="px-8 py-5 text-[10px] font-black uppercase">Applications</TableHead>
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
                <TableCell className="px-8 py-6">
                   <div className="flex -space-x-2">
                      {(s.applications || []).map((app, i) => (
                         <div key={i} className="w-8 h-8 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-black uppercase" title={app.universityName}>{getInitials(app.universityName)}</div>
                      ))}
                      {(s.applications || []).length === 0 && <span className="text-[10px] text-slate-400 italic">None</span>}
                   </div>
                </TableCell>
                <TableCell className="px-8 py-6"><Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20 text-primary">{s.status}</Badge></TableCell>
                <TableCell className="px-8 py-6 text-right space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setForm(s as any); setIsEditOpen(true); }}><Edit className="w-4 h-4 text-primary" /></Button>
                  <Button variant="ghost" size="icon" onClick={async () => { if(confirm("Archive dossier?")) { try { await updateDoc(doc(db, "students", s.id), { isArchived: true }); logSystemAction("Student Dossier Archived", `Archived dossier for ${s.name}`, profile?.name || "System"); toast({ title: "Entry Archived" }); } catch(e) { swallowError(e, "Student Archive Node"); } } }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { if(!v) { setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null); } }}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col rounded-[3rem] p-0 border-none shadow-2xl">
          <DialogHeader className="p-10 bg-slate-50 dark:bg-slate-900 border-b">
             <div className="flex justify-between items-center">
                <div>
                   <DialogTitle className="text-2xl font-black uppercase">{selectedStudent ? 'Modify Dossier' : 'Initialize Entry'}</DialogTitle>
                   <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Dossier Node: {form.name || 'UNNAMED'}</DialogDescription>
                </div>
                <div className="flex items-center gap-4">
                   {selectedStudent && (
                      <Button onClick={handleAIMatch} disabled={matchingAI} variant="outline" className="h-10 rounded-full bg-primary/5 border-primary/20 text-primary font-black uppercase text-[10px] gap-2">
                         {matchingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                         AI Consultant
                      </Button>
                   )}
                   <Badge className="bg-primary text-white text-[10px] px-6 py-2 rounded-full uppercase font-black">{form.status}</Badge>
                </div>
             </div>
          </DialogHeader>
          <Tabs defaultValue="identity" className="flex-1 overflow-hidden flex flex-col">
             <TabsList className="bg-slate-50 px-10 h-14 border-b">
                <TabsTrigger value="identity" className="text-[10px] font-black uppercase tracking-widest">Identity</TabsTrigger>
                <TabsTrigger value="academic" className="text-[10px] font-black uppercase tracking-widest">Academic Hub</TabsTrigger>
                <TabsTrigger value="apps" className="text-[10px] font-black uppercase tracking-widest">Applications</TabsTrigger>
                <TabsTrigger value="documents" className="text-[10px] font-black uppercase tracking-widest">Checklist</TabsTrigger>
                <TabsTrigger value="portal" className="text-[10px] font-black uppercase tracking-widest">Portal Sync</TabsTrigger>
             </TabsList>
             <ScrollArea className="flex-1 p-10">
                <TabsContent value="identity" className="space-y-8 mt-0">
                   <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Legal Name</Label><Input value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} /></div>
                         <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input value={form.email || ""} onChange={e => setForm({...form, email: e.target.value})} /></div>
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
                      </div>
                      <div className="space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Country</Label><Input value={form.country || ""} onChange={e => setForm({...form, country: e.target.value})} /></div>
                            <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Intake Year</Label><Input value={form.startYear || "2025"} onChange={e => setForm({...form, startYear: e.target.value})} /></div>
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
                   {form.aiRecommendations && (
                      <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 space-y-3">
                         <h4 className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2"><Zap className="w-3 h-3" /> Intelligence Node Output</h4>
                         <p className="text-xs font-medium leading-relaxed whitespace-pre-wrap">{form.aiRecommendations}</p>
                      </div>
                   )}
                </TabsContent>
                <TabsContent value="apps" className="space-y-6 mt-0">
                   <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Institutional Application Tracker</h4>
                      <Button onClick={addApplication} variant="outline" className="h-9 px-4 text-[9px] font-black uppercase"><Plus className="w-3 h-3 mr-2" /> Add Selection</Button>
                   </div>
                   <div className="space-y-4">
                      {(form.applications || []).map((app, idx) => (
                        <Card key={idx} className="p-6 rounded-2xl bg-slate-50 border-none relative group">
                           <div className="grid md:grid-cols-3 gap-6">
                              <div className="space-y-1">
                                 <Label className="text-[9px] font-black uppercase">Institution</Label>
                                 <Select value={app.universityName} onValueChange={v => {
                                    const newApps = [...(form.applications || [])];
                                    newApps[idx] = { ...newApps[idx], universityName: v };
                                    setForm({ ...form, applications: newApps });
                                 }}>
                                    <SelectTrigger className="h-10 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>{schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
                                 </Select>
                              </div>
                              <div className="space-y-1">
                                 <Label className="text-[9px] font-black uppercase">Programme</Label>
                                 <Input className="h-10 text-xs" value={app.programmeName} onChange={e => {
                                    const newApps = [...(form.applications || [])];
                                    newApps[idx] = { ...newApps[idx], programmeName: e.target.value };
                                    setForm({ ...form, applications: newApps });
                                 }} />
                              </div>
                              <div className="space-y-1">
                                 <Label className="text-[9px] font-black uppercase">Offer Status</Label>
                                 <Select value={app.status} onValueChange={(v: any) => {
                                    const newApps = [...(form.applications || [])];
                                    newApps[idx] = { ...newApps[idx], status: v };
                                    setForm({ ...form, applications: newApps });
                                 }}>
                                    <SelectTrigger className="h-10 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>{['Draft', 'Submitted', 'Under Review', 'Conditional Offer', 'Unconditional Offer', 'Rejected', 'Deferred'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                                 </Select>
                              </div>
                           </div>
                           <Button variant="ghost" size="icon" className="absolute -top-2 -right-2 bg-white shadow-md text-red-500 rounded-full h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setForm({ ...form, applications: (form.applications || []).filter((_, i) => i !== idx) })}><Trash2 className="w-4 h-4" /></Button>
                        </Card>
                      ))}
                   </div>
                </TabsContent>
                <TabsContent value="documents" className="space-y-4 mt-0">
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {['Degree Certificate', 'Transcripts', 'CV', 'IELTS/TOEFL', 'Passport', 'References', 'Marriage Cert'].map(doc => (
                        <div key={doc} className="p-4 rounded-xl border flex items-center justify-between gap-3">
                           <span className="text-[9px] font-black uppercase truncate">{doc}</span>
                           <Switch checked={!!form.documentsStatus?.[doc]} onCheckedChange={v => setForm({ ...form, documentsStatus: { ...form.documentsStatus, [doc]: v } })} />
                        </div>
                      ))}
                   </div>
                </TabsContent>
                <TabsContent value="portal" className="space-y-4 mt-0">
                   <div className="p-8 bg-slate-900 text-white rounded-[2rem] space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-white/40">Identity Synchronization</h4>
                      <p className="text-xs italic text-white/60 leading-relaxed">Linking this dossier to a student user account enables them to track their progress via the BSIhub Portal.</p>
                      <div className="space-y-1">
                         <Label className="text-[10px] font-black uppercase text-white/40">Select Registered User</Label>
                         <Select value={form.linkedUserId || "none"} onValueChange={v => setForm({...form, linkedUserId: v === 'none' ? '' : v})}>
                            <SelectTrigger className="bg-white/10 border-white/10 h-12 rounded-xl text-white"><SelectValue /></SelectTrigger>
                            <SelectContent><SelectItem value="none">Unlinked</SelectItem>{users.filter(u => u.role === 'student').map(u => <SelectItem key={u.id} value={u.uid}>{u.name} ({u.username})</SelectItem>)}</SelectContent>
                         </Select>
                      </div>
                   </div>
                </TabsContent>
             </ScrollArea>
          </Tabs>
          <div className="p-10 border-t bg-white">
             <Button onClick={handleSave} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 transition-all hover:-translate-y-1 hover:shadow-2xl">Synchronize Command Node</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function VisaHubView() {
  const [visas, setVisas] = useState<VisaApplication[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const { isAdmin, isCounselor, profile } = useAuth();
  const [selectedVisa, setSelectedVisa] = useState<VisaApplication | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const unsubStudents = onSnapshot(collection(db, "students"), (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)));
    });
    const unsubVisas = onSnapshot(query(collection(db, "visas"), orderBy("updatedAt", "desc")), (snap) => {
      setVisas(snap.docs.map(d => ({ id: d.id, ...d.data() } as VisaApplication)));
    });
    return () => { unsubStudents(); unsubVisas(); };
  }, []);

  const handleUpdate = async (data: Partial<VisaApplication>) => {
    if (!selectedVisa) return;
    try {
      await updateDoc(doc(db, "visas", selectedVisa.id), { ...data, updatedAt: Timestamp.now() });
      toast({ title: "Visa Milestone Synchronized" });
      setIsEditOpen(false);
    } catch (e) { swallowError(e, "Visa Hub Update"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
             <h2 className="text-3xl font-black uppercase">Visa Command Center</h2>
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Authorized Dossier Milestones</p>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visas.map(v => {
             const student = students.find(s => s.id === v.studentId);
             if (!student) return null;
             return (
               <Card key={v.id} className="rounded-[2rem] p-8 border-none shadow-xl bg-white hover:-translate-y-1 transition-transform">
                  <div className="flex items-center gap-4 mb-6">
                     <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs shadow-inner">{getInitials(student.name)}</div>
                     <div><h4 className="text-sm font-black uppercase leading-none mb-1">{student.name}</h4><p className="text-[10px] text-slate-400 font-bold uppercase">{student.country}</p></div>
                  </div>
                  <div className="space-y-4 mb-6 pb-6 border-b">
                     <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black uppercase text-slate-400">CAS Reference</span>
                        <Badge className={cn("text-[8px] font-black uppercase", v.casStatus === 'Issued' ? "bg-emerald-500" : "bg-amber-500")}>{v.casStatus}</Badge>
                     </div>
                     <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black uppercase text-slate-400">IHS Surcharge</span>
                        <Badge className={cn("text-[8px] font-black uppercase", v.ihsStatus === 'Paid' ? "bg-emerald-500" : "bg-red-500")}>{v.ihsStatus}</Badge>
                     </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl mb-6">
                     <p className="text-[8px] font-black uppercase text-slate-400 mb-2">Visa Lifecycle Status</p>
                     <p className="text-xs font-black uppercase text-primary">{v.visaStatus}</p>
                  </div>
                  <Button variant="outline" className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest" onClick={() => { setSelectedVisa(v); setIsEditOpen(true); }}><Plane className="w-4 h-4 mr-2" /> Adjust Milestones</Button>
               </Card>
             );
          })}
          {visas.length === 0 && <div className="col-span-full h-64 flex flex-col items-center justify-center italic text-slate-400"><Plane className="w-12 h-12 opacity-10 mb-4" />No active visa tracks identified in current intake.</div>}
       </div>

       <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="rounded-[2.5rem] p-10 max-w-xl shadow-2xl">
             <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase">Adjust Visa Milestones</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Security Clearance Post-Offer Node</DialogDescription>
             </DialogHeader>
             <div className="space-y-6 py-6 border-y my-6">
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">CAS Status</Label>
                      <Select value={selectedVisa?.casStatus} onValueChange={v => handleUpdate({ casStatus: v as any })}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="Pending">PENDING</SelectItem><SelectItem value="Requested">REQUESTED</SelectItem><SelectItem value="Issued">ISSUED</SelectItem></SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">IHS Payment</Label>
                      <Select value={selectedVisa?.ihsStatus} onValueChange={v => handleUpdate({ ihsStatus: v as any })}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="Unpaid">UNPAID</SelectItem><SelectItem value="Paid">PAID</SelectItem></SelectContent>
                      </Select>
                   </div>
                </div>
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Visa Lifecycle</Label>
                   <Select value={selectedVisa?.visaStatus} onValueChange={v => handleUpdate({ visaStatus: v as any })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                         {['Not Started', 'In Progress', 'Submitted', 'Biometrics Set', 'Decision Received'].map(s => <SelectItem key={s} value={s}>{s.toUpperCase()}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>
          </DialogContent>
       </Dialog>
    </div>
  );
}

function FinanceHubView() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const { isAdmin, isFinance } = useAuth();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({ studentId: '', items: [{ description: '', amount: 0 }], status: 'Draft', currency: 'NGN' });
  const { toast } = useToast();

  useEffect(() => {
    const unsubStudents = onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
    const unsubInvoices = onSnapshot(query(collection(db, "invoices"), orderBy("createdAt", "desc")), (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice))));
    return () => { unsubStudents(); unsubInvoices(); };
  }, []);

  const handleSaveInvoice = async () => {
    if (!newInvoice.studentId || !newInvoice.items?.length) return;
    try {
      const student = students.find(s => s.id === newInvoice.studentId);
      const total = newInvoice.items.reduce((acc, item) => acc + item.amount, 0);
      await addDoc(collection(db, "invoices"), {
         ...newInvoice,
         studentName: student?.name || "Unknown",
         total,
         createdAt: Timestamp.now(),
         dueDate: Timestamp.fromDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
         reference: `INV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      });
      setIsAddOpen(false);
      toast({ title: "Financial Voucher Dispatched" });
    } catch (e) { swallowError(e, "Finance Hub Node"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="flex justify-between items-center">
          <div>
             <h2 className="text-3xl font-black uppercase">Financial Hub</h2>
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Authorized Agency Vouchers & Revenue</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-12 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] shadow-lg shadow-primary/20"><Plus className="w-4 h-4 mr-2" /> Generate Voucher</Button>
       </div>

       <Card className="rounded-[2rem] border-none shadow-xl bg-white overflow-hidden">
          <Table>
             <TableHeader className="bg-slate-50">
                <TableRow>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Voucher ID</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Student Identity</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Amount</TableHead>
                   <TableHead className="px-8 text-[10px] font-black uppercase">Status</TableHead>
                   <TableHead className="px-8 text-right"></TableHead>
                </TableRow>
             </TableHeader>
             <TableBody>
                {invoices.map(inv => (
                  <TableRow key={inv.id}>
                     <TableCell className="px-8 py-6 font-mono font-black text-xs text-primary">{inv.reference}</TableCell>
                     <TableCell className="px-8 py-6">
                        <div><p className="text-xs font-black">{inv.studentName}</p><p className="text-[9px] text-slate-400 font-bold uppercase">{format(inv.createdAt.toDate(), 'MMM d, yyyy')}</p></div>
                     </TableCell>
                     <TableCell className="px-8 py-6 font-black text-xs">{inv.currency} {inv.total.toLocaleString()}</TableCell>
                     <TableCell className="px-8 py-6"><Badge className={cn("text-[8px] font-black uppercase", inv.status === 'Paid' ? 'bg-emerald-500' : 'bg-amber-500')}>{inv.status}</Badge></TableCell>
                     <TableCell className="px-8 py-6 text-right">
                        <Button variant="ghost" size="icon" onClick={() => updateDoc(doc(db, "invoices", inv.id), { status: 'Paid' })} disabled={inv.status === 'Paid'}><CheckCircle2 className="w-4 h-4 text-emerald-500" /></Button>
                     </TableCell>
                  </TableRow>
                ))}
             </TableBody>
          </Table>
       </Card>

       <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="rounded-[2.5rem] p-10 max-w-2xl shadow-2xl">
             <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase">Generate Financial Voucher</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase text-slate-400">Authorized Agency Fee Indexing</DialogDescription>
             </DialogHeader>
             <div className="space-y-6 py-6 border-y my-6">
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Select Student Dossier</Label>
                   <Select value={newInvoice.studentId} onValueChange={v => setNewInvoice({...newInvoice, studentId: v})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.country})</SelectItem>)}</SelectContent>
                   </Select>
                </div>
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Currency Base</Label>
                      <Select value={newInvoice.currency} onValueChange={v => setNewInvoice({...newInvoice, currency: v as any})}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="NGN">NGN (₦)</SelectItem><SelectItem value="GBP">GBP (£)</SelectItem><SelectItem value="USD">USD ($)</SelectItem></SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Initial Amount</Label>
                      <Input type="number" onChange={e => setNewInvoice({...newInvoice, items: [{ description: 'Agency Service Fee', amount: Number(e.target.value) }]})} />
                   </div>
                </div>
             </div>
             <DialogFooter>
                <Button onClick={handleSaveInvoice} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Dispatch Official Voucher</Button>
             </DialogFooter>
          </DialogContent>
       </Dialog>
    </div>
  );
}

function AdminCenterView() { 
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [userForm, setUserForm] = useState<Partial<UserProfile>>({ name: '', username: '', email: '', password: '', role: 'counselor', phoneNumber: '' });
  
  const [isSchoolDialogOpen, setIsSchoolDialogOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<PartnerSchool | null>(null);
  const [schoolForm, setSchoolForm] = useState<Partial<PartnerSchool>>({ name: '', country: '', intakeStatus: 'Open' });

  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [newBroadcast, setNewBroadcast] = useState<Partial<Broadcast>>({ title: '', content: '', target: 'all' });

  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserProfile | null>(null);
  
  const { profile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))), (e) => swallowError(e, "Admin User Registry"));
    onSnapshot(collection(db, "schools"), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))), (e) => swallowError(e, "Admin School Registry"));
    onSnapshot(query(collection(db, "broadcasts"), orderBy("createdAt", "desc")), (snap) => setBroadcasts(snap.docs.map(d => ({ id: d.id, ...d.data() } as Broadcast))), (e) => swallowError(e, "Admin Broadcast Stream"));
    onSnapshot(query(collection(db, "system_logs"), orderBy("createdAt", "desc"), limit(50)), (snap) => setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as SystemLog))), (e) => swallowError(e, "Admin Audit Log"));
    
    const fetchConfig = async () => {
      const snap = await getDoc(doc(db, "config", "meta_config"));
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    };
    fetchConfig();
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
        await setDoc(doc(db, "users", uid), { ...userForm, uid, createdAt: Timestamp.now(), isActive: true });
        logSystemAction("Personnel Created", `Manually onboarded personnel: ${userForm.name}`, profile?.name || "System");
        toast({ title: "New Personnel Onboarded" });
      }
      setIsUserDialogOpen(false);
    } catch (e: any) { swallowError(e, "Personnel Save Protocol"); }
  };

  const handleSaveSchool = async () => {
    if (!schoolForm.name) return;
    try {
      if (selectedSchool) {
        await updateDoc(doc(db, "schools", selectedSchool.id), schoolForm);
        logSystemAction("School Modified", `Modified school: ${schoolForm.name}`, profile?.name || "System");
      } else {
        await addDoc(collection(db, "schools"), schoolForm);
        logSystemAction("School Added", `Added school: ${schoolForm.name}`, profile?.name || "System");
      }
      setIsSchoolDialogOpen(false);
      toast({ title: "Institutional Registry Updated" });
    } catch(e) { swallowError(e, "School Save Protocol"); }
  };

  const handleBroadcast = async () => {
    if (!newBroadcast.title || !newBroadcast.content) return;
    try {
      await addDoc(collection(db, "broadcasts"), {
         ...newBroadcast,
         senderName: profile?.name || 'Admin',
         createdAt: Timestamp.now()
      });
      logSystemAction("Broadcast Transmitted", `Agency broadcast: ${newBroadcast.title}`, profile?.name || "System");
      setIsBroadcastOpen(false);
      toast({ title: "Authorized Broadcast Transmitted" });
    } catch(e) { swallowError(e, "Broadcast Transmission Node"); }
  };

  const executeDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    try {
      const targetId = deleteConfirmUser.uid || deleteConfirmUser.id;
      if (!targetId) throw new Error("Terminal identifier missing.");
      await deleteDoc(doc(db, "users", targetId));
      logSystemAction("Personnel Purged", `Permanently terminated user: ${deleteConfirmUser.name}`, profile?.name || "System", "critical");
      toast({ title: "User Purged Successfully" });
      setDeleteConfirmUser(null);
    } catch(e: any) { 
      swallowError(e, "Personnel Purge Node");
      toast({ variant: "destructive", title: "Purge Failed", description: e.message || "Terminal synchronization error." });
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
        <TabsList className="bg-white dark:bg-slate-900 h-14 rounded-2xl p-1 mb-8 shadow-sm">
           <TabsTrigger value="personnel" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Personnel Command</TabsTrigger>
           <TabsTrigger value="schools" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Institutional Registry</TabsTrigger>
           <TabsTrigger value="broadcasts" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Agency Transmissions</TabsTrigger>
           <TabsTrigger value="config" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">System Config</TabsTrigger>
           <TabsTrigger value="faults" className="rounded-xl px-8 font-black uppercase text-[10px] tracking-widest h-12">Fault Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="space-y-6">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase">Security Clearance Hub</h3>
              <Button onClick={() => { setSelectedUser(null); setUserForm({ role: 'counselor' }); setIsUserDialogOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px]"><UserPlus className="w-4 h-4 mr-2" /> Create Personnel</Button>
           </div>
           <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
              <Table>
                 <TableHeader className="bg-slate-50">
                    <TableRow>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Identity</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Role</TableHead>
                       <TableHead className="px-8 text-[10px) font-black uppercase">Username</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Password</TableHead>
                       <TableHead className="px-8 text-right"></TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {users.map(u => (
                      <TableRow key={u.id}>
                         <TableCell className="px-8 py-4">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-[10px]">{getInitials(u.name)}</div>
                               <div><p className="text-xs font-black">{u.name}</p><p className="text-[9px] text-slate-400 font-bold uppercase">{u.email}</p></div>
                            </div>
                         </TableCell>
                         <TableCell className="px-8 py-4"><Badge className="text-[8px] font-black uppercase">{u.role}</Badge></TableCell>
                         <TableCell className="px-8 py-4 text-xs font-mono">{u.username}</TableCell>
                         <TableCell className="px-8 py-4 text-xs font-mono">{u.password}</TableCell>
                         <TableCell className="px-8 py-4 text-right space-x-2">
                            <Button variant="ghost" size="icon" onClick={() => { setSelectedUser(u); setUserForm(u); setIsUserDialogOpen(true); }}><Edit className="w-4 h-4 text-primary" /></Button>
                            <Button variant="ghost" size="icon" disabled={u.uid === profile?.uid} onClick={() => setDeleteConfirmUser(u)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-6">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase">Global System Parameters</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized agency configuration suite</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="rounded-[2rem] p-8 border-none shadow-xl bg-white">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8 flex items-center gap-2"><Globe className="w-4 h-4" /> Exchange Rate Index (NGN)</h4>
                 <div className="space-y-6">
                    {config && Object.entries(config.exchangeRates).map(([currency, rate]) => (
                      <div key={currency} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                         <div>
                            <p className="text-xs font-black uppercase">{currency}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">Official Market Rate</p>
                         </div>
                         <div className="flex items-center gap-3">
                            <span className="text-xs font-black">₦</span>
                            <Input 
                              type="number" 
                              className="w-24 h-10 text-xs font-black" 
                              value={rate} 
                              onChange={(e) => {
                                const newRates = { ...config.exchangeRates, [currency]: Number(e.target.value) };
                                updateGlobalConfig('exchangeRates', newRates);
                              }} 
                            />
                         </div>
                      </div>
                    ))}
                 </div>
              </Card>
              <Card className="rounded-[2rem] p-8 border-none shadow-xl bg-white">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Service Access Control</h4>
                 <div className="space-y-6">
                    <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl">
                       <div><p className="text-xs font-black uppercase">Enforce 2FA Protocol</p><p className="text-[9px] text-slate-400 font-bold">Multi-factor identity challenge</p></div>
                       <Switch checked={config?.enforce2FA || false} onCheckedChange={(v) => updateGlobalConfig('enforce2FA', v)} />
                    </div>
                    <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl">
                       <div><p className="text-xs font-black uppercase">Operational Logging</p><p className="text-[9px] text-slate-400 font-bold">Deep terminal audit telemetry</p></div>
                       <Switch checked={config?.operationalLogging || false} onCheckedChange={(v) => updateGlobalConfig('operationalLogging', v)} />
                    </div>
                    <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl">
                       <div><p className="text-xs font-black uppercase">Automatic Lead Assignment</p><p className="text-[9px] text-slate-400 font-bold">Counselor workload balancing</p></div>
                       <Switch checked={config?.autoLeadAssignment || false} onCheckedChange={(v) => updateGlobalConfig('autoLeadAssignment', v)} />
                    </div>
                 </div>
              </Card>
           </div>
        </TabsContent>

        <TabsContent value="schools" className="space-y-6">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase">Authorized Catalog</h3>
              <Button onClick={() => { setSelectedSchool(null); setSchoolForm({ intakeStatus: 'Open' }); setIsSchoolDialogOpen(true); }} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px]"><Building2 className="w-4 h-4 mr-2" /> Add Institution</Button>
           </div>
           <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
              <Table>
                 <TableHeader className="bg-slate-50">
                    <TableRow>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Institution</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Region</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Status</TableHead>
                       <TableHead className="px-8 text-right"></TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {schools.map(s => (
                      <TableRow key={s.id}>
                         <TableCell className="px-8 py-4 font-black text-xs">{s.name}</TableCell>
                         <TableCell className="px-8 py-4 text-xs font-bold uppercase tracking-widest text-slate-400">{s.country}</TableCell>
                         <TableCell className="px-8 py-4"><Badge variant="outline" className="text-[9px] font-black uppercase">{s.intakeStatus}</Badge></TableCell>
                         <TableCell className="px-8 py-4 text-right">
                            <Button variant="ghost" size="icon" onClick={() => { setSelectedSchool(s); setSchoolForm(s); setIsSchoolDialogOpen(true); }}><Edit className="w-4 h-4 text-primary" /></Button>
                            <Button variant="ghost" size="icon" onClick={async () => { if(confirm("Remove school?")) await deleteDoc(doc(db, "schools", s.id)); }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="broadcasts" className="space-y-6">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase">Transmission Terminal</h3>
              <Button onClick={() => setIsBroadcastOpen(true)} className="h-12 px-6 rounded-xl bg-primary text-white font-black uppercase text-[10px]"><Megaphone className="w-4 h-4 mr-2" /> New Broadcast</Button>
           </div>
           <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
              <Table>
                 <TableHeader className="bg-slate-50">
                    <TableRow>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Transmission</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Target</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Sender</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Timestamp</TableHead>
                       <TableHead className="px-8 text-right"></TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {broadcasts.map(b => (
                      <TableRow key={b.id}>
                         <TableCell className="px-8 py-4 font-black text-xs">{b.title}</TableCell>
                         <TableCell className="px-8 py-4 uppercase text-[10px] font-bold">{b.target}</TableCell>
                         <TableCell className="px-8 py-4 text-xs italic">{b.senderName}</TableCell>
                         <TableCell className="px-8 py-4 text-[10px] text-slate-400">{format(b.createdAt.toDate(), 'MMM d, p')}</TableCell>
                         <TableCell className="px-8 py-4 text-right">
                            <Button variant="ghost" size="icon" onClick={() => deleteDoc(doc(db, "broadcasts", b.id))}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                         </TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>

        <TabsContent value="faults" className="space-y-6">
           <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black uppercase">Terminal Audit Trail</h3>
              <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Stable Status</span>
              </div>
           </div>
           <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
              <Table>
                 <TableHeader className="bg-slate-50">
                    <TableRow>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Severity</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Action Node</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Authorized By</TableHead>
                       <TableHead className="px-8 text-[10px] font-black uppercase">Timestamp</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {logs.map(log => (
                      <TableRow key={log.id} className="group">
                         <TableCell className="px-8 py-4">
                            <Badge className={cn("text-[8px] font-black uppercase", log.type === 'error' ? 'bg-red-500' : log.type === 'critical' ? 'bg-amber-500' : 'bg-primary')}>
                               {log.type}
                            </Badge>
                         </TableCell>
                         <TableCell className="px-8 py-4">
                            <div><p className="text-xs font-black">{log.action}</p><p className="text-[9px] text-slate-400 line-clamp-1">{log.details}</p></div>
                         </TableCell>
                         <TableCell className="px-8 py-4 text-xs font-bold uppercase">{log.performedByName}</TableCell>
                         <TableCell className="px-8 py-4 text-[10px] text-slate-400">{format(log.createdAt.toDate(), 'MMM d, p')}</TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
         <DialogContent className="rounded-[2.5rem] p-10 max-w-2xl shadow-2xl">
            <DialogHeader>
               <DialogTitle className="text-xl font-black uppercase">{selectedUser ? 'Modify Personnel' : 'Initialize Personnel Node'}</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Security Clearance Registry</DialogDescription>
            </DialogHeader>
            <div className="grid md:grid-cols-2 gap-6 py-6 border-y my-6">
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Full Name</Label><Input value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Role Assignment</Label>
                  <Select value={userForm.role} onValueChange={(v: any) => setUserForm({...userForm, role: v})}>
                     <SelectTrigger><SelectValue /></SelectTrigger>
                     <SelectContent>
                        {['counselor', 'admin', 'finance', 'student', 'superadmin'].map(r => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}
                     </SelectContent>
                  </Select>
               </div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Username</Label><Input value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value.replace(/\s/g, '').toLowerCase()})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Password</Label><Input value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} /></div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Phone Number</Label><Input value={userForm.phoneNumber} onChange={e => setUserForm({...userForm, phoneNumber: e.target.value})} /></div>
            </div>
            <DialogFooter>
               <Button onClick={handleSaveUser} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Synchronize Personnel Registry</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirmUser} onOpenChange={(v) => !v && setDeleteConfirmUser(null)}>
         <DialogContent className="rounded-[2rem] p-10 max-w-md shadow-2xl text-center">
            <DialogHeader>
               <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Trash2 className="w-8 h-8" />
               </div>
               <DialogTitle className="text-xl font-black uppercase">Terminal Termination</DialogTitle>
               <DialogDescription className="text-xs font-bold text-slate-500 uppercase tracking-widest py-4">
                  Permanently terminate access for <span className="text-red-600 font-black">{deleteConfirmUser?.name}</span>? This action cannot be synchronized once executed.
               </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col sm:flex-col gap-3 mt-6">
               <Button onClick={executeDeleteUser} className="w-full h-14 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-red-200">Confirm Termination</Button>
               <Button variant="ghost" onClick={() => setDeleteConfirmUser(null)} className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest">Abort Command</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
      
      <Dialog open={isSchoolDialogOpen} onOpenChange={setIsSchoolDialogOpen}>
         <DialogContent className="rounded-[2.5rem] p-10 max-w-2xl shadow-2xl">
            <DialogHeader>
               <DialogTitle className="text-xl font-black uppercase">Authorized Institutional Entry</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase text-slate-400">Partner School Registry</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-6 border-y my-6">
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Institution Name</Label><Input value={schoolForm.name} onChange={e => setSchoolForm({...schoolForm, name: e.target.value})} /></div>
               <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Country/Region</Label><Input value={schoolForm.country} onChange={e => setSchoolForm({...schoolForm, country: e.target.value})} /></div>
                  <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Intake Status</Label>
                     <Select value={schoolForm.intakeStatus} onValueChange={(v: any) => setSchoolForm({...schoolForm, intakeStatus: v})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="Open">OPEN</SelectItem><SelectItem value="Closed">CLOSED</SelectItem><SelectItem value="Limited">LIMITED</SelectItem></SelectContent>
                     </Select>
                  </div>
               </div>
            </div>
            <DialogFooter>
               <Button onClick={handleSaveSchool} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Update Catalog Node</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>

      <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
         <DialogContent className="rounded-[2.5rem] p-10 max-w-2xl shadow-2xl">
            <DialogHeader>
               <DialogTitle className="text-xl font-black uppercase">Authorized Agency Transmission</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase text-slate-400">Broadcast intelligence node to target personnel groups</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-6 border-y my-6">
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Transmission Title</Label><Input value={newBroadcast.title} onChange={e => setNewBroadcast({...newBroadcast, title: e.target.value})} /></div>
               <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase">Target Audience</Label>
                  <Select value={newBroadcast.target} onValueChange={(v: any) => setNewBroadcast({...newBroadcast, target: v})}>
                     <SelectTrigger><SelectValue /></SelectTrigger>
                     <SelectContent><SelectItem value="all">Global (Everyone)</SelectItem><SelectItem value="staff">Internal Staff Only</SelectItem><SelectItem value="students">Student Users Only</SelectItem></SelectContent>
                  </Select>
               </div>
               <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Transmission Content</Label><textarea className="w-full h-32 rounded-xl border border-input bg-slate-50 p-4 text-sm font-medium" value={newBroadcast.content} onChange={e => setNewBroadcast({...newBroadcast, content: e.target.value})} /></div>
            </div>
            <DialogFooter>
               <Button onClick={handleBroadcast} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest">Execute Broadcast Node</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}

function InsightCard({ title, icon, data }: any) {
  return (
    <Card className="rounded-[2rem] border-none shadow-md bg-white dark:bg-slate-900 p-6">
       <div className="flex items-center gap-3 mb-6 pb-4 border-b">
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">{icon}</div>
          <h3 className="text-[10px] font-black uppercase tracking-widest">{title}</h3>
       </div>
       <div className="grid grid-cols-1 gap-2">
          {data.map((item: any, i: number) => (
            <div key={i} className="flex justify-between items-center text-[10px] font-bold uppercase">
               <span className="text-slate-400 truncate">{item.label}</span>
               <span>{item.value}</span>
            </div>
          ))}
       </div>
    </Card>
  );
}

function SettingsView({ handleLogout }: any) {
  const { profile } = useAuth();
  return (
    <div className="max-w-4xl mx-auto space-y-12">
       <Card className="rounded-[3rem] p-12 bg-white shadow-2xl border-none flex flex-col items-center gap-8 text-center">
          <div className="w-40 h-40 rounded-[2.5rem] bg-primary text-white flex items-center justify-center text-5xl font-black shadow-2xl transform -rotate-3 transition-transform hover:rotate-0">{getInitials(profile?.name)}</div>
          <div>
             <h2 className="text-4xl font-black uppercase tracking-tight">{profile?.name}</h2>
             <Badge className="bg-primary/10 text-primary border-none text-[11px] font-black px-8 py-2.5 mt-3 uppercase tracking-widest">{profile?.role}</Badge>
          </div>
          
          <div className="w-full grid md:grid-cols-2 gap-6 pt-8 border-t">
             <div className="p-6 rounded-3xl bg-slate-50 flex items-center gap-4 text-left">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm"><AtSign className="w-5 h-5" /></div>
                <div><p className="text-[10px] font-black uppercase text-slate-400">Authorized Username</p><p className="text-sm font-black">{profile?.username}</p></div>
             </div>
             <div className="p-6 rounded-3xl bg-slate-50 flex items-center gap-4 text-left">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm"><Mail className="w-5 h-5" /></div>
                <div><p className="text-[10px] font-black uppercase text-slate-400">Registered Email</p><p className="text-sm font-black">{profile?.email}</p></div>
             </div>
             <div className="p-6 rounded-3xl bg-slate-50 flex items-center gap-4 text-left">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm"><Phone className="w-5 h-5" /></div>
                <div><p className="text-[10px] font-black uppercase text-slate-400">Communication Node</p><p className="text-sm font-black">{profile?.phoneNumber || 'UNSET'}</p></div>
             </div>
             <div className="p-6 rounded-3xl bg-slate-50 flex items-center gap-4 text-left border-2 border-primary/10">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm"><Key className="w-5 h-5" /></div>
                <div><p className="text-[10px] font-black uppercase text-primary">Terminal Password</p><p className="text-sm font-black font-mono tracking-tighter">{profile?.password}</p></div>
             </div>
          </div>

          <Button variant="ghost" onClick={handleLogout} className="h-14 px-12 rounded-2xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white font-black uppercase text-[10px] tracking-[0.2em] transition-all">Terminate Current Session</Button>
       </Card>
    </div>
  );
}

function IntelligenceHubView() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleScan = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const dataUri = event.target?.result as string;
          const analysis = await analyzeBankStatement({ documentDataUri: dataUri });
          setResult(analysis);
          setAnalyzing(false);
        } catch(err) {
          swallowError(err, "Intelligence Hub Scan");
          setAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch(err) {
      swallowError(err, "File Reader Initialization");
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Card className="rounded-[3rem] p-12 bg-white dark:bg-slate-900 border-none shadow-xl flex flex-col items-center text-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5"><SearchCheck className="w-64 h-64" /></div>
        <div className="p-5 bg-primary rounded-3xl text-white shadow-2xl"><SearchCheck className="w-10 h-10" /></div>
        <div>
          <h2 className="text-3xl font-black uppercase">Intelligence Audit Node</h2>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">AI-Powered Extraction for Authorized Assets</p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()} size="lg" className="h-14 px-12 rounded-2xl bg-primary text-white font-black uppercase text-[10px] shadow-xl hover:-translate-y-1 transition-transform">
          <Upload className="w-5 h-5 mr-3" /> Initialize Intelligence Scan
        </Button>
        <input type="file" ref={fileInputRef} onChange={handleScan} className="hidden" />
      </Card>

      {analyzing && (
        <Card className="rounded-[2rem] p-16 text-center space-y-4 shadow-xl">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 animate-pulse">Deep scanning document node...</p>
        </Card>
      )}

      {result && (
        <div className="grid lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-8 duration-700">
           <Card className="lg:col-span-2 rounded-[2rem] p-10 space-y-8 shadow-xl bg-white dark:bg-slate-900 border-none">
              <div className="flex justify-between items-center border-b pb-6">
                <h4 className="text-xl font-black uppercase">Intelligence Summary</h4>
                <Badge className="h-8 px-4 bg-primary/10 text-primary border-none text-[10px] font-black uppercase">Confidence Score: {Math.round(result.confidence * 100)}%</Badge>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                 {Object.entries(result.extractedData).map(([k, v]: any) => (
                    <div key={k} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none">
                       <p className="text-[8px] font-black uppercase text-slate-400 mb-1">{k.replace(/_/g, ' ')}</p>
                       <p className="text-xs font-black">{String(v)}</p>
                    </div>
                 ))}
              </div>
              <div className="p-6 bg-slate-900 text-white rounded-2xl italic text-sm leading-relaxed border-l-4 border-primary">"{result.summary}"</div>
           </Card>
           <Card className="rounded-[2rem] p-10 bg-white dark:bg-slate-900 shadow-xl border-none space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dossier Health Index</h4>
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 flex items-center gap-4">
                 <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                 <div><p className="text-xs font-black uppercase text-emerald-900">Verified Asset</p><p className="text-[9px] font-bold text-emerald-700">Format synchronization successful</p></div>
              </div>
              <Button onClick={() => setResult(null)} variant="outline" className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest">Flush Analysis Node</Button>
           </Card>
        </div>
      )}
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
    try {
      const q = isAdmin ? collection(db, "tasks") : query(collection(db, "tasks"), where("assignedTo", "==", profile?.uid || ''));
      const unsubTasks = onSnapshot(q, (snap) => {
        setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
      }, (e) => swallowError(e, "Task Center Stream"));

      const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
        setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
      });

      return () => { unsubTasks(); unsubUsers(); };
    } catch(e) {
      swallowError(e, "Task Center Init");
    }
  }, [isAdmin, profile]);

  const handleSaveTask = async () => {
    if (!taskForm.title) {
      toast({ variant: "destructive", title: "Validation Error", description: "Objective is required." });
      return;
    }
    try {
      const assignedUser = users.find(u => u.uid === taskForm.assignedTo);
      await addDoc(collection(db, "tasks"), {
        ...taskForm,
        assignedName: assignedUser?.name || profile?.name || "Advisor",
        createdAt: Timestamp.now(),
        status: 'pending'
      });
      setIsAddOpen(false);
      setTaskForm({ title: "", description: "", priority: "medium", category: "follow-up", assignedTo: profile?.uid || "", status: "pending" });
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
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Authorized Agency Transmission Queue</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-12 px-8 rounded-xl bg-primary font-black uppercase text-[10px] shadow-lg shadow-primary/20">
             <Plus className="w-4 h-4 mr-2" /> Initialize Task Node
          </Button>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map(t => (
            <Card key={t.id} className={cn("rounded-[2rem] p-8 border-none shadow-xl bg-white", t.status === 'completed' && "opacity-60")}>
               <div className="flex justify-between items-start mb-6">
                  <Badge className={cn("text-[8px] font-black uppercase", t.priority === 'high' ? 'bg-red-500' : t.priority === 'medium' ? 'bg-amber-500' : 'bg-primary')}>{(t.priority || 'medium').toUpperCase()} PRIORITY</Badge>
                  {t.status === 'pending' && <Button onClick={() => updateDoc(doc(db, "tasks", t.id), { status: 'completed' })} variant="ghost" size="icon"><CheckCircle2 className="w-5 h-5 text-emerald-500" /></Button>}
               </div>
               <h4 className="text-lg font-black uppercase mb-2">{t.title}</h4>
               <p className="text-xs text-slate-500 mb-6">{t.description}</p>
               <div className="flex items-center gap-2 pt-4 border-t">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span className="text-[9px] font-black uppercase text-slate-400">{t.dueDate ? format(t.dueDate.toDate(), 'MMM d, yyyy') : 'NO DEADLINE'}</span>
               </div>
            </Card>
          ))}
          {tasks.length === 0 && <div className="col-span-full h-48 flex flex-col items-center justify-center text-slate-400 italic">No operational tasks in queue.</div>}
       </div>

       <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogContent className="rounded-[2.5rem] p-10 max-w-xl shadow-2xl border-none bg-white">
             <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase">Initialize Operational Task</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized workflow automation node</DialogDescription>
             </DialogHeader>
             <div className="space-y-6 py-6 border-y my-6">
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Task Objective</Label><Input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} placeholder="e.g., Document Follow-up" /></div>
                <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Technical Description</Label><textarea className="w-full h-24 rounded-xl border border-input bg-slate-50 p-4 text-sm font-medium" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} placeholder="Provide technical details..." /></div>
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Priority Index</Label>
                      <Select value={taskForm.priority} onValueChange={(v: any) => setTaskForm({...taskForm, priority: v})}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent><SelectItem value="low">LOW</SelectItem><SelectItem value="medium">MEDIUM</SelectItem><SelectItem value="high">HIGH</SelectItem></SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Assigned Personnel</Label>
                      <Select value={taskForm.assignedTo} onValueChange={(v: any) => setTaskForm({...taskForm, assignedTo: v})}>
                         <SelectTrigger><SelectValue /></SelectTrigger>
                         <SelectContent>
                            {users.filter(u => u.role !== 'student').map(u => <SelectItem key={u.uid} value={u.uid}>{u.name}</SelectItem>)}
                         </SelectContent>
                      </Select>
                   </div>
                </div>
             </div>
             <DialogFooter>
                <Button onClick={handleSaveTask} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Deploy Task Node</Button>
             </DialogFooter>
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
    }, (e) => swallowError(e, "Student Portal Dossier Stream"));
    return () => unsub();
  }, [profile]);

  useEffect(() => {
    if (!student?.id) return;
    const q = query(collection(db, "chats", student.id, "messages"), orderBy("createdAt", "asc"), limit(50));
    return onSnapshot(q, (snap) => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage))), (e) => swallowError(e, "Chat Transmission Stream"));
  }, [student?.id]);

  const sendMessage = async () => {
    if (!input.trim() || !student?.id) return;
    const text = input; setInput("");
    try {
      await addDoc(collection(db, "chats", student.id, "messages"), { senderId: profile?.uid, senderName: profile?.name, text, createdAt: Timestamp.now() });
    } catch(e) { swallowError(e, "Message Send Protocol"); }
  };

  if (!student) return <div className="h-96 flex flex-col items-center justify-center gap-4 italic text-slate-400"><Activity className="w-12 h-12 opacity-20" /><p>Authorized Identity Nodes Synchronizing...</p></div>;

  return (
    <div className="grid lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-700">
       <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white overflow-hidden">
             <div className="p-10 bg-primary text-white relative">
                <div className="absolute right-0 top-0 p-10 opacity-10"><GraduationCap className="w-48 h-48" /></div>
                <h2 className="text-4xl font-black uppercase leading-none mb-4">Dossier Command</h2>
                <div className="flex flex-wrap gap-4 mt-8">
                   <div className="px-6 py-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
                      <p className="text-[8px] font-black uppercase text-white/60 mb-1">Status Index</p>
                      <p className="text-sm font-black uppercase">{student.status}</p>
                   </div>
                   <div className="px-6 py-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
                      <p className="text-[8px] font-black uppercase text-white/60 mb-1">Advisor Lead</p>
                      <p className="text-sm font-black uppercase">{student.counselorName || 'HQ CORE'}</p>
                   </div>
                </div>
             </div>
             <div className="p-10 space-y-12">
                <section className="space-y-6">
                   <div className="flex justify-between items-center">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Institutional Application Roadmap</h4>
                      <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[9px] uppercase">{student.applications?.length || 0} SELECTIONS</Badge>
                   </div>
                   <div className="space-y-4">
                      {(student.applications || []).map((app, i) => (
                        <div key={i} className="p-6 rounded-2xl bg-slate-50 border-none flex items-center justify-between">
                           <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center font-black text-xs shadow-sm">{getInitials(app.universityName)}</div>
                              <div><p className="text-sm font-black uppercase leading-none mb-1">{app.universityName}</p><p className="text-[10px] text-slate-400 font-bold uppercase">{app.programmeName}</p></div>
                           </div>
                           <Badge variant="outline" className="text-[9px] font-black uppercase border-primary/20 text-primary px-4 py-1.5">{app.status}</Badge>
                        </div>
                      ))}
                      {(student.applications || []).length === 0 && <p className="text-xs italic text-slate-400 text-center py-8">Initial selections awaiting advisor verification.</p>}
                   </div>
                </section>
                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dossier Matrix</h4>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(student.documentsStatus || {}).map(([k, v]) => (
                        <div key={k} className={cn("p-4 rounded-xl border flex flex-col items-center gap-2", v ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 opacity-60")}>
                           {v ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Clock className="w-4 h-4 text-slate-400" />}
                           <p className="text-[8px] font-black uppercase text-center">{k}</p>
                        </div>
                      ))}
                   </div>
                </section>
             </div>
          </Card>
       </div>

       <div className="space-y-8 flex flex-col h-[calc(100vh-140px)]">
          <Card className="rounded-[2.5rem] p-8 bg-white shadow-2xl flex-1 flex flex-col overflow-hidden border-none">
             <div className="pb-6 border-b flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Transmission Node</h4>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             </div>
             <ScrollArea className="flex-1 py-6 pr-4">
                <div className="space-y-4">
                   {messages.map((m, i) => (
                     <div key={i} className={cn("max-w-[85%] px-4 py-3 rounded-2xl text-[11px] font-bold leading-relaxed", m.senderId === profile?.uid ? "ml-auto bg-primary text-white rounded-tr-none shadow-lg" : "mr-auto bg-slate-100 rounded-tl-none")}>{m.text}</div>
                   ))}
                </div>
             </ScrollArea>
             <div className="pt-6 border-t flex gap-2">
                <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Send transmission..." className="h-12 bg-slate-50 border-none rounded-xl" />
                <Button onClick={sendMessage} size="icon" className="h-12 w-12 bg-primary rounded-xl text-white shadow-xl shadow-primary/20 transition-transform active:scale-90"><Send className="w-4 h-4" /></Button>
             </div>
          </Card>
       </div>
    </div>
  );
}

function CounselorsHubView() {
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    const unsubCounselors = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))), (e) => swallowError(e, "Counselors Overseer Stream"));
    const unsubStudents = onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived)), (e) => swallowError(e, "Students Overseer Stream"));
    return () => { unsubCounselors(); unsubStudents(); };
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {counselors.map(c => {
        const assigned = students.filter(s => s.counselorId === c.uid);
        const rate = assigned.length ? Math.round((assigned.filter(s => s.status === 'Converted').length / assigned.length) * 100) : 0;
        return (
          <Card key={c.id} className="rounded-[2.5rem] p-8 space-y-6 shadow-xl bg-white hover:-translate-y-1 transition-transform border-none">
             <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-xl shadow-lg">{getInitials(c.name)}</div>
                <div><h4 className="text-lg font-black uppercase leading-none mb-1">{c.name}</h4><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Counselor Node</p></div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl"><p className="text-[9px] font-black text-slate-400 uppercase mb-1">Portfolio</p><span className="text-xl font-black">{assigned.length}</span></div>
                <div className="p-4 bg-emerald-50 rounded-2xl"><p className="text-[9px] font-black text-emerald-500 uppercase mb-1">Yield Rate</p><span className="text-xl font-black text-emerald-500">{rate}%</span></div>
             </div>
             <Button variant="outline" className="w-full h-12 rounded-xl text-[10px] font-black uppercase tracking-widest border-slate-200">Audit Node Integrity</Button>
          </Card>
        );
      })}
    </div>
  );
}
