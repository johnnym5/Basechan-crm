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
  Task, 
  SystemLog, 
  Broadcast, 
  AppConfig, 
  VisaApplication, 
  Invoice, 
  Notification, 
  POFRecord,
  ChatMessage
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
  Monitor,
  Check,
  Calendar as CalendarIcon,
  Shield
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
              <button className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                <Menu className="w-5 h-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 bg-sidebar border-none">
              <SheetHeader className="p-6 text-left border-b border-white/5">
                <SheetTitle className="text-white text-xs font-black uppercase tracking-widest">Navigation</SheetTitle>
              </SheetHeader>
              <NavContent onClose={() => setIsMobileNavOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-3">
             <div className="hidden md:flex bg-primary/10 p-2 rounded-lg">
                <Shield className="text-primary w-5 h-5" />
             </div>
             <div>
                <h1 className="text-lg md:text-xl font-black tracking-tight text-foreground uppercase truncate">
                  {getHeaderTitle()}
                </h1>
                <p className="hidden md:block text-[8px] font-mono text-muted-foreground uppercase tracking-[0.2em] leading-none">Terminal v1.0.4-Manual</p>
             </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-xl h-10 w-10 text-muted-foreground hover:text-primary hover:bg-primary/10">
                {theme === 'light' ? <Sun className="w-5 h-5" /> : theme === 'dark' ? <Moon className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-2xl p-2 border-border/50">
              <DropdownMenuItem onClick={() => setTheme('light')} className="rounded-lg py-3 cursor-pointer"><Sun className="w-4 h-4 mr-3 text-amber-500" /> Light Terminal</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')} className="rounded-lg py-3 cursor-pointer"><Moon className="w-4 h-4 mr-3 text-primary" /> Dark Terminal</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('amoled')} className="rounded-lg py-3 cursor-pointer"><Monitor className="w-4 h-4 mr-3 text-slate-900" /> Amoled High-C</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <button className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground relative hover:bg-muted/80 transition-colors">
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
                <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black text-xs shadow-md">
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

      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-background scrollbar-hide">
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
          <Card className="lg:col-span-3 rounded-[2.5rem] bg-secondary p-8 text-secondary-foreground relative overflow-hidden terminal-glow border-none">
             <div className="absolute right-0 top-0 p-8 opacity-5"><Megaphone className="w-64 h-64 text-primary" /></div>
             <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-6 text-primary">Agency Notice Board</h3>
             <div className="space-y-4 relative z-10">
                {broadcasts.length === 0 ? (
                  <p className="italic text-primary/40 font-bold uppercase text-[10px]">No active transmissions from HQ.</p>
                ) : broadcasts.map(b => (
                  <div key={b.id} className="p-5 bg-background/5 rounded-2xl border border-white/5 backdrop-blur-md">
                     <p className="text-sm font-black uppercase text-white">{b.title}</p>
                     <p className="text-xs text-white/60 line-clamp-1 mt-1 font-medium">{b.content}</p>
                     <p className="text-[8px] font-bold mt-3 text-primary uppercase tracking-widest">SENT BY {b.senderName} | {format(b.createdAt.toDate(), 'MMM d, p')}</p>
                  </div>
                ))}
             </div>
          </Card>
          <InsightCard title="Global Reach" icon={<Globe className="text-primary" />} data={marketPieData.map(d => ({ label: d.name, value: d.value }))} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="rounded-[2.5rem] p-8 bg-card shadow-xl border-none">
             <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Lead Source ROI</h4>
                <BarChart3 className="w-4 h-4 text-primary" />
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
                <Building2 className="w-4 h-4 text-primary" />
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

function VisaHubView() {
  const [visas, setVisas] = useState<VisaApplication[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeVisaTab, setActiveVisaTab] = useState('milestones');
  const [selectedVisa, setSelectedVisa] = useState<VisaApplication | null>(null);

  useEffect(() => {
    onSnapshot(collection(db, "visa_applications"), (snap) => {
      const vData = snap.docs.map(d => ({ id: d.id, ...d.data() } as VisaApplication));
      setVisas(vData);
      if (vData.length > 0 && !selectedVisa) setSelectedVisa(vData[0]);
    });
    onSnapshot(collection(db, "students"), (snap) => setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student))));
  }, [selectedVisa]);

  const currentStudent = students.find(s => s.id === selectedVisa?.studentId);

  return (
    <div className="space-y-0 animate-in fade-in duration-500 max-w-2xl mx-auto rounded-[2.5rem] bg-card overflow-hidden shadow-2xl">
      {/* High-Fidelity Milestone Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="px-6 flex gap-1 items-end pt-6">
          {['active', 'milestones', 'archive'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveVisaTab(tab)}
              className={cn(
                "flex-1 py-4 px-2 text-center rounded-t-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                activeVisaTab === tab 
                  ? "bg-muted border-t-2 border-x-2 border-border text-primary z-10 -mb-[1px]" 
                  : "bg-background text-muted-foreground hover:bg-muted/50"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {activeVisaTab === 'milestones' && selectedVisa && (
        <div className="flex-1 bg-card">
          {/* Student Profile Brief */}
          <div className="p-8 bg-muted/30 border-b border-border">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center text-3xl font-black shadow-xl">
                  {getInitials(currentStudent?.name)}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-5 h-5 rounded-full border-4 border-card"></div>
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-foreground uppercase tracking-tight">{currentStudent?.name || "Initializing..."}</h2>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Dossier ID: #{selectedVisa.id.slice(0, 8).toUpperCase()}</p>
                <div className="flex gap-2 mt-4">
                  <Badge className="bg-primary/20 text-primary border-none text-[8px] font-black px-3 py-1 uppercase tracking-widest">Authorized Lead</Badge>
                  <Badge className="bg-secondary text-secondary-foreground border-none text-[8px] font-black px-3 py-1 uppercase tracking-widest">Priority Node</Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Vertical Milestone Progress */}
          <div className="p-10">
            <div className="flex justify-between items-center mb-10">
              <h3 className="font-black text-foreground text-[10px] uppercase tracking-[0.3em]">Process Timeline</h3>
              <span className="text-[10px] font-mono text-primary font-black uppercase tracking-widest">Est. Sync: TBD</span>
            </div>

            <div className="space-y-0">
              {/* CAS Milestone */}
              <div className={cn("relative flex gap-6 pb-12 step-line", selectedVisa.casStatus === 'Issued' && "step-line-active")}>
                <div className={cn("z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white shadow-lg", selectedVisa.casStatus === 'Issued' ? "bg-primary" : "bg-muted text-muted-foreground")}>
                  {selectedVisa.casStatus === 'Issued' ? <Check className="w-4 h-4 font-black" /> : <Clock className="w-4 h-4" />}
                </div>
                <div className="flex flex-col">
                  <p className={cn("text-sm font-black uppercase tracking-tight", selectedVisa.casStatus === 'Issued' ? "text-foreground" : "text-muted-foreground")}>CAS Issuance Protocol</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed font-medium">Confirmation of Acceptance for Studies verified by the sponsoring institution.</p>
                  <div className="mt-4 flex items-center gap-3 text-[9px] font-bold text-muted-foreground/60 bg-muted/40 p-3 rounded-xl border border-border/50">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {selectedVisa.updatedAt ? format(selectedVisa.updatedAt.toDate(), 'MMM d, HH:mm') : 'PENDING SYNC'}
                    <Shield className="w-3.5 h-3.5 ml-3" />
                    AUTH_BY_SYSTEM
                  </div>
                </div>
              </div>

              {/* IHS Milestone */}
              <div className={cn("relative flex gap-6 pb-12 step-line", selectedVisa.ihsStatus === 'Paid' && "step-line-active")}>
                <div className={cn("z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white shadow-lg", selectedVisa.ihsStatus === 'Paid' ? "bg-primary" : "bg-muted text-muted-foreground")}>
                  {selectedVisa.ihsStatus === 'Paid' ? <Check className="w-4 h-4 font-black" /> : <Receipt className="w-4 h-4" />}
                </div>
                <div className="flex flex-col">
                  <p className={cn("text-sm font-black uppercase tracking-tight", selectedVisa.ihsStatus === 'Paid' ? "text-foreground" : "text-muted-foreground")}>IHS Transmission Verification</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed font-medium">Immigration Health Surcharge payment confirmed and logged to the central dossier.</p>
                  {selectedVisa.ihsStatus !== 'Paid' && (
                    <div className="mt-4 flex gap-2">
                       <Button variant="outline" size="sm" className="h-8 text-[9px] font-black uppercase px-4 rounded-lg">Verify Transaction</Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Biometrics Milestone */}
              <div className={cn("relative flex gap-6 pb-12 step-line", selectedVisa.visaStatus === 'Decision Received' && "step-line-active")}>
                <div className={cn("z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-4 ring-primary/10 text-white shadow-lg", selectedVisa.visaStatus === 'Biometrics Set' ? "bg-primary animate-pulse" : "bg-muted text-muted-foreground")}>
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <p className={cn("text-sm font-black uppercase tracking-tight", selectedVisa.visaStatus === 'Biometrics Set' ? "text-primary" : "text-muted-foreground")}>Biometrics Capture Hub</p>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed font-medium">Authorized appointment scheduled for identity biometric validation.</p>
                  <div className="mt-4 flex gap-2">
                    <Button className="bg-primary text-primary-foreground text-[9px] font-black px-6 py-2 rounded-xl uppercase tracking-widest h-10 shadow-lg shadow-primary/20">Update Node</Button>
                    <Button variant="ghost" className="text-muted-foreground text-[9px] font-black px-6 py-2 rounded-xl uppercase tracking-widest h-10 hover:bg-muted">View Assets</Button>
                  </div>
                </div>
              </div>

              {/* Final Decision */}
              <div className="relative flex gap-6 step-line step-line-last">
                <div className={cn("z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-lg", selectedVisa.visaStatus === 'Decision Received' ? "bg-emerald-500 text-white" : "bg-muted text-muted-foreground")}>
                  <Plane className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <p className={cn("text-sm font-black uppercase tracking-tight", selectedVisa.visaStatus === 'Decision Received' ? "text-emerald-500" : "text-muted-foreground")}>Final Authorization Outcome</p>
                  <p className="text-[11px] text-muted-foreground mt-1 font-medium leading-relaxed">Awaiting official consulate response for terminal clearance.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsView({ handleLogout }: any) {
  const { profile, theme, setTheme } = useAuth();
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
       <Card className="rounded-[3rem] p-12 bg-card shadow-2xl border-none flex flex-col items-center gap-8 text-center terminal-glow relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
          <div className="w-44 h-44 rounded-[2.5rem] bg-primary text-primary-foreground flex items-center justify-center text-5xl font-black shadow-2xl border-4 border-background">
            {getInitials(profile?.name)}
          </div>
          <div>
             <h2 className="text-4xl font-black uppercase tracking-tight text-foreground">{profile?.name}</h2>
             <Badge className="bg-primary/10 text-primary border-none text-[11px] font-black px-10 py-3 mt-4 uppercase tracking-widest rounded-2xl">{profile?.role}</Badge>
          </div>
          
          <div className="w-full space-y-8 pt-10 border-t border-border/50 text-left">
             <div className="grid md:grid-cols-2 gap-6">
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><AtSign className="w-6 h-6" /></div>
                   <div><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Terminal ID</p><p className="text-sm font-black">{profile?.username}</p></div>
                </div>
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><Mail className="w-6 h-6" /></div>
                   <div><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Authorized Email</p><p className="text-sm font-black truncate">{profile?.email}</p></div>
                </div>
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><Key className="w-6 h-6" /></div>
                   <div><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Security Credentials</p><p className="text-sm font-black">{profile?.password || '••••••••'}</p></div>
                </div>
                <div className="p-8 rounded-[2rem] bg-muted/30 border border-border/50 flex items-center gap-5">
                   <div className="w-14 h-14 bg-card rounded-2xl flex items-center justify-center text-primary shadow-sm"><Phone className="w-6 h-6" /></div>
                   <div><p className="text-[9px] font-black uppercase text-muted-foreground tracking-[0.2em] mb-1">Alert Mobile Node</p><p className="text-sm font-black">{profile?.phoneNumber || 'Not Synchronized'}</p></div>
                </div>
             </div>

             <div className="space-y-6">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2"><Monitor className="w-4 h-4" /> Display Configuration</h4>
                <div className="flex gap-4 p-2 bg-muted/30 rounded-3xl border border-border/50">
                   <Button onClick={() => setTheme('light')} className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] transition-all", theme === 'light' ? 'bg-primary text-primary-foreground shadow-xl' : 'bg-transparent text-muted-foreground hover:bg-muted')}>Light Terminal</Button>
                   <Button onClick={() => setTheme('dark')} className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] transition-all", theme === 'dark' ? 'bg-primary text-primary-foreground shadow-xl' : 'bg-transparent text-muted-foreground hover:bg-muted')}>Dark Node</Button>
                   <Button onClick={() => setTheme('amoled')} className={cn("flex-1 h-14 rounded-2xl font-black uppercase text-[10px] transition-all", theme === 'amoled' ? 'bg-primary text-primary-foreground shadow-xl' : 'bg-transparent text-muted-foreground hover:bg-muted')}>Amoled Mode</Button>
                </div>
             </div>
          </div>

          <Button variant="ghost" onClick={handleLogout} className="w-full h-16 rounded-2xl bg-destructive/5 text-destructive hover:bg-destructive hover:text-destructive-foreground font-black uppercase text-[10px] tracking-[0.3em] transition-all border border-destructive/20 mt-8">Terminate Authorized Session</Button>
       </Card>
    </div>
  );
}

function InsightCard({ title, icon, data }: any) {
  return (
    <Card className="rounded-[2.5rem] border-none shadow-xl bg-card p-8">
       <div className="flex items-center gap-4 mb-8 pb-4 border-b border-border/50">
          <div className="p-3 bg-muted rounded-xl">{icon}</div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em]">{title}</h3>
       </div>
       <div className="space-y-4">
          {data.map((item: any, i: number) => (
            <div key={i} className="flex justify-between items-center group">
               <span className="text-[10px] font-bold uppercase text-muted-foreground truncate transition-colors group-hover:text-foreground">{item.label}</span>
               <Badge className="bg-primary/5 text-primary border-none font-black text-[10px] px-3 py-1 rounded-lg">{item.value}</Badge>
            </div>
          ))}
          {data.length === 0 && <p className="italic text-[10px] text-muted-foreground text-center py-4">Awaiting telemetry data...</p>}
       </div>
    </Card>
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
             <h2 className="text-3xl font-black uppercase tracking-tight">Operational Tasks</h2>
             <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mt-1">Authorized Agency Transmission Queue</p>
          </div>
          <Button onClick={() => setIsAddOpen(true)} className="h-14 px-8 rounded-2xl bg-primary text-primary-foreground font-black uppercase text-[10px] shadow-xl shadow-primary/20 hover:shadow-2xl hover:-translate-y-1 transition-all">
             <Plus className="w-5 h-5 mr-3" /> Initialize Task Node
          </Button>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tasks.map(t => (
            <Card key={t.id} className={cn("rounded-[2.5rem] p-10 border-none shadow-xl bg-card transition-all hover:shadow-2xl", t.status === 'completed' && "opacity-60")}>
               <div className="flex justify-between items-start mb-8 pb-6 border-b border-border/50">
                  <Badge className={cn("text-[9px] font-black uppercase px-4 py-1.5 rounded-full border-none", t.priority === 'high' ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground')}>{t.priority?.toUpperCase()}</Badge>
                  {t.status === 'pending' && <Button onClick={() => updateDoc(doc(db, "tasks", t.id), { status: 'completed' })} variant="ghost" size="icon" className="hover:bg-emerald-500/10 text-emerald-500"><CheckCircle2 className="w-6 h-6" /></Button>}
               </div>
               <h4 className="text-xl font-black uppercase mb-3 tracking-tight">{t.title}</h4>
               <p className="text-xs text-muted-foreground mb-8 font-medium leading-relaxed">{t.description}</p>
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
          <DialogContent className="rounded-[3rem] p-12 max-w-xl shadow-2xl border-none bg-card">
             <DialogHeader className="mb-8">
                <DialogTitle className="text-2xl font-black uppercase tracking-tight">Initialize Operational Task</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Authorized personnel delegation protocol</DialogDescription>
             </DialogHeader>
             <div className="space-y-6 py-8 border-y border-border/50 my-8">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Task Objective</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none" value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Technical Description</Label><textarea className="w-full h-32 rounded-2xl border-none bg-muted/30 p-5 text-sm font-medium focus:ring-2 focus:ring-primary transition-all" value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} /></div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Assigned Personnel</Label>
                   <Select value={taskForm.assignedTo} onValueChange={v => setTaskForm({...taskForm, assignedTo: v})}>
                      <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none"><SelectValue /></SelectTrigger>
                      <SelectContent>
                         {users.filter(u => u.role !== 'student').map(u => <SelectItem key={u.uid} value={u.uid}>{u.name}</SelectItem>)}
                      </SelectContent>
                   </Select>
                </div>
             </div>
             <DialogFooter><Button onClick={handleSaveTask} className="w-full h-16 bg-primary text-primary-foreground rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 hover:shadow-2xl transition-all">Deploy Task Node</Button></DialogFooter>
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
           <TabsTrigger value="personnel" className="rounded-2xl px-10 font-black uppercase text-[10px] tracking-widest h-14 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">Personnel Command</TabsTrigger>
           <TabsTrigger value="config" className="rounded-2xl px-10 font-black uppercase text-[10px] tracking-widest h-14 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">System Config</TabsTrigger>
           <TabsTrigger value="faults" className="rounded-2xl px-10 font-black uppercase text-[10px] tracking-widest h-14 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="personnel" className="space-y-8">
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black uppercase tracking-tight">Security Clearance Hub</h3>
              <Button onClick={() => { setSelectedUser(null); setUserForm({ role: 'counselor' }); setIsUserDialogOpen(true); }} className="h-14 px-8 rounded-2xl bg-primary text-primary-foreground font-black uppercase text-[10px] shadow-xl shadow-primary/20 hover:shadow-2xl transition-all"><UserPlus className="w-5 h-5 mr-3" /> Create Personnel</Button>
           </div>
           <Card className="rounded-[3rem] border-none shadow-2xl bg-card overflow-hidden">
              <Table>
                 <TableHeader className="bg-muted">
                    <TableRow className="border-none">
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Identity</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Role/Branch</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Terminal Username</TableHead>
                       <TableHead className="px-10 py-6 text-right"></TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {users.map(u => (
                      <TableRow key={u.id} className="hover:bg-muted/50 border-border/50 transition-colors">
                         <TableCell className="px-10 py-6">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs shadow-sm">{getInitials(u.name)}</div>
                               <div><p className="text-sm font-black text-foreground uppercase tracking-tight">{u.name}</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{u.email}</p></div>
                            </div>
                         </TableCell>
                         <TableCell className="px-10 py-6">
                            <div className="flex flex-col gap-2">
                               <Badge className="w-fit text-[9px] font-black uppercase bg-primary text-primary-foreground border-none px-3 py-1 rounded-lg shadow-sm">{u.role}</Badge>
                               <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{u.branch || 'Global Command'}</span>
                            </div>
                         </TableCell>
                         <TableCell className="px-10 py-6 text-sm font-mono font-bold text-foreground bg-muted/20">{u.username}</TableCell>
                         <TableCell className="px-10 py-6 text-right space-x-3">
                            <Button variant="ghost" size="icon" className="hover:bg-primary/10 text-primary rounded-xl" onClick={() => { setSelectedUser(u); setUserForm(u); setIsUserDialogOpen(true); }}><Edit className="w-5 h-5" /></Button>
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
              <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-10 flex items-center gap-3"><ShieldAlert className="w-5 h-5" /> Global Service Access Control</h4>
              <div className="grid md:grid-cols-2 gap-8">
                 <div className="flex items-center justify-between p-8 bg-muted/40 rounded-[2.5rem] border border-border/50">
                    <div><p className="text-sm font-black uppercase text-foreground tracking-tight">Enforce 2FA Protocol</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Multi-factor identity challenge on session init</p></div>
                    <Switch checked={config?.enforce2FA || false} onCheckedChange={(v) => updateGlobalConfig('enforce2FA', v)} />
                 </div>
                 <div className="flex items-center justify-between p-8 bg-muted/40 rounded-[2.5rem] border border-border/50">
                    <div><p className="text-sm font-black uppercase text-foreground tracking-tight">Operational Logging</p><p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Deep terminal audit telemetry capture</p></div>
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
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Severity</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Action Node</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Authorized By</TableHead>
                       <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest">Timestamp</TableHead>
                    </TableRow>
                 </TableHeader>
                 <TableBody>
                    {logs.map(log => (
                      <TableRow key={log.id} className="hover:bg-muted/50 border-border/50 transition-colors">
                         <TableCell className="px-10 py-6">
                            <Badge className={cn("text-[9px] font-black uppercase px-3 py-1 rounded-lg border-none", log.type === 'error' ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground')}>{log.type}</Badge>
                         </TableCell>
                         <TableCell className="px-10 py-6">
                            <div><p className="text-sm font-black text-foreground uppercase tracking-tight">{log.action}</p><p className="text-[10px] text-muted-foreground line-clamp-1 font-medium mt-1 uppercase tracking-widest">{log.details}</p></div>
                         </TableCell>
                         <TableCell className="px-10 py-6 text-[10px] font-black uppercase text-foreground bg-muted/10 tracking-widest">{log.performedByName}</TableCell>
                         <TableCell className="px-10 py-6 text-[10px] font-bold text-muted-foreground font-mono">{format(log.createdAt.toDate(), 'MMM d, HH:mm:ss')}</TableCell>
                      </TableRow>
                    ))}
                 </TableBody>
              </Table>
           </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
         <DialogContent className="rounded-[3rem] p-12 max-w-2xl shadow-2xl bg-card border-none">
            <DialogHeader className="mb-8">
               <DialogTitle className="text-2xl font-black uppercase tracking-tight text-foreground">{selectedUser ? 'Modify Personnel' : 'Initialize Personnel Node'}</DialogTitle>
            </DialogHeader>
            <div className="grid md:grid-cols-2 gap-8 py-8 border-y border-border/50 my-8">
               <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Full Identity Name</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} /></div>
               <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Role Assignment</Label>
                  <Select value={userForm.role} onValueChange={(v: any) => setUserForm({...userForm, role: v})}>
                     <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none"><SelectValue /></SelectTrigger>
                     <SelectContent>{['counselor', 'admin', 'finance', 'student', 'superadmin'].map(r => <SelectItem key={r} value={r}>{r.toUpperCase()}</SelectItem>)}</SelectContent>
                  </Select>
               </div>
               <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Terminal Username</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none font-mono" value={userForm.username} onChange={e => setUserForm({...userForm, username: e.target.value})} /></div>
               <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Terminal Password</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none font-mono" value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} /></div>
               <div className="space-y-2 md:col-span-2"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Authorized Email Address</Label><Input className="h-14 rounded-2xl bg-muted/30 border-none" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} /></div>
            </div>
            <DialogFooter><Button onClick={handleSaveUser} className="w-full h-16 bg-primary text-primary-foreground rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 hover:shadow-2xl transition-all">Synchronize Personnel Registry</Button></DialogFooter>
         </DialogContent>
      </Dialog>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
         <DialogContent className="rounded-[2.5rem] p-12 max-w-md text-center bg-card border-none shadow-2xl">
            <div className="mx-auto w-20 h-20 bg-destructive/10 text-destructive rounded-[2rem] flex items-center justify-center mb-8 shadow-inner"><ShieldX className="w-10 h-10" /></div>
            <h3 className="text-2xl font-black uppercase tracking-tight mb-4 text-foreground">Terminal Termination</h3>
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

// Dummy views for navigation consistency
function MyHubView() { return <div className="py-20 text-center italic text-muted-foreground uppercase font-black text-[10px] tracking-[0.4em] bg-muted/10 rounded-[3rem]">Authorized Student Hub Synchronizing...</div>; }
function StudentsHubView() { return <div className="py-20 text-center italic text-muted-foreground uppercase font-black text-[10px] tracking-[0.4em] bg-muted/10 rounded-[3rem]">Recruitment CRM Registry Loading...</div>; }
function POFView() { return <div className="py-20 text-center italic text-muted-foreground uppercase font-black text-[10px] tracking-[0.4em] bg-muted/10 rounded-[3rem]">Financial POF Telemetry Synchronizing...</div>; }
function FinanceHubView() { return <div className="py-20 text-center italic text-muted-foreground uppercase font-black text-[10px] tracking-[0.4em] bg-muted/10 rounded-[3rem]">Revenue Invoicing Node Initializing...</div>; }
function ReportsHubView() { return <div className="py-20 text-center italic text-muted-foreground uppercase font-black text-[10px] tracking-[0.4em] bg-muted/10 rounded-[3rem]">Intelligence Data Aggregating...</div>; }
function CounselorsHubView() { return <div className="py-20 text-center italic text-muted-foreground uppercase font-black text-[10px] tracking-[0.4em] bg-muted/10 rounded-[3rem]">Counselor Performance Matrix Loading...</div>; }