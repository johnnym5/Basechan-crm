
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
  getDocs,
  limit,
  setDoc,
  getDoc,
  arrayUnion
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { 
  Student, 
  POFRecord, 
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
  AppConfig
} from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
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
  AlertCircle,
  Menu,
  MessageSquare,
  ShieldCheck,
  FileCheck,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  Download,
  History,
  CreditCard,
  Target,
  FileSearch,
  BookOpen,
  Calendar,
  X,
  PlusCircle,
  Clock,
  ArrowUpRight,
  SearchCheck,
  Upload,
  Lock,
  Phone
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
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

const CHART_COLORS = ['#2563EB', '#F97316', '#84CC16', '#8B5CF6', '#EC4899', '#06B6D4'];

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
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotifications(data);
    });

    return () => { unsubscribeNotifications(); };
  }, [isAdmin]);

  const handleLogout = () => {
    signOut(auth);
  };

  const getHeaderTitle = () => {
    if (isStudent) return 'My Hub';
    switch (activeTab) {
      case 'overview': return 'Business Overview';
      case 'students': return 'Student Hub';
      case 'intelligence': return 'Intelligence Hub';
      case 'pof': return 'POF Tracker';
      case 'counselors': return 'Counselors Hub';
      case 'admin': return 'Admin Center';
      case 'settings': return 'Profile Configuration';
      default: return 'Authorized Portal';
    }
  };

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-[#F8FAFC] dark:bg-slate-950 font-display transition-colors duration-300">
      <header className="flex items-center justify-between bg-white dark:bg-slate-900 px-4 md:px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0 sticky top-0 z-10">
        <div className="flex items-center gap-2 md:gap-4">
          <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-64 bg-sidebar border-none">
              <SheetHeader className="p-6 text-left border-b border-white/5">
                <SheetTitle className="text-white uppercase font-black text-xs tracking-widest">Navigation Terminal</SheetTitle>
                <SheetDescription className="text-white/40 text-[10px] uppercase font-bold tracking-widest">Authorized Portals</SheetDescription>
              </SheetHeader>
              <NavContent onClose={() => setIsMobileNavOpen(false)} />
            </SheetContent>
          </Sheet>
          
          <h1 className="text-sm md:text-xl font-bold tracking-tight text-slate-800 dark:text-white uppercase truncate max-w-[150px] md:max-w-none">
            {getHeaderTitle()}
          </h1>
        </div>
        
        <div className="flex items-center gap-2 md:gap-4">
          <Button size="sm" className="hidden sm:flex bg-primary text-white text-[10px] font-bold uppercase tracking-widest px-6 h-10 rounded-lg">System Status</Button>
          
          <Popover>
            <PopoverTrigger asChild>
              <button className="h-10 w-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-primary relative transition-colors">
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl dark:bg-slate-900 dark:border-slate-800" align="end">
              <div className="p-4 bg-primary text-white">
                <h4 className="text-sm font-bold uppercase tracking-widest">Notification Hub</h4>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs italic">No new signals.</div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="p-4 border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <p className="text-xs font-bold dark:text-white">{notif.userName} joined portal.</p>
                      <div className="flex gap-2 mt-2">
                         <Button onClick={() => updateDoc(doc(db, "notifications", notif.id), { status: 'read' })} size="sm" variant="outline" className="text-[9px] h-7">Acknowledge</Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 p-1 rounded-full transition-colors">
                <div className="h-9 w-9 md:h-10 md:w-10 rounded-full bg-secondary flex items-center justify-center text-primary font-bold shadow-sm border border-white/20">
                  {getInitials(profile?.name || 'U')}
                </div>
                <div className="hidden lg:block text-left">
                   <p className="text-xs font-bold text-slate-900 dark:text-white leading-none mb-1">{profile?.name}</p>
                   <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{profile?.role}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl dark:bg-slate-900 dark:border-slate-800">
              <DropdownMenuItem onClick={() => setActiveTab('settings')}><Settings className="w-4 h-4 mr-2" /> Profile Configuration</DropdownMenuItem>
              {isAdmin && <DropdownMenuItem onClick={() => setActiveTab('admin')}><ShieldCheck className="w-4 h-4 mr-2" /> Security Clearance</DropdownMenuItem>}
              <DropdownMenuSeparator className="dark:bg-slate-800" />
              <DropdownMenuItem className="text-red-500" onClick={handleLogout}><LogOut className="w-4 h-4 mr-2" /> Terminate Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24 md:pb-8 p-4 md:p-6 bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto w-full">
          {activeTab === "overview" && (isStudent ? <MyHubView /> : <OverviewView />)}
          {activeTab === "students" && (isStudent ? <MyHubView /> : <StudentsHubView />)}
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
      city: { Lagos: 0, Wuse2: 0, Ibadan: 0, Owerri: 0 },
      dest: { UK: 0, Canada: 0, Australia: 0, USA: 0 },
      branch: { 'Head Office': 0, 'Benin City': 0, 'Lagos Office': 0, 'Abuja Office': 0 },
      medium: { Facebook: 0, Referral: 0, Whatsapp: 0, Email: 0, Organic: 0 },
      status: { 'Created': 0, 'Welcome Message': 0, 'Welcome Call': 0, 'Counselling Booked': 0, 'Counselling Done': 0, 'Converted': 0 },
      programs: { Msc: 0, Bsc: 0, Undergraduate: 0, PG: 0 },
      counselors: {} as Record<string, { name: string, converted: number, total: number }>
    };

    students.forEach(s => {
      if (s.city && s.city in counts.city) counts.city[s.city as keyof typeof counts.city]++;
      if (s.country === 'United Kingdom' || s.country === 'UK' || s.country === 'United Kingdom (UK)') counts.dest.UK++;
      else if (s.country === 'Canada') counts.dest.Canada++;
      else if (s.country === 'Australia') counts.dest.Australia++;
      else if (s.country === 'USA' || s.country === 'United States') counts.dest.USA++;

      if (s.branch && s.branch in counts.branch) counts.branch[s.branch as keyof typeof counts.branch]++;
      
      const medium = s.source as string;
      if (medium in counts.medium) counts.medium[medium as keyof typeof counts.medium]++;
      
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

  const marketPieData = useMemo(() => [
    { name: 'UK', value: metrics.dest.UK },
    { name: 'Canada', value: metrics.dest.Canada },
    { name: 'Australia', value: metrics.dest.Australia },
    { name: 'USA', value: metrics.dest.USA }
  ].filter(d => d.value > 0), [metrics]);

  const programBarData = useMemo(() => [
    { name: 'Msc', value: metrics.programs.Msc },
    { name: 'Bsc', value: metrics.programs.Bsc },
    { name: 'Undergrad', value: metrics.programs.Undergraduate },
    { name: 'PG', value: metrics.programs.PG }
  ], [metrics]);

  const counselorLeaderboard = useMemo(() => 
    Object.values(metrics.counselors)
      .sort((a, b) => b.converted - a.converted)
      .slice(0, 5), 
  [metrics]);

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
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
           <InsightCard 
             title="Geographic Hubs" 
             icon={<MapPin className="w-4 h-4 text-amber-500" />}
             data={[
               { label: 'Lagos', value: metrics.city.Lagos },
               { label: 'Wuse2', value: metrics.city.Wuse2 },
               { label: 'Ibadan', value: metrics.city.Ibadan },
               { label: 'Owerri', value: metrics.city.Owerri }
             ]}
           />
           <InsightCard 
             title="Intake Markets" 
             icon={<Globe className="w-4 h-4 text-sky-500" />}
             data={[
               { label: 'UK', value: metrics.dest.UK },
               { label: 'Canada', value: metrics.dest.Canada },
               { label: 'Australia', value: metrics.dest.Australia },
               { label: 'USA', value: metrics.dest.USA }
             ]}
           />
           <InsightCard 
             title="Branch Performance" 
             icon={<Building2 className="w-4 h-4 text-blue-500" />}
             data={[
               { label: 'Head Office', value: metrics.branch['Head Office'] },
               { label: 'Lagos', value: metrics.branch['Lagos Office'] },
               { label: 'Abuja', value: metrics.branch['Abuja Office'] },
               { label: 'Benin', value: metrics.branch['Benin City'] }
             ]}
           />
           <InsightCard 
             title="Marketing Channels" 
             icon={<Share2 className="w-4 h-4 text-purple-500" />}
             data={[
               { label: 'Referral', value: metrics.medium.Referral },
               { label: 'Whatsapp', value: metrics.medium.Whatsapp },
               { label: 'Facebook', value: metrics.medium.Facebook },
               { label: 'Organic', value: metrics.medium.Organic }
             ]}
           />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <Card className="lg:col-span-2 rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8">
           <div className="flex justify-between items-center mb-6 md:mb-8">
             <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest">Lead Generation Flow</h4>
             <TrendingUp className="w-4 h-4 text-emerald-500" />
           </div>
           <div className="h-[250px] md:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" className="dark:stroke-slate-800" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <RechartsTooltip />
                    <Area type="monotone" dataKey="leads" stroke="#2563EB" strokeWidth={3} fill="url(#colorLeads)" />
                    <defs>
                       <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </Card>

        <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8">
           <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-6 md:mb-8 uppercase tracking-widest">Conversion Funnel</h4>
           <StatusFunnel metrics={metrics.status} />
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Market Share Distribution</h4>
                <PieChartIcon className="w-4 h-4 text-primary" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={marketPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {marketPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {marketPieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}></div>
                    <span className="text-[9px] font-bold uppercase text-slate-500">{d.name}: {d.value}</span>
                  </div>
                ))}
              </div>
          </Card>

          <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Program Popularity</h4>
                <BarChart3 className="w-4 h-4 text-primary" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={programBarData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#2563EB" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </Card>

          <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Top Performing Advisors</h4>
                <Award className="w-4 h-4 text-secondary" />
              </div>
              <div className="space-y-4">
                {counselorLeaderboard.length === 0 ? (
                  <div className="py-12 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">No conversion data yet.</div>
                ) : (
                  counselorLeaderboard.map((c, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-[10px]">{idx + 1}</div>
                        <div>
                          <p className="text-[10px] font-black uppercase dark:text-white leading-none mb-1">{c.name}</p>
                          <p className="text-[8px] text-slate-400 font-bold">{c.total} Active Leads</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-emerald-500">{c.converted}</p>
                        <p className="text-[8px] text-slate-400 font-bold uppercase">Success</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
          </Card>
      </div>
    </div>
  );
}

function InsightCard({ title, icon, data }: { title: string, icon: React.ReactNode, data: any[] }) {
  return (
    <Card className="rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 md:p-6 shadow-sm hover:shadow-xl transition-all duration-300">
       <div className="flex items-center justify-between mb-3 md:mb-4 pb-3 md:pb-4 border-b border-slate-50 dark:border-slate-800">
          <div className="flex items-center gap-2">
             <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">{icon}</div>
             <h3 className="text-[10px] md:text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">{title}</h3>
          </div>
       </div>
       <div className="grid grid-cols-2 gap-y-3 md:gap-y-4">
          {data.map((item, i) => (
            <div key={i} className="space-y-1">
               <p className="text-[8px] md:text-[9px] text-slate-400 font-black uppercase tracking-tighter truncate">{item.label}</p>
               <span className="text-base md:text-lg font-black text-slate-900 dark:text-white">{item.value || 0}</span>
            </div>
          ))}
       </div>
    </Card>
  );
}

function StatusFunnel({ metrics }: { metrics: any }) {
  const stages = [
    { label: 'Leads', value: metrics['Created'], color: '#F97316' },
    { label: 'Counselling', value: metrics['Counselling Done'], color: '#84CC16' },
    { label: 'Converted', value: metrics['Converted'], color: '#059669' }
  ];
  const max = Math.max(...stages.map(s => s.value)) || 1;

  return (
    <div className="space-y-6 md:space-y-8">
       {stages.map((stage, i) => (
         <div key={stage.label} className="space-y-2">
            <div className="flex justify-between items-center px-1">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stage.label}</p>
               <p className="text-xs font-black dark:text-white">{stage.value}</p>
            </div>
            <div className="h-2 w-full bg-slate-50 dark:bg-slate-800 rounded-full overflow-hidden">
               <div className="h-full transition-all duration-1000" style={{ width: `${(stage.value / max) * 100}%`, backgroundColor: stage.color }}></div>
            </div>
         </div>
       ))}
    </div>
  );
}

function AdminCenterView() { 
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false);
  const { toast } = useToast();

  const [isSchoolDialogOpen, setIsSchoolDialogOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<Partial<PartnerSchool> | null>(null);

  useEffect(() => {
    onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))));
    onSnapshot(doc(db, "config", "meta_config"), (snap) => {
      if (snap.exists()) setConfig(snap.data() as AppConfig);
    });
  }, []);

  const metrics = useMemo(() => {
    const now = Date.now();
    return {
      total: users.length,
      online: users.filter(u => u.lastActive && (now - u.lastActive.toMillis()) < 300000).length,
      counselors: users.filter(u => u.role === 'counselor').length,
      students: users.filter(u => u.role === 'student').length
    };
  }, [users]);

  const filteredUsers = users.filter(u => {
    const matchesSearch = (u.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || (u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
    if (filterType === 'online') {
       const now = Date.now();
       const isOnline = u.lastActive && (now - u.lastActive.toMillis()) < 300000;
       return matchesSearch && isOnline;
    }
    if (filterType === 'counselor') return matchesSearch && u.role === 'counselor';
    if (filterType === 'student') return matchesSearch && u.role === 'student';
    return matchesSearch;
  });

  const handleSaveSchool = async () => {
    if (!editingSchool?.name) return;
    try {
      if (editingSchool.id) {
        await updateDoc(doc(db, "schools", editingSchool.id), { ...editingSchool, lastUpdated: Timestamp.now() });
        toast({ title: "Institutional Record Adjusted" });
      } else {
        await addDoc(collection(db, "schools"), {
          ...editingSchool,
          name: editingSchool.name || "",
          country: editingSchool.country || "",
          intakeStatus: editingSchool.intakeStatus || "Open",
          programmes: editingSchool.programmes || [],
          lastUpdated: Timestamp.now()
        });
        toast({ title: "New Institution Profiled" });
      }
      setIsSchoolDialogOpen(false);
    } catch (err: any) { toast({ variant: "destructive", title: "Save Failed", description: err.message }); }
  };

  const handleUpdateConfig = async (newConfig: Partial<AppConfig>) => {
    try {
      await setDoc(doc(db, "config", "meta_config"), { ...config, ...newConfig }, { merge: true });
      toast({ title: "System Configuration Synchronized" });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Config Update Failed", description: e.message });
    }
  };

  const handleTerminateUser = async (u: UserProfile) => {
    if (u.uid === auth.currentUser?.uid) {
      toast({ variant: "destructive", title: "Action Denied", description: "Self-termination restricted." });
      return;
    }
    if (!confirm(`Permanently terminate access for ${u.name || 'this user'}?`)) return;
    
    try {
      await deleteDoc(doc(db, "users", u.id));
      toast({ title: "Profile Purged", description: "Staff access revoked permanently." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Termination Failed", description: e.message });
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <Tabs defaultValue="staff" className="w-full">
        <TabsList className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-1 rounded-2xl h-14 w-full md:w-auto mb-8">
           <TabsTrigger value="staff" className="rounded-xl px-8 uppercase font-black text-[10px] tracking-widest h-12 data-[state=active]:bg-primary data-[state=active]:text-white">Personnel Command</TabsTrigger>
           <TabsTrigger value="institutional" className="rounded-xl px-8 uppercase font-black text-[10px] tracking-widest h-12 data-[state=active]:bg-primary data-[state=active]:text-white">Institutional Records</TabsTrigger>
           <TabsTrigger value="config" className="rounded-xl px-8 uppercase font-black text-[10px] tracking-widest h-12 data-[state=active]:bg-primary data-[state=active]:text-white">Global Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="staff" className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <button onClick={() => setFilterType('all')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'all' ? "border-primary shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
                <p className="text-[8px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Total Profiles</p>
                <p className="text-xl md:text-3xl font-black text-slate-900 dark:text-white">{metrics.total}</p>
            </button>
            <button onClick={() => setFilterType('online')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'online' ? "border-emerald-500 shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
                <p className="text-[8px] md:text-[10px] font-black uppercase text-emerald-500 tracking-widest mb-1">Active Portals</p>
                <div className="flex items-center gap-2">
                  <p className="text-xl md:text-3xl font-black text-slate-900 dark:text-white">{metrics.online}</p>
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                </div>
            </button>
            <button onClick={() => setFilterType('counselor')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'counselor' ? "border-blue-500 shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
                <p className="text-[8px] md:text-[10px] font-black uppercase text-blue-500 tracking-widest mb-1">Advisors</p>
                <p className="text-xl md:text-3xl font-black text-slate-900 dark:text-white">{metrics.counselors}</p>
            </button>
            <button onClick={() => setFilterType('student')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'student' ? "border-amber-500 shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
                <p className="text-[8px] md:text-[10px] font-black uppercase text-amber-500 tracking-widest mb-1">Students</p>
                <p className="text-xl md:text-3xl font-black text-slate-900 dark:text-white">{metrics.students}</p>
            </button>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 gap-4">
            <div className="relative w-full md:w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input placeholder="Search staff directory..." className="h-12 pl-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-none w-full" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
          </div>

          <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                  <TableHeader className="bg-slate-50 dark:bg-slate-800">
                    <TableRow>
                        <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400">Staff Profile</TableHead>
                        <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400">Security Clearance</TableHead>
                        <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400 hidden sm:table-cell">Status</TableHead>
                        <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map(u => {
                      const now = Date.now();
                      const isOnline = u.lastActive && (now - u.lastActive.toMillis()) < 300000;
                      return (
                        <TableRow key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                            <TableCell className="px-6 md:px-8 py-4 md:py-6">
                              <div className="flex items-center gap-3 md:gap-4">
                                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-xs text-primary shrink-0">{getInitials(u.name)}</div>
                                  <div className="overflow-hidden">
                                    <p className="text-xs md:text-sm font-black text-slate-900 dark:text-white leading-none mb-1 truncate">{u.name || "Unnamed"}</p>
                                    <p className="text-[9px] md:text-[10px] text-slate-400 font-bold truncate">{u.email}</p>
                                  </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-6 md:px-8 py-4 md:py-6">
                              <Select value={u.role || "user"} onValueChange={async (v: UserRole) => { await updateDoc(doc(db, "users", u.id), { role: v }); toast({ title: "Clearance Level Synchronized" }); }}>
                                  <SelectTrigger className="h-9 w-32 md:w-40 text-[9px] font-black uppercase border-none bg-slate-100 dark:bg-slate-800 rounded-lg dark:text-white"><SelectValue /></SelectTrigger>
                                  <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                                    <SelectItem value="superadmin">Super Admin</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="counselor">Counselor</SelectItem>
                                    <SelectItem value="finance">Finance</SelectItem>
                                    <SelectItem value="student">Student</SelectItem>
                                    <SelectItem value="user">Guest</SelectItem>
                                  </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="px-6 md:px-8 py-4 md:py-6 hidden sm:table-cell">
                              <div className="flex items-center gap-2">
                                  <div className={cn("w-2 h-2 rounded-full", isOnline ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300")}></div>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{isOnline ? 'Online' : 'Offline'}</span>
                              </div>
                            </TableCell>
                            <TableCell className="px-6 md:px-8 py-4 md:py-6 text-right space-x-1 md:space-x-2">
                              <Button variant="ghost" size="icon" onClick={() => { setEditingUser(u); setIsPermissionDialogOpen(true); }} className="text-slate-400 hover:text-primary rounded-xl transition-colors h-8 w-8"><ShieldCheck className="w-3.5 h-3.5" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => handleTerminateUser(u)} className="text-slate-400 hover:text-red-500 rounded-xl transition-colors h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button>
                            </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="institutional" className="space-y-12">
          <div className="flex justify-between items-center px-4">
            <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white">Authorized Registry</h3>
            <Button onClick={() => { setEditingSchool({ name: "", country: "", intakeStatus: "Open", programmes: [] }); setIsSchoolDialogOpen(true); }} className="h-10 px-6 rounded-xl bg-primary text-white font-black uppercase text-[9px] tracking-widest">Profile New Institution</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
             {schools.map(s => (
               <Card key={s.id} className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6 group hover:shadow-2xl transition-all">
                  <div className="flex justify-between items-start">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"><School className="text-primary w-5 h-5 md:w-6 md:h-6" /></div>
                        <div className="overflow-hidden"><h4 className="text-sm font-black uppercase text-slate-900 dark:text-white truncate">{s.name}</h4><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{s.country} | {s.intakeStatus}</p></div>
                     </div>
                     <div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => { setEditingSchool({...s}); setIsSchoolDialogOpen(true); }} className="text-slate-300 hover:text-primary h-8 w-8"><Edit className="w-3.5 h-3.5" /></Button><Button variant="ghost" size="icon" onClick={async () => { if(confirm("Purge record?")) { await deleteDoc(doc(db, "schools", s.id)); toast({ title: "Authorized Record Purged" }); } }} className="text-slate-300 hover:text-red-500 h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button></div>
                  </div>
                  <div className="space-y-4">
                     <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400"><span>Programmes</span><span>{s.programmes.length} catalogued</span></div>
                     <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                        {s.programmes.slice(0, 5).map((p, i) => (
                          <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center gap-2"><div className="overflow-hidden flex-1"><p className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">{p.name}</p><p className="text-[8px] text-slate-400 truncate">{p.tuition}</p></div><Badge className="text-[7px] py-0 px-1 bg-secondary text-primary border-none whitespace-nowrap">{p.status}</Badge></div>
                        ))}
                     </div>
                  </div>
               </Card>
             ))}
          </div>
        </TabsContent>

        <TabsContent value="config" className="space-y-12">
            <Card className="rounded-[2.5rem] bg-white dark:bg-slate-900 p-8 md:p-12 shadow-xl border-none">
                <div className="flex items-center gap-4 mb-10 border-b pb-6">
                    <div className="p-4 bg-primary/10 rounded-2xl"><Settings className="text-primary w-8 h-8" /></div>
                    <div>
                        <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">Global System Parameters</h3>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized agency configuration suite</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-8">
                        <div className="flex items-center justify-between"><h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Exchange Rate Index (NGN)</h4><Button variant="ghost" size="sm" onClick={() => handleUpdateConfig({ exchangeRates: config?.exchangeRates || { GBP: 1, USD: 1, EUR: 1, CAD: 1 } })} className="text-[9px] font-black uppercase tracking-widest"><History className="w-3 h-3 mr-1" /> Re-sync rates</Button></div>
                        <div className="space-y-4">
                            {['GBP', 'USD', 'EUR', 'CAD'].map((curr) => (
                                <div key={curr} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center font-black text-xs text-slate-500 shadow-sm">{curr}</div>
                                        <span className="text-[10px] font-black uppercase dark:text-white">Official Market Rate</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-slate-400">₦</span>
                                        <Input 
                                            className="w-32 h-10 bg-white dark:bg-slate-900 font-black text-xs border-none"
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
                    
                    <div className="space-y-8">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Service Access Control</h4>
                        <div className="space-y-4">
                            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border space-y-4">
                                <div className="flex items-center justify-between">
                                  <Label className="text-[10px] font-black uppercase dark:text-white">Enforce 2FA Protocol</Label>
                                  <Switch 
                                    checked={!!config?.enforce2FA} 
                                    onCheckedChange={(v) => handleUpdateConfig({ enforce2FA: v })}
                                  />
                                </div>
                                <div className="flex items-center justify-between">
                                  <Label className="text-[10px] font-black uppercase dark:text-white">Operational Logging</Label>
                                  <Switch 
                                    checked={!!config?.operationalLogging} 
                                    onCheckedChange={(v) => handleUpdateConfig({ operationalLogging: v })}
                                  />
                                </div>
                                <div className="flex items-center justify-between">
                                  <Label className="text-[10px] font-black uppercase dark:text-white">Automatic Lead Assignment</Label>
                                  <Switch 
                                    checked={!!config?.autoLeadAssignment} 
                                    onCheckedChange={(v) => handleUpdateConfig({ autoLeadAssignment: v })}
                                  />
                                </div>
                            </div>
                            <div className="p-8 rounded-2xl bg-primary text-white space-y-4 shadow-xl shadow-primary/20">
                                <h5 className="text-[10px] font-black uppercase tracking-widest opacity-60">System Health Node</h5>
                                <div className="flex items-center gap-3"><Activity className="w-5 h-5" /><span className="text-xl font-black">STABLE</span></div>
                                <p className="text-[10px] font-bold opacity-60 leading-relaxed uppercase">All terminal nodes responding. Cross-region data synchronization operational.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isPermissionDialogOpen} onOpenChange={setIsPermissionDialogOpen}>
          <DialogContent className="max-w-xl rounded-[2rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
             <DialogHeader>
                <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">Security Clearance</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Personnel authorization for {editingUser?.name}</DialogDescription>
             </DialogHeader>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-6 md:py-8">
                <div className="space-y-4 col-span-2 pb-4 border-b">
                   <h4 className="text-[10px] font-black uppercase text-primary tracking-[0.2em]">Credential Control</h4>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label className="text-[8px] font-black uppercase">Identity Name</Label>
                        <Input className="h-10 text-xs" value={editingUser?.name || ""} onChange={async e => { if(!editingUser) return; const newU = {...editingUser, name: e.target.value}; setEditingUser(newU); await updateDoc(doc(db, "users", editingUser.id), { name: e.target.value }); }} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[8px] font-black uppercase">Username</Label>
                        <Input className="h-10 text-xs" value={editingUser?.username || ""} onChange={async e => { if(!editingUser) return; const v = e.target.value.replace(/\s/g, "").toLowerCase(); setEditingUser({...editingUser, username: v}); await updateDoc(doc(db, "users", editingUser.id), { username: v }); }} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[8px] font-black uppercase">Contact Email</Label>
                        <Input className="h-10 text-xs" value={editingUser?.email || ""} onChange={async e => { if(!editingUser) return; setEditingUser({...editingUser, email: e.target.value}); await updateDoc(doc(db, "users", editingUser.id), { email: e.target.value }); }} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[8px] font-black uppercase">Contact Phone</Label>
                        <Input className="h-10 text-xs" value={editingUser?.phoneNumber || ""} onChange={async e => { if(!editingUser) return; setEditingUser({...editingUser, phoneNumber: e.target.value}); await updateDoc(doc(db, "users", editingUser.id), { phoneNumber: e.target.value }); }} />
                      </div>
                      <div className="space-y-1 col-span-2">
                        <Label className="text-[8px] font-black uppercase flex items-center gap-2"><Lock className="w-2 h-2" /> Terminal Password</Label>
                        <Input className="h-10 text-xs font-mono" value={editingUser?.password || ""} onChange={async e => { if(!editingUser) return; setEditingUser({...editingUser, password: e.target.value}); await updateDoc(doc(db, "users", editingUser.id), { password: e.target.value }); }} />
                      </div>
                   </div>
                </div>

                <div className="col-span-2 space-y-4 pt-4">
                  <h4 className="text-[10px] font-black uppercase text-primary tracking-[0.2em]">Module Authorization</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {['showCRM', 'showPOF', 'showAnalytics', 'canAdd', 'canEdit', 'canDelete', 'canViewAllData'].map((perm) => (
                      <div key={perm} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                        <Label className="text-[8px] font-black uppercase tracking-widest dark:text-white">{perm.replace(/([A-Z])/g, ' $1')}</Label>
                        <Switch checked={!!(editingUser?.permissions as any)?.[perm]} onCheckedChange={async (checked) => { 
                          const newPerms = { ...editingUser?.permissions, [perm]: checked }; 
                          await updateDoc(doc(db, "users", editingUser!.id), { permissions: newPerms }); 
                          setEditingUser({ ...editingUser!, permissions: newPerms as UserPermissions }); 
                          toast({ title: "Authorization Synchronized" }); 
                        }} />
                      </div>
                    ))}
                  </div>
                </div>
             </div>
             
             <Button onClick={() => setIsPermissionDialogOpen(false)} className="w-full h-14 bg-primary rounded-2xl font-black uppercase tracking-widest text-[10px]">Close Terminal</Button>
          </DialogContent>
      </Dialog>

      <Dialog open={isSchoolDialogOpen} onOpenChange={setIsSchoolDialogOpen}>
         <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader><DialogTitle className="text-xl md:text-2xl font-black uppercase dark:text-white">{editingSchool?.id ? 'Adjust Institution' : 'Configure Institution'}</DialogTitle></DialogHeader>
            <div className="space-y-6 py-6"><div className="grid grid-cols-2 gap-6"><div className="space-y-2"><Label className="text-[10px] font-black uppercase">Institutional Name</Label><Input className="h-12" value={editingSchool?.name || ""} onChange={e => setEditingSchool({...editingSchool!, name: e.target.value})} /></div><div className="space-y-2"><Label className="text-[10px] font-black uppercase">Operational Region</Label><Input className="h-12" value={editingSchool?.country || ""} onChange={e => setEditingSchool({...editingSchool!, country: e.target.value})} /></div></div><div className="space-y-2"><Label className="text-[10px] font-black uppercase">Intake Protocol</Label><Select value={editingSchool?.intakeStatus || "Open"} onValueChange={(v: any) => setEditingSchool({...editingSchool!, intakeStatus: v})}><SelectTrigger className="h-12"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Open">Accepting</SelectItem><SelectItem value="Closed">Not Accepting</SelectItem><SelectItem value="Limited">Limited Intake</SelectItem></SelectContent></Select></div><div className="space-y-4"><div className="flex justify-between items-center border-b pb-2"><h4 className="text-[10px] font-black uppercase text-primary">Academic Catalog</h4><Button variant="ghost" size="sm" onClick={() => setEditingSchool({...editingSchool!, programmes: [...(editingSchool!.programmes || []), { name: "New Entry", status: "Available", requirement: "", tuition: "" }]})} className="text-[10px] font-black uppercase"><Plus className="w-3 h-3 mr-1" /> Add Entry</Button></div><div className="space-y-4">{editingSchool?.programmes?.map((p, idx) => (<div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 space-y-4 relative group/p"><Button variant="ghost" size="icon" onClick={() => { const newList = [...editingSchool.programmes!]; newList.splice(idx, 1); setEditingSchool({...editingSchool, programmes: newList}); }} className="absolute top-2 right-2 text-red-500 rounded-lg h-8 w-8"><X className="w-4 h-4" /></Button><div className="grid grid-cols-2 gap-4"><div className="space-y-1"><Label className="text-[8px] font-black uppercase">Title</Label><Input className="h-9 text-xs" value={p.name} onChange={e => { const newList = [...editingSchool.programmes!]; newList[idx].name = e.target.value; setEditingSchool({...editingSchool, programmes: newList}); }} /></div><div className="space-y-1"><Label className="text-[8px] font-black uppercase">Status</Label><Select value={p.status} onValueChange={(v: any) => { const newList = [...editingSchool.programmes!]; newList[idx].status = v; setEditingSchool({...editingSchool, programmes: newList}); }}><SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Available">Available</SelectItem><SelectItem value="Unavailable">Unavailable</SelectItem></SelectContent></Select></div></div><div className="grid grid-cols-2 gap-4"><div className="space-y-1"><Label className="text-[8px] font-black uppercase">Requirement</Label><Input className="h-9 text-xs" value={p.requirement} onChange={e => { const newList = [...editingSchool.programmes!]; newList[idx].requirement = e.target.value; setEditingSchool({...editingSchool, programmes: newList}); }} /></div><div className="space-y-1"><Label className="text-[8px] font-black uppercase">Tuition</Label><Input className="h-9 text-xs" value={p.tuition} onChange={e => { const newList = [...editingSchool.programmes!]; newList[idx].tuition = e.target.value; setEditingSchool({...editingSchool, programmes: newList}); }} /></div></div></div>))}</div></div></div>
            <DialogFooter><Button onClick={handleSaveSchool} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px]">Synchronize Records</Button></DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}

function IntelligenceHubView() {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDocumentScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzing(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUri = event.target?.result as string;
      try {
        const analysis = await analyzeBankStatement({ documentDataUri: dataUri });
        setResult(analysis);
        setAnalyzing(false);
      } catch (err: any) {
        toast({ variant: "destructive", title: "Intelligence Failure", description: err.message });
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[2rem] md:rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden text-center md:text-left flex flex-col md:flex-row items-center gap-10">
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="relative z-10 flex-1 space-y-6">
          <div className="flex items-center gap-4 justify-center md:justify-start">
             <div className="p-4 bg-primary rounded-3xl shadow-2xl shadow-primary/30"><SearchCheck className="w-8 h-8 md:w-10 md:h-10 text-white" /></div>
             <div>
                <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Dossier Intelligence</h2>
                <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-widest italic">AI-powered document verification & audit</p>
             </div>
          </div>
          <p className="text-slate-500 text-sm md:text-base max-w-xl font-medium leading-relaxed">Scan student dossiers (CVs, Degrees, Transcripts) to verify authenticity, check expiration dates, and extract placement intelligence automatically.</p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
             <Button onClick={() => fileInputRef.current?.click()} size="lg" className="h-14 px-10 rounded-2xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-primary/20 hover:-translate-y-1 transition-transform">
                <Upload className="w-5 h-5 mr-3" /> Initialize Dossier Scan
             </Button>
             <input type="file" ref={fileInputRef} onChange={handleDocumentScan} className="hidden" accept="image/*,.pdf,.doc,.docx" />
          </div>
        </div>
        <div className="w-full md:w-72 h-72 rounded-[3rem] bg-slate-50 dark:bg-slate-800 border-4 border-white dark:border-slate-700 shadow-2xl flex items-center justify-center relative overflow-hidden group">
           <FileCheck className="w-24 h-24 text-slate-200 dark:text-slate-700 group-hover:scale-110 transition-transform" />
           <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-white/20">
              <div className="flex justify-between items-center">
                 <p className="text-[9px] font-black uppercase text-slate-400">Scan Status</p>
                 <Badge className="bg-emerald-500 h-2 w-2 rounded-full p-0" />
              </div>
              <p className="text-[11px] font-black dark:text-white uppercase mt-1">Ready for Audit</p>
           </div>
        </div>
      </section>

      {analyzing && (
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-slate-900 p-12 text-center space-y-6">
           <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto" />
           <div className="space-y-2">
             <h4 className="text-xl font-black uppercase tracking-tight dark:text-white">Analyzing Dossier...</h4>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Running deep-intake document extraction</p>
           </div>
        </Card>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-8 duration-700">
           <Card className="lg:col-span-2 rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 md:p-10 space-y-10">
              <div className="flex justify-between items-center border-b pb-6">
                 <div>
                    <h4 className="text-xl font-black uppercase tracking-tight dark:text-white">Audit Intelligence</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Extracted parameters from system entry</p>
                 </div>
                 <Badge className="h-10 px-6 rounded-xl bg-primary/10 text-primary border-none text-[10px] font-black uppercase">Confidence: {Math.round(result.confidence * 100)}%</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {Object.entries(result.extractedData).map(([key, val]: [string, any]) => (
                    <div key={key} className="p-6 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                       <p className="text-[9px] font-black uppercase text-slate-400 mb-1">{key.replace(/_/g, ' ')}</p>
                       <p className="text-sm font-black dark:text-white">{String(val)}</p>
                    </div>
                 ))}
              </div>

              <div className="p-8 rounded-[2rem] bg-slate-950 text-white relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-10"><Activity className="w-24 h-24" /></div>
                 <h5 className="text-[10px] font-black uppercase tracking-widest text-primary mb-4">Intelligence Summary</h5>
                 <p className="text-sm md:text-base font-medium leading-relaxed italic">"{result.summary}"</p>
              </div>
           </Card>

           <div className="space-y-8">
              <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 space-y-6">
                 <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Dossier Validity</h4>
                 <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
                       <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                       <div>
                          <p className="text-xs font-black text-emerald-900 dark:text-emerald-400 uppercase">Authorized Entry</p>
                          <p className="text-[10px] text-emerald-700/60 font-bold uppercase">Format Synchronized</p>
                       </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
                       <p className="text-[9px] font-black uppercase text-amber-700 mb-1">Audit Note</p>
                       <p className="text-[10px] font-medium text-amber-800 leading-relaxed">Document identified as high-priority academic asset. Transition to placement review suggested.</p>
                    </div>
                 </div>
              </Card>

              <Button onClick={() => setResult(null)} variant="outline" className="w-full h-14 rounded-2xl border-2 uppercase font-black text-[10px] tracking-widest dark:border-slate-800 dark:text-white">Flush Audit Memory</Button>
           </div>
        </div>
      )}
    </div>
  );
}

function CounselorsHubView() {
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [activeCounselor, setActiveCounselor] = useState<UserProfile | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const unsubC = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    const unsubS = onSnapshot(collection(db, "students"), (snap) => setAllStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived)));
    return () => { unsubC(); unsubS(); };
  }, []);

  const handleDeassign = async (studentId: string) => { await updateDoc(doc(db, "students", studentId), { counselorId: "", counselorName: "" }); toast({ title: "Portfolio Adjusted" }); };
  const handleAssign = async (studentId: string, counselor: UserProfile) => { await updateDoc(doc(db, "students", studentId), { counselorId: counselor.uid, counselorName: counselor.name }); toast({ title: "Assignment Successful" }); setIsAssignDialogOpen(false); };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {counselors.map(c => {
            const assignedLeads = allStudents.filter(s => s.counselorId === c.uid);
            const conversionRate = assignedLeads.length > 0 ? Math.round((assignedLeads.filter(s => s.status === 'Converted').length / assignedLeads.length) * 100) : 0;
            return (
              <Card key={c.id} className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden group hover:shadow-2xl transition-all duration-500">
                 <div className="p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-lg md:text-xl shadow-inner">{getInitials(c.name)}</div>
                      <div>
                        <h4 className="text-base md:text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none mb-1">{c.name}</h4>
                        <p className="text-[10px] font-black text-sidebar-foreground/40 uppercase tracking-widest">Counselor Portfolio</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center md:text-left">
                        <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Active Leads</p>
                        <span className="text-lg md:text-xl font-black text-slate-900 dark:text-white">{assignedLeads.length}</span>
                      </div>
                      <div className="p-3 md:p-4 rounded-2xl bg-primary/5 border border-primary/10 text-center md:text-left">
                        <p className="text-[9px] font-black uppercase text-primary mb-1">Conv. Rate</p>
                        <span className="text-lg md:text-xl font-black text-primary">{conversionRate}%</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="flex-1 h-12 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest dark:text-white">Manage <ChevronDown className="ml-1 w-3 h-3" /></Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-72 p-0 rounded-2xl overflow-hidden shadow-2xl dark:bg-slate-900 dark:border-slate-800" align="start">
                          <div className="bg-primary p-4 text-white"><h5 className="text-[10px] font-black uppercase">Portfolio: {c.name}</h5></div>
                          <ScrollArea className="max-h-64">
                            {assignedLeads.length === 0 ? (
                              <div className="p-6 text-center text-slate-400 text-[10px] italic">No active leads.</div>
                            ) : (
                              assignedLeads.map(s => (
                                <div key={s.id} className="p-4 border-b dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex justify-between items-center">
                                  <div className="overflow-hidden flex-1 mr-2">
                                    <p className="text-xs font-black dark:text-white truncate">{s.name}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase truncate">{s.university || 'No Target'}</p>
                                  </div>
                                  <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setIsDetailOpen(true); }} className="h-8 w-8 rounded-lg"><Eye className="w-3 h-3" /></Button>
                                    <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setIsEditOpen(true); }} className="h-8 w-8 rounded-lg text-primary"><Edit className="w-3 h-3" /></Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDeassign(s.id)} className="h-8 w-8 rounded-lg text-red-500"><X className="w-3 h-3" /></Button>
                                  </div>
                                </div>
                              ))
                            )}
                          </ScrollArea>
                        </PopoverContent>
                      </Popover>
                      <Button onClick={() => { setActiveCounselor(c); setIsAssignDialogOpen(true); }} size="icon" className="h-12 w-12 rounded-xl bg-slate-950 dark:bg-slate-800 text-white shrink-0"><UserPlus className="w-5 h-5" /></Button>
                    </div>
                 </div>
              </Card>
            );
          })}
       </div>

       <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
          <DialogContent className="max-w-md rounded-[2rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
             <DialogHeader><DialogTitle className="text-xl font-black uppercase dark:text-white">Portfolio Assignment</DialogTitle></DialogHeader>
             <ScrollArea className="max-h-96 mt-4">
                <div className="space-y-2">
                   {allStudents.filter(s => !s.counselorId).length === 0 ? (
                      <p className="text-center py-8 text-xs italic text-slate-400 uppercase font-bold">No unassigned students.</p>
                   ) : (
                      allStudents.filter(s => !s.counselorId).map(s => (
                         <div key={s.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 flex justify-between items-center gap-4">
                            <div className="overflow-hidden flex-1">
                               <p className="text-xs font-black dark:text-white truncate">{s.name}</p>
                               <p className="text-[10px] text-slate-400 truncate">{s.email}</p>
                            </div>
                            <Button onClick={() => handleAssign(s.id, activeCounselor!)} size="sm" className="h-8 rounded-lg text-[9px] font-black uppercase">Assign</Button>
                         </div>
                      ))
                   )}
                </div>
             </ScrollArea>
          </DialogContent>
       </Dialog>
       
       <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
             <DialogHeader><DialogTitle className="text-xl md:text-2xl font-black uppercase dark:text-white">Dossier Audit</DialogTitle></DialogHeader>
             {selectedStudent && <StudentDossierContent student={selectedStudent} />}
             <DialogFooter><Button onClick={() => setIsDetailOpen(false)} className="w-full h-12 rounded-xl bg-slate-950 dark:bg-white dark:text-slate-950 font-black uppercase text-[10px]">Close Audit</Button></DialogFooter>
          </DialogContent>
       </Dialog>
       
       <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
             <DialogHeader><DialogTitle className="text-xl md:text-2xl font-black uppercase dark:text-white">Modify Entry</DialogTitle></DialogHeader>
             {selectedStudent && <StudentEditContent student={selectedStudent} onSave={() => { setIsEditOpen(false); setSelectedStudent(null); }} />}
          </DialogContent>
       </Dialog>
    </div>
  );
}

function StudentsHubView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const { profile, isAdmin } = useAuth();
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatStudent, setActiveChatStudent] = useState<Student | null>(null);

  useEffect(() => {
    const q = isAdmin ? query(collection(db, "students")) : query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    const unsubS = onSnapshot(q, (snapshot) => setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]));
    onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    onSnapshot(query(collection(db, "users"), where("role", "==", "student")), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
    onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))));
  }, [isAdmin, profile]);

  const filtered = students.filter(s => !s.isArchived && (
    (s.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (s.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.country || "").toLowerCase().includes(searchTerm.toLowerCase())
  ));

  const [formStudent, setFormStudent] = useState<Partial<Student>>({
    name: "",
    email: "",
    country: "",
    status: "Created",
    source: "Organic",
    program: "Msc",
    university: "",
    course: "",
    sponsorship: "Self-funded",
    linkedUserId: "",
    documentsStatus: {
      degreeCertificate: false,
      academicTranscripts: false,
      cv: false,
      englishTest: false,
      passportDataPage: false,
      academicReferenceLetter: false,
      professionalReferenceLetter: false,
      marriageCertificate: false
    }
  });

  const selectedSchoolObj = schools.find(s => s.name === formStudent.university);

  const handleSaveStudent = async () => {
    if (!formStudent.name || !formStudent.email) return;
    try {
      const counselor = counselors.find(c => c.uid === formStudent.counselorId);
      const dataToSave = { 
        ...formStudent, 
        lastContacted: Timestamp.now(), 
        counselorName: counselor?.name || profile?.name || "System",
        isArchived: false 
      };
      if (selectedStudent) { 
        await updateDoc(doc(db, "students", selectedStudent.id), dataToSave); 
        toast({ title: "Authorized Portfolio Updated" }); 
      } else { 
        await addDoc(collection(db, "students"), { 
          ...dataToSave, 
          counselorId: formStudent.counselorId || profile?.uid || "unassigned" 
        }); 
        toast({ title: "New Entry Created" }); 
      }
      setIsEditOpen(false); 
      setIsAddOpen(false);
    } catch (e: any) { toast({ variant: "destructive", title: "Save Failed", description: e.message }); }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6 animate-in slide-in-from-bottom-2 duration-500 overflow-hidden relative">
      <div className={cn("flex-1 space-y-6 overflow-y-auto pr-2 pb-8 w-full", (isChatOpen && window.innerWidth < 1024) ? "hidden" : "block")}>
        <div className="flex flex-col md:flex-row gap-4 sticky top-0 bg-background dark:bg-slate-950 z-10 py-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search recruitment portfolio..." className="h-12 pl-12 rounded-xl bg-white dark:bg-slate-900 shadow-sm w-full" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button onClick={() => { setFormStudent({ name: "", email: "", status: "Created", program: "Msc", sponsorship: "Self-funded", university: "", course: "", linkedUserId: "" }); setIsAddOpen(true); }} className="h-12 rounded-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-xl"><Plus className="w-4 h-4 mr-2" /> New Student Profile</Button>
            <Button variant="outline" onClick={() => {
              const headers = ["Name", "Email", "Status", "Program", "Sponsorship", "Country", "University", "Course", "Counselor"];
              const rows = students.map(s => [s.name, s.email, s.status, s.program, s.sponsorship, s.country, s.university, s.course, s.counselorName]);
              const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
              const link = document.createElement("a");
              link.setAttribute("href", encodeURI(csvContent));
              link.setAttribute("download", "student_recruitment_data.csv");
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              toast({ title: "Recruitment Data Exported" });
            }} className="h-12 rounded-xl border-slate-200 uppercase font-black text-[10px] tracking-widest hidden md:flex"><Download className="w-4 h-4 mr-2" /> Export</Button>
          </div>
        </div>
        <Card className="rounded-[1.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-800">
                <TableRow>
                  <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400">Student Identity</TableHead>
                  <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400 hidden sm:table-cell">Authorized Pathway</TableHead>
                  <TableHead className="px-6 md:px-8 py-4 md:py-5 text-[10px] font-black uppercase text-slate-400 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(s => (
                  <TableRow key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <TableCell className="px-6 md:px-8 py-4 md:py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-secondary/10 text-primary flex items-center justify-center font-black text-xs shrink-0">{getInitials(s.name)}</div>
                        <div className="overflow-hidden">
                          <p className="text-xs md:text-sm font-black text-slate-900 dark:text-white truncate">{s.name}</p>
                          <p className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase truncate">{s.email}</p>
                          <Badge className="mt-1 text-[7px] py-0 uppercase bg-secondary/10 text-primary border-none">{s.status}</Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 md:px-8 py-4 md:py-6 hidden sm:table-cell">
                      <p className="text-xs font-black dark:text-white truncate max-w-[150px]">{s.university || 'Target Pending'}</p>
                      <p className="text-[10px] font-medium text-slate-400 uppercase truncate max-w-[150px]">{s.course || 'Course Selection...'}</p>
                    </TableCell>
                    <TableCell className="px-6 md:px-8 py-4 md:py-6 text-right space-x-1 md:space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => { setActiveChatStudent(s); setIsChatOpen(true); }} className="text-slate-400 hover:text-primary h-8 w-8"><MessageSquare className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setFormStudent({...s as any}); setIsEditOpen(true); }} className="text-slate-400 hover:text-primary h-8 w-8"><Edit className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" onClick={async () => { if(confirm("Archive entry?")) { await updateDoc(doc(db, "students", s.id), { isArchived: true }); toast({ title: "Entry Archived" }); } }} className="text-slate-400 hover:text-red-500 h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {isChatOpen && activeChatStudent && (
        <div className="fixed lg:relative inset-0 lg:inset-auto z-50 lg:z-0 lg:w-[450px] bg-white dark:bg-slate-900 lg:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border dark:border-slate-800 animate-in slide-in-from-right-8">
          <ChatPanel student={activeChatStudent} onClose={() => setIsChatOpen(false)} />
        </div>
      )}

      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { if(!v) { setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null); } }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
          <DialogHeader>
             <DialogTitle className="text-xl md:text-2xl font-black uppercase dark:text-white">{isEditOpen ? 'Dossier Command Center' : 'Initialize Entry'}</DialogTitle>
             <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recruitment Pathway Synchronization</DialogDescription>
          </DialogHeader>
          {isEditOpen && selectedStudent ? (
             <StudentEditContent student={selectedStudent} onSave={() => { setIsEditOpen(false); setSelectedStudent(null); }} />
          ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 py-6">
               <div className="space-y-6">
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Legal Name</Label><Input className="h-12" value={formStudent.name || ""} onChange={e => setFormStudent({...formStudent, name: e.target.value})} /></div>
                 <div className="space-y-2"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input className="h-12" value={formStudent.email || ""} onChange={e => setFormStudent({...formStudent, email: e.target.value})} /></div>
                 <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase">Linked User Account</Label>
                   <Select value={formStudent.linkedUserId || "unlinked"} onValueChange={(v) => { 
                     const u = users.find(x => x.uid === v); 
                     setFormStudent({ 
                       ...formStudent, 
                       linkedUserId: v === "unlinked" ? "" : v, 
                       name: (v !== "unlinked" && !formStudent.name) ? (u?.name || "") : formStudent.name, 
                       email: (v !== "unlinked" && !formStudent.email) ? (u?.email || "") : formStudent.email 
                     }); 
                   }}>
                     <SelectTrigger className="h-12"><SelectValue placeholder="Link user account..." /></SelectTrigger>
                     <SelectContent><SelectItem value="unlinked">No Linked Account</SelectItem>{users.map(u => (<SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>))}</SelectContent>
                   </Select>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase">Program</Label>
                     <Select value={formStudent.program || "Msc"} onValueChange={(v: AcademicProgram) => setFormStudent({...formStudent, program: v})}>
                       <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                       <SelectContent>
                         <SelectItem value="Msc">Msc</SelectItem>
                         <SelectItem value="Bsc">Bsc</SelectItem>
                         <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                         <SelectItem value="PG">PG</SelectItem>
                       </SelectContent>
                     </Select>
                   </div>
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase">Status</Label>
                     <Select value={formStudent.status || "Created"} onValueChange={(v: StudentStatus) => setFormStudent({...formStudent, status: v})}>
                       <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                       <SelectContent>{['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                     </Select>
                   </div>
                 </div>
               </div>
               <div className="space-y-6">
                 <h5 className="text-[10px] font-black uppercase text-primary mb-4 border-b pb-2">Operational Intelligence</h5>
                 <div className="space-y-4">
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase">Target Institution</Label>
                     <Select value={formStudent.university || ""} onValueChange={v => setFormStudent({...formStudent, university: v, course: ""})}>
                       <SelectTrigger className="h-12"><SelectValue placeholder="Identify Target School" /></SelectTrigger>
                       <SelectContent>{schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
                     </Select>
                   </div>
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase">Target Programme</Label>
                     <Select disabled={!formStudent.university} value={formStudent.course || ""} onValueChange={v => setFormStudent({...formStudent, course: v})}>
                       <SelectTrigger className="h-12"><SelectValue placeholder={formStudent.university ? "Select Programme" : "Select Institution First"} /></SelectTrigger>
                       <SelectContent>
                         {selectedSchoolObj?.programmes.map((p, idx) => (
                           <SelectItem key={idx} value={p.name}>{p.name}</SelectItem>
                         ))}
                       </SelectContent>
                     </Select>
                   </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase">Sponsorship</Label>
                     <Select value={formStudent.sponsorship || "Self-funded"} onValueChange={(v: SponsorshipType) => setFormStudent({...formStudent, sponsorship: v})}>
                       <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                       <SelectContent>
                         <SelectItem value="Self-funded">Self-funded</SelectItem>
                         <SelectItem value="Sponsorship">Sponsorship</SelectItem>
                         <SelectItem value="Parents/Relative">Parents/Relative</SelectItem>
                       </SelectContent>
                     </Select>
                   </div>
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase">Branch</Label>
                     <Select value={formStudent.branch || "Head Office"} onValueChange={(v) => setFormStudent({...formStudent, branch: v})}>
                       <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                       <SelectContent>{['Head Office', 'Lagos Office', 'Abuja Office', 'Benin City'].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                     </Select>
                   </div>
                 </div>
                 <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase">Admissions Advisor</Label>
                   <Select value={formStudent.counselorId || ""} onValueChange={(v) => setFormStudent({...formStudent, counselorId: v})}>
                     <SelectTrigger className="h-12"><SelectValue placeholder="Identify Staff Portfolio" /></SelectTrigger>
                     <SelectContent>{counselors.map(c => <SelectItem key={c.uid} value={c.uid}>{c.name}</SelectItem>)}</SelectContent>
                   </Select>
                 </div>
                 <Button onClick={handleSaveStudent} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase text-[10px] shadow-xl shadow-primary/20 mt-4">Initialize Dossier</Button>
               </div>
             </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StudentEditContent({ student, onSave }: { student: Student, onSave: () => void }) {
  const [form, setForm] = useState<Student>(student);
  const [activeSubTab, setActiveSubTab] = useState("dossier");
  const [timelineMsg, setTimelineMsg] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentTitle, setPaymentTitle] = useState("");
  const { profile } = useAuth();
  const { toast } = useToast();
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool))));
    onSnapshot(query(collection(db, "users"), where("role", "==", "student")), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
  }, []);

  const selectedSchoolObj = schools.find(s => s.name === form.university);

  const handleUpdate = async () => {
    await updateDoc(doc(db, "students", student.id), { ...form, lastContacted: Timestamp.now() });
    toast({ title: "Authorized Record Updated" });
    onSave();
  };

  const addTimeline = async () => {
    if(!timelineMsg) return;
    const log: InteractionLog = { type: 'Note', content: timelineMsg, staffName: profile?.name || 'Staff', createdAt: Timestamp.now() };
    await updateDoc(doc(db, "students", student.id), { timeline: arrayUnion(log) });
    setForm({ ...form, timeline: [...(form.timeline || []), log] });
    setTimelineMsg("");
    toast({ title: "Interaction Logged" });
  };

  const addPayment = async () => {
    if(!paymentTitle || !paymentAmount) return;
    const p: PaymentMilestone = { title: paymentTitle, amount: Number(paymentAmount), status: 'Pending', date: Timestamp.now() };
    await updateDoc(doc(db, "students", student.id), { payments: arrayUnion(p) });
    setForm({ ...form, payments: [...(form.payments || []), p] });
    setPaymentTitle("");
    setPaymentAmount("");
    toast({ title: "Financial Milestone Created" });
  };

  return (
    <div className="space-y-6">
       <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="w-full">
          <TabsList className="bg-slate-50 dark:bg-slate-800 p-1 rounded-xl h-12 w-full md:w-auto overflow-x-auto overflow-y-hidden">
             <TabsTrigger value="dossier" className="rounded-lg px-4 uppercase font-black text-[9px] h-10">Identity</TabsTrigger>
             <TabsTrigger value="checklist" className="rounded-lg px-4 uppercase font-black text-[9px] h-10">Checklist</TabsTrigger>
             <TabsTrigger value="timeline" className="rounded-lg px-4 uppercase font-black text-[9px] h-10">Timeline</TabsTrigger>
             <TabsTrigger value="finance" className="rounded-lg px-4 uppercase font-black text-[9px] h-10">Finance</TabsTrigger>
          </TabsList>

          <TabsContent value="dossier" className="py-4 space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Full Name</Label><Input className="h-11" value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} /></div>
                   <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Email Address</Label><Input className="h-11" value={form.email || ""} onChange={e => setForm({...form, email: e.target.value})} /></div>
                   <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase">Linked User Account</Label>
                      <Select value={form.linkedUserId || "unlinked"} onValueChange={(v) => { 
                        const u = users.find(x => x.uid === v); 
                        setForm({ 
                          ...form, 
                          linkedUserId: v === "unlinked" ? "" : v, 
                          name: (v !== "unlinked" && !form.name) ? (u?.name || "") : form.name, 
                          email: (v !== "unlinked" && !form.email) ? (u?.email || "") : form.email 
                        }); 
                      }}>
                        <SelectTrigger className="h-11"><SelectValue placeholder="Link user account..." /></SelectTrigger>
                        <SelectContent><SelectItem value="unlinked">No Linked Account</SelectItem>{users.map(u => (<SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>))}</SelectContent>
                      </Select>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Country</Label><Input className="h-11" value={form.country || ""} onChange={e => setForm({...form, country: e.target.value})} /></div>
                      <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Phone</Label><Input className="h-11" value={form.phoneNumber || ""} onChange={e => setForm({...form, phoneNumber: e.target.value})} /></div>
                   </div>
                </div>
                <div className="space-y-4">
                   <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase">Target Institution</Label>
                      <Select value={form.university || ""} onValueChange={v => setForm({...form, university: v, course: ""})}>
                         <SelectTrigger className="h-11"><SelectValue placeholder="Identify Target School" /></SelectTrigger>
                         <SelectContent>{schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}</SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-1">
                      <Label className="text-[10px] font-black uppercase">Target Programme</Label>
                      <Select disabled={!form.university} value={form.course || ""} onValueChange={v => setForm({...form, course: v})}>
                         <SelectTrigger className="h-11"><SelectValue placeholder={form.university ? "Select Programme" : "Select Institution First"} /></SelectTrigger>
                         <SelectContent>
                            {selectedSchoolObj?.programmes.map((p, idx) => (
                              <SelectItem key={idx} value={p.name}>{p.name}</SelectItem>
                            ))}
                         </SelectContent>
                      </Select>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Program</Label><Select value={form.program || "Msc"} onValueChange={(v: AcademicProgram) => setForm({...form, program: v})}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Msc">Msc</SelectItem><SelectItem value="Bsc">Bsc</SelectItem><SelectItem value="Undergraduate">Undergraduate</SelectItem><SelectItem value="PG">PG</SelectItem></SelectContent></Select></div>
                      <div className="space-y-1"><Label className="text-[10px] font-black uppercase">Status</Label><Select value={form.status || "Created"} onValueChange={(v: StudentStatus) => setForm({...form, status: v})}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
                   </div>
                </div>
             </div>
          </TabsContent>

          <TabsContent value="checklist" className="py-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.keys(form.documentsStatus || {}).map((docKey) => (
                  <div key={docKey} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                     <Label className="text-[10px] font-black uppercase tracking-tight truncate mr-2">{docKey.replace(/([A-Z])/g, ' $1')}</Label>
                     <Switch checked={!!(form.documentsStatus as any)?.[docKey]} onCheckedChange={(v) => setForm({ ...form, documentsStatus: { ...form.documentsStatus!, [docKey]: v } })} />
                  </div>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="timeline" className="py-4 space-y-6">
             <div className="flex gap-2">
                <Input placeholder="Enter interaction log..." value={timelineMsg} onChange={e => setTimelineMsg(e.target.value)} className="h-12 bg-slate-50 dark:bg-slate-800 border-none" />
                <Button onClick={addTimeline} className="h-12 w-12 rounded-xl bg-primary text-white"><Send className="w-4 h-4" /></Button>
             </div>
             <ScrollArea className="h-64 pr-4">
                <div className="space-y-4">
                   {form.timeline?.slice().reverse().map((log, i) => (
                     <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border-l-4 border-primary">
                        <div className="flex justify-between items-center mb-2">
                           <p className="text-[10px] font-black uppercase text-primary">{log.staffName}</p>
                           <p className="text-[9px] text-slate-400">{format(log.createdAt.toDate(), 'MMM d, p')}</p>
                        </div>
                        <p className="text-xs font-medium dark:text-white leading-relaxed">{log.content}</p>
                     </div>
                   ))}
                </div>
             </ScrollArea>
          </TabsContent>

          <TabsContent value="finance" className="py-4 space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input placeholder="Milestone Title" value={paymentTitle} onChange={e => setPaymentTitle(e.target.value)} className="h-12" />
                <Input placeholder="Amount" type="number" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} className="h-12" />
                <Button onClick={addPayment} className="h-12 rounded-xl bg-secondary text-primary font-black uppercase text-[10px]">Create Entry</Button>
             </div>
             <div className="space-y-2">
                {form.payments?.map((p, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 flex justify-between items-center">
                     <div>
                        <p className="text-xs font-black dark:text-white uppercase">{p.title}</p>
                        <p className="text-[9px] text-slate-400 font-bold">{format(p.date.toDate(), 'MMM d, yyyy')}</p>
                     </div>
                     <div className="text-right">
                        <p className="text-xs font-black text-primary">${p.amount.toLocaleString()}</p>
                        <Badge onClick={async () => {
                           const newPayments = [...form.payments!];
                           newPayments[i].status = newPayments[i].status === 'Paid' ? 'Pending' : 'Paid';
                           await updateDoc(doc(db, "students", student.id), { payments: newPayments });
                           setForm({ ...form, payments: newPayments });
                        }} className={cn("text-[8px] cursor-pointer", p.status === 'Paid' ? "bg-emerald-500" : "bg-amber-500")}>{p.status}</Badge>
                     </div>
                  </div>
                ))}
             </div>
          </TabsContent>
       </Tabs>
       <Button onClick={handleUpdate} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 mt-4">Synchronize Dossier</Button>
    </div>
  );
}

function StudentDossierContent({ student }: { student: Student }) {
  const roadmap = [
    { label: 'Created', icon: PlusCircle },
    { label: 'Welcome Call', icon: Phone },
    { label: 'Counselling Done', icon: BookOpen },
    { label: 'Converted', icon: CheckCircle2 }
  ];

  const currentIdx = roadmap.findIndex(r => r.label === student.status);

  return (
    <div className="space-y-10 py-6">
       <div className="flex flex-col md:flex-row items-center gap-8 bg-slate-50 dark:bg-slate-800 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] bg-white dark:bg-slate-900 flex items-center justify-center text-3xl font-black text-primary shadow-2xl border-2 border-primary/10">{getInitials(student.name)}</div>
          <div className="text-center md:text-left space-y-2">
             <h3 className="text-2xl font-black uppercase dark:text-white leading-none">{student.name}</h3>
             <p className="text-sm font-medium text-slate-400 uppercase tracking-widest">{student.email}</p>
             <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                <Badge className="bg-primary text-white border-none text-[9px] px-3 font-black uppercase">{student.status}</Badge>
                <Badge variant="outline" className="text-[9px] px-3 font-black uppercase">{student.country}</Badge>
                <Badge variant="outline" className="text-[9px] px-3 font-black uppercase text-secondary border-secondary">{student.program}</Badge>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
             <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b pb-2">Institutional Pathway</h4>
             <div className="p-6 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-6 shadow-sm">
                <div className="flex items-center gap-4"><div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl"><School className="text-primary w-5 h-5" /></div><div><p className="text-[9px] font-black uppercase text-slate-400">Target University</p><p className="text-sm font-black dark:text-white">{student.university || 'Not Identified'}</p></div></div>
                <div className="flex items-center gap-4"><div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl"><BookOpen className="text-primary w-5 h-5" /></div><div><p className="text-[9px] font-black uppercase text-slate-400">Target Programme</p><p className="text-sm font-black dark:text-white">{student.course || 'Not Selected'}</p></div></div>
                <div className="flex items-center gap-4"><div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl"><UserCheck className="text-primary w-5 h-5" /></div><div><p className="text-[9px] font-black uppercase text-slate-400">Assigned Advisor</p><p className="text-sm font-black dark:text-white">{student.counselorName || 'System Admin'}</p></div></div>
             </div>
          </div>

          <div className="space-y-6">
             <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b pb-2">Recruitment Roadmap</h4>
             <div className="relative flex flex-col gap-6 pl-10 before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
                {roadmap.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx <= currentIdx;
                  return (
                    <div key={idx} className="relative">
                       <div className={cn("absolute -left-10 w-10 h-10 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-950 transition-colors z-10", isActive ? "bg-primary text-white" : "bg-slate-100 text-slate-400")}>
                          <Icon className="w-4 h-4" />
                       </div>
                       <div>
                          <p className={cn("text-xs font-black uppercase", isActive ? "text-slate-900 dark:text-white" : "text-slate-400")}>{step.label}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{isActive ? 'AUTHORIZED' : 'PENDING'}</p>
                       </div>
                    </div>
                  );
                })}
             </div>
          </div>
       </div>

       <div className="space-y-6">
          <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b pb-2">Verification Matrix</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {Object.entries(student.documentsStatus || {}).map(([key, verified]) => (
               <div key={key} className={cn("p-4 rounded-2xl border flex flex-col items-center text-center gap-3 transition-all", verified ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30" : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 opacity-60")}>
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", verified ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-400")}>
                    {verified ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  </div>
                  <p className="text-[9px] font-black uppercase leading-tight">{key.replace(/([A-Z])/g, ' $1')}</p>
               </div>
             ))}
          </div>
       </div>
    </div>
  );
}

function ChatPanel({ student, onClose }: { student: Student, onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const { profile } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "chats", student.id, "messages"), orderBy("createdAt", "asc"), limit(50));
    const unsubscribe = onSnapshot(q, (snap) => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage))));
    return () => unsubscribe();
  }, [student.id]);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async () => {
    if(!input.trim()) return;
    const text = input;
    setInput("");
    await addDoc(collection(db, "chats", student.id, "messages"), {
      senderId: profile?.uid,
      senderName: profile?.name,
      text,
      createdAt: Timestamp.now()
    });
  };

  return (
    <>
      <div className="p-4 md:p-6 border-b dark:border-slate-800 flex justify-between items-center bg-primary text-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-xs">{getInitials(student.name)}</div>
          <div className="overflow-hidden">
            <p className="text-sm font-black uppercase truncate">{student.name}</p>
            <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Authorized Channel</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/10 rounded-xl"><X className="w-5 h-5" /></Button>
      </div>
      
      <ScrollArea className="flex-1 p-4 md:p-6">
        <div className="space-y-6">
          {messages.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <MessageSquare className="w-12 h-12 text-slate-100 dark:text-slate-800 mx-auto" />
              <p className="text-[10px] font-black uppercase text-slate-300 tracking-[0.3em]">Initialize session via secure node</p>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div key={m.id || idx} className={cn("flex flex-col max-w-[85%]", m.senderId === profile?.uid ? "ml-auto items-end" : "mr-auto items-start")}>
                <div className={cn("px-4 py-3 rounded-2xl text-sm font-medium shadow-sm", m.senderId === profile?.uid ? "bg-primary text-white rounded-tr-none" : "bg-slate-100 dark:bg-slate-800 dark:text-white rounded-tl-none")}>{m.text}</div>
                <div className="flex items-center gap-2 mt-1 px-1">
                  <span className="text-[8px] font-black uppercase text-slate-400">{m.senderName}</span>
                  <span className="text-[8px] text-slate-300">|</span>
                  <span className="text-[8px] text-slate-400">{m.createdAt ? format(m.createdAt.toDate(), 'HH:mm') : 'Sending...'}</span>
                </div>
              </div>
            ))
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="p-4 md:p-6 border-t dark:border-slate-800 shrink-0">
        <div className="relative">
          <Input 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Authorized secure transmission..." 
            className="h-12 md:h-14 pr-14 rounded-2xl bg-slate-50 dark:bg-slate-950 border-none shadow-inner"
          />
          <Button onClick={sendMessage} size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 md:h-10 md:w-10 rounded-xl bg-primary text-white shadow-xl shadow-primary/20"><Send className="w-4 h-4 md:w-5 h-5" /></Button>
        </div>
      </div>
    </>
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
    const unsubS = onSnapshot(q, (snap) => {
      if (!snap.empty) setStudent({ id: snap.docs[0].id, ...snap.docs[0].data() } as Student);
    });
    return () => unsubS();
  }, [profile]);

  useEffect(() => {
    if (!student?.id) return;
    const q = query(collection(db, "chats", student.id, "messages"), orderBy("createdAt", "asc"), limit(50));
    const unsubM = onSnapshot(q, (snap) => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage))));
    return () => unsubM();
  }, [student?.id]);

  const sendMessage = async () => {
    if (!input.trim() || !student?.id) return;
    const text = input;
    setInput("");
    await addDoc(collection(db, "chats", student.id, "messages"), {
      senderId: profile?.uid,
      senderName: profile?.name,
      text,
      createdAt: Timestamp.now()
    });
  };

  if (!student) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 space-y-6 text-center animate-in fade-in duration-700">
         <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-[2.5rem] flex items-center justify-center"><AlertCircle className="w-10 h-10 text-slate-200 dark:text-slate-800" /></div>
         <div className="space-y-2">
            <h3 className="text-xl font-black uppercase tracking-tight dark:text-white">Profile Synchronization Pending</h3>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest max-w-xs leading-relaxed">Your portal account has not been linked to an active recruitment dossier. Please coordinate with an admissions expert.</p>
         </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full animate-in slide-in-from-bottom-4 duration-700">
       <div className="lg:col-span-2 space-y-8 overflow-y-auto pr-2 pb-8 scrollbar-hide">
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
             <div className="p-8 md:p-12 bg-primary text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10"><Award className="w-32 h-32" /></div>
                <div className="relative z-10 space-y-6">
                   <div>
                      <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight mb-2">Authorized Hub</h2>
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Status: {student.status}</p>
                   </div>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div className="space-y-1"><p className="text-[9px] font-black opacity-60 uppercase">Target Country</p><p className="text-sm font-black">{student.country}</p></div>
                      <div className="space-y-1"><p className="text-[9px] font-black opacity-60 uppercase">Institution</p><p className="text-sm font-black truncate">{student.university || 'Pending'}</p></div>
                      <div className="space-y-1"><p className="text-[9px] font-black opacity-60 uppercase">Academic Level</p><p className="text-sm font-black">{student.program}</p></div>
                      <div className="space-y-1"><p className="text-[9px] font-black opacity-60 uppercase">Enrollment</p><p className="text-sm font-black">{student.startMonth} {student.startYear}</p></div>
                   </div>
                </div>
             </div>
             <CardContent className="p-8 md:p-12 space-y-12">
                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-2">Academic Roadmap</h4>
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {['Created', 'Counselling Done', 'Converted', 'Travelled'].map((step, i) => {
                        const isActive = i <= ['Created', 'Counselling Done', 'Converted', 'Travelled'].indexOf(student.status);
                        return (
                          <div key={step} className={cn("p-4 rounded-2xl border flex flex-col items-center text-center gap-3 transition-all", isActive ? "bg-primary text-white border-primary shadow-lg scale-105" : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 opacity-40")}>
                             <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", isActive ? "bg-white/20" : "bg-slate-200 dark:bg-slate-700")}>{isActive ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}</div>
                             <p className="text-[9px] font-black uppercase leading-tight">{step}</p>
                          </div>
                        );
                      })}
                   </div>
                </section>

                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-2">Dossier Integrity</h4>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(student.documentsStatus || {}).map(([key, verified]) => (
                        <div key={key} className={cn("p-4 rounded-xl border flex flex-col items-center text-center gap-2", verified ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30" : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 opacity-60")}>
                           <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center", verified ? "bg-emerald-500 text-white" : "bg-slate-200 dark:bg-slate-700")}>{verified ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}</div>
                           <p className="text-[8px] font-black uppercase leading-tight truncate w-full">{key.replace(/([A-Z])/g, ' $1')}</p>
                        </div>
                      ))}
                   </div>
                </section>

                <section className="space-y-6">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b pb-2">Financial Milestones</h4>
                   <div className="space-y-3">
                      {student.payments?.length ? student.payments.map((p, i) => (
                        <div key={i} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 flex justify-between items-center border border-white/5 shadow-sm">
                           <div><p className="text-xs font-black uppercase dark:text-white">{p.title}</p><p className="text-[9px] font-bold text-slate-400">{format(p.date.toDate(), 'MMM d, yyyy')}</p></div>
                           <div className="text-right"><p className="text-sm font-black text-primary mb-1">${p.amount.toLocaleString()}</p><Badge className={cn("text-[8px] border-none uppercase font-black", p.status === 'Paid' ? "bg-emerald-500" : "bg-amber-500")}>{p.status}</Badge></div>
                        </div>
                      )) : (
                        <div className="p-10 text-center text-[10px] font-black uppercase text-slate-400 tracking-widest italic bg-slate-50 dark:bg-slate-800 rounded-2xl">No financial milestones profiled.</div>
                      )}
                   </div>
                </section>
             </CardContent>
          </Card>
       </div>

       <div className="space-y-8 flex flex-col h-full overflow-hidden">
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 space-y-6 shrink-0">
             <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-primary flex items-center justify-center font-black shadow-inner"><Phone className="w-6 h-6" /></div>
                <div><h4 className="text-[10px] font-black uppercase text-slate-400">Admissions Expert</h4><p className="text-sm font-black dark:text-white uppercase truncate">{student.counselorName || 'System Admin'}</p></div>
             </div>
             <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">"Authorized session active. I am monitoring your recruitment pathway to ensure institutional compliance."</p>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 flex-1 flex flex-col overflow-hidden">
             <div className="p-6 border-b dark:border-slate-800 bg-slate-50 dark:bg-slate-800 shrink-0"><h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Authorized Transmission</h4></div>
             <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                   {messages.map((m, i) => (
                     <div key={i} className={cn("max-w-[85%] px-4 py-3 rounded-2xl text-xs font-medium", m.senderId === profile?.uid ? "ml-auto bg-primary text-white rounded-tr-none" : "mr-auto bg-slate-100 dark:bg-slate-800 dark:text-white rounded-tl-none")}>{m.text}</div>
                   ))}
                </div>
             </ScrollArea>
             <div className="p-6 border-t dark:border-slate-800 shrink-0">
                <div className="relative">
                   <Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Send message..." className="h-12 pr-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-none" />
                   <Button onClick={sendMessage} size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg bg-primary text-white"><Send className="w-4 h-4" /></Button>
                </div>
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
    toast({ title: "Profile Configuration Updated" });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
       <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <div className="relative group">
             <div className="w-32 h-32 md:w-48 md:h-48 rounded-[3rem] bg-secondary flex items-center justify-center text-primary text-4xl md:text-6xl font-black shadow-2xl border-4 border-white dark:border-slate-800 group-hover:scale-105 transition-transform">{getInitials(profile?.name)}</div>
             <button className="absolute bottom-2 right-2 w-10 h-10 md:w-12 md:h-12 bg-primary text-white rounded-2xl flex items-center justify-center shadow-xl hover:bg-slate-900 transition-colors"><Edit className="w-5 h-5" /></button>
          </div>
          <div className="text-center md:text-left space-y-4">
             <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight dark:text-white">{profile?.name}</h2>
             <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <Badge className="h-8 px-5 bg-primary text-white border-none uppercase font-black text-[10px] tracking-widest">{profile?.role}</Badge>
                <Badge variant="outline" className="h-8 px-5 uppercase font-black text-[10px] tracking-widest border-slate-200 dark:border-slate-800 dark:text-white">{profile?.email}</Badge>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 md:p-10 space-y-10">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-4">Personal Configuration</h4>
             <div className="space-y-6">
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest">Authorized Name</Label><Input className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none" value={editingName} onChange={e => setEditingName(e.target.value)} /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest">Contact Signal (Phone)</Label><Input className="h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none" value={editingPhone} onChange={e => setEditingPhone(e.target.value)} /></div>
                <div className="space-y-2"><Label className="text-[10px] font-black uppercase tracking-widest">Identity Identifier (Username)</Label><Input disabled className="h-12 rounded-xl bg-slate-100 dark:bg-slate-950 border-none opacity-60" value={profile?.username || ""} /></div>
                <Button onClick={saveProfile} className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20">Sync Configuration</Button>
             </div>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-8 md:p-10 space-y-10">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-4">Terminal Aesthetics</h4>
             <div className="space-y-8">
                <div className="grid grid-cols-3 gap-4">
                   <button onClick={() => setTheme('light')} className={cn("p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2", theme === 'light' ? "border-primary bg-primary/5" : "border-slate-100 dark:border-slate-800")}><div className="w-8 h-8 rounded-lg bg-white shadow-sm border"></div><span className="text-[9px] font-black uppercase">Light</span></button>
                   <button onClick={() => setTheme('dark')} className={cn("p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2", theme === 'dark' ? "border-primary bg-primary/5" : "border-slate-100 dark:border-slate-800")}><div className="w-8 h-8 rounded-lg bg-slate-900 shadow-sm"></div><span className="text-[9px] font-black uppercase">Dark</span></button>
                   <button onClick={() => setTheme('amoled')} className={cn("p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2", theme === 'amoled' ? "border-primary bg-primary/5" : "border-slate-100 dark:border-slate-800")}><div className="w-8 h-8 rounded-lg bg-black shadow-sm"></div><span className="text-[9px] font-black uppercase">OLED</span></button>
                </div>
                <div className="p-8 rounded-[2rem] bg-slate-950 text-white space-y-4">
                   <h5 className="text-[10px] font-black uppercase opacity-60">Authorized Session Security</h5>
                   <p className="text-xs leading-relaxed opacity-60">Your credentials are protected via encrypted secure-socket nodes. Unauthorized terminal access is strictly prohibited.</p>
                   <Button variant="ghost" onClick={handleLogout} className="w-full h-12 bg-white/10 hover:bg-red-500 hover:text-white text-[10px] font-black uppercase rounded-xl">Terminate Session</Button>
                </div>
             </div>
          </Card>
       </div>
    </div>
  );
}
