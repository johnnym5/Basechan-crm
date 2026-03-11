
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
  writeBatch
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
  SchoolProgramme,
  UserPermissions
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
  FileSpreadsheet,
  Upload,
  Database,
  X,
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
  GraduationCap,
  Link as LinkIcon
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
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
  Area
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
import * as XLSX from 'xlsx';
import POFPage from "./pof/page";
import { NavContent } from "@/components/dashboard/SidebarNav";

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
      case 'pof': return 'POF Tracker';
      case 'counselors': return 'Counselors Hub';
      case 'institutions': return 'Institutional Hub';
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
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation Menu</SheetTitle>
                <SheetDescription>Access dashboard sections and portals</SheetDescription>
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
                         <Button onClick={() => addDoc(collection(db, "notifications"), { status: 'read' })} size="sm" variant="outline" className="text-[9px] h-7">Acknowledge</Button>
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
              <DropdownMenuItem onClick={() => setActiveTab('settings')}><Settings className="w-4 h-4 mr-2" /> Security Clearance</DropdownMenuItem>
              <DropdownMenuSeparator className="dark:bg-slate-800" />
              <DropdownMenuItem className="text-red-500" onClick={handleLogout}><LogOut className="w-4 h-4 mr-2" /> Terminate Session</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24 md:pb-8 p-4 md:p-6 bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto w-full">
          {activeTab === "overview" && (isStudent ? <MyHubView /> : <OverviewView />)}
          {activeTab === "students" && !isAdmin && <StudentsHubView />}
          {activeTab === "pof" && <POFPage />}
          {activeTab === "counselors" && isAdmin && <CounselorsHubView />}
          {activeTab === "institutions" && isAdmin && <InstitutionalHubView />}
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
      status: { 'Created': 0, 'Welcome Message': 0, 'Welcome Call': 0, 'Counselling Booked': 0, 'Counselling Done': 0, 'Converted': 0 }
    };

    students.forEach(s => {
      if (s.city && s.city in counts.city) counts.city[s.city as keyof typeof counts.city]++;
      if (s.country === 'United Kingdom' || s.country === 'UK') counts.dest.UK++;
      else if (s.country === 'Canada') counts.dest.Canada++;
      else if (s.country === 'Australia') counts.dest.Australia++;
      else if (s.country === 'USA' || s.country === 'United States') counts.dest.USA++;

      if (s.branch && s.branch in counts.branch) counts.branch[s.branch as keyof typeof counts.branch]++;
      
      const medium = s.source as string;
      if (medium in counts.medium) counts.medium[medium as keyof typeof counts.medium]++;
      
      if (s.status in counts.status) counts.status[s.status as keyof typeof counts.status]++;
    });

    return counts;
  }, [students]);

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
           <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-6 md:mb-8 uppercase tracking-widest">Lead Generation Flow</h4>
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
               <span className="text-base md:text-lg font-black text-slate-900 dark:text-white">{item.value}</span>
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

function InstitutionalHubView() {
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [sheetData, setSheetData] = useState<any[]>([]);
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const [isSchoolDialogOpen, setIsSchoolDialogOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState<Partial<PartnerSchool> | null>(null);

  useEffect(() => {
    return onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => {
      setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const wb = XLSX.read(data, { type: 'array' });
      setWorkbook(wb);
      setSheets(wb.SheetNames);
      setSelectedSheet(wb.SheetNames[0]);
      parseInstitutionalSheet(wb, wb.SheetNames[0]);
      setProcessing(false);
    };
    reader.readAsArrayBuffer(file);
  };

  const parseInstitutionalSheet = (wb: XLSX.WorkBook, sheetName: string) => {
    const ws = wb.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(ws, { range: 1 });
    setSheetData(jsonData);
  };

  const handleImportInstitutional = async () => {
    if (!workbook || sheetData.length === 0) return;
    setProcessing(true);
    try {
      const batch = writeBatch(db);
      for (const sheetName of sheets) {
        const ws = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(ws, { range: 1 }) as any[];
        const programmes: SchoolProgramme[] = data.map(row => ({
          name: String(row['COURSE'] || 'Unknown Course'),
          requirement: String(row['ENTRY REQUIREMENT'] || 'N/A'),
          tuition: String(row['TUITION'] || ''),
          status: 'Available'
        })).filter(p => p.name !== 'Unknown Course');

        if (programmes.length > 0) {
          const schoolRef = doc(collection(db, "schools"));
          batch.set(schoolRef, {
            name: sheetName,
            country: 'TBD',
            intakeStatus: 'Open',
            programmes,
            lastUpdated: Timestamp.now()
          });
        }
      }
      await batch.commit();
      toast({ title: "Institutional Database Synchronized", description: `${sheets.length} schools imported.` });
      setWorkbook(null);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Ingestion Failed", description: err.message });
    } finally {
      setProcessing(false);
    }
  };

  const deleteSchool = async (id: string) => {
    if(confirm("Terminate this institutional record?")) {
      await deleteDoc(doc(db, "schools", id));
      toast({ title: "Institutional Record Terminated" });
    }
  };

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
    } catch (err: any) {
      toast({ variant: "destructive", title: "Save Failed", description: err.message });
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Institutional Records</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Placement intelligence and academic catalogs</p>
        </div>
        <Button onClick={() => { setEditingSchool({ name: "", country: "", intakeStatus: "Open", programmes: [] }); setIsSchoolDialogOpen(true); }} className="w-full md:w-auto h-12 px-8 rounded-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" /> Profile New Institution
        </Button>
      </div>

      <section className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-primary rounded-2xl shadow-lg shadow-primary/20"><FileSpreadsheet className="w-6 h-6 md:w-8 md:h-8 text-white" /></div>
             <div>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Institutional Scanner</h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deep workbook scan (Skips Row 1 | Row 2 Headers)</p>
             </div>
          </div>
          <div className="p-8 md:p-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[1.5rem] md:rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-950/50 flex flex-col items-center justify-center text-center space-y-4 transition-all hover:border-primary/50 group relative">
             <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white dark:bg-slate-900 shadow-xl flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform"><Upload className="w-8 h-8 md:w-10 md:h-10" /></div>
             <div className="space-y-1">
                <p className="text-sm font-black text-slate-900 dark:text-white">Inject Academic Workbook</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Scanning: Row 1 void | Row 2 Titles</p>
             </div>
             <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          </div>
        </div>
      </section>

      {workbook && (
        <Card className="rounded-[1.5rem] md:rounded-[3rem] border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden animate-in slide-in-from-bottom-8">
           <CardHeader className="p-6 md:p-10 border-b border-slate-50 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-center md:text-left">
                 <CardTitle className="text-xl font-black uppercase dark:text-white">Scan Preview</CardTitle>
                 <CardDescription className="text-[10px] font-bold uppercase text-slate-400">{sheets.length} Institutional sheets detected</CardDescription>
              </div>
              <Select value={selectedSheet} onValueChange={(v) => { setSelectedSheet(v); parseInstitutionalSheet(workbook, v); }}>
                 <SelectTrigger className="w-full md:w-64 h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800"><SelectValue /></SelectTrigger>
                 <SelectContent className="dark:bg-slate-900 dark:border-slate-800">{sheets.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
           </CardHeader>
           <CardContent className="p-0 md:p-10">
              <div className="rounded-none md:rounded-[2rem] border-none md:border border-slate-100 dark:border-slate-800 overflow-hidden">
                 <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-800">
                       <TableRow>
                          <TableHead className="text-[10px] font-black uppercase">Programme</TableHead>
                          <TableHead className="text-[10px] font-black uppercase">Requirement</TableHead>
                          <TableHead className="text-[10px] font-black uppercase">Tuition Fee</TableHead>
                       </TableRow>
                    </TableHeader>
                    <TableBody>
                       {sheetData.slice(0, 5).map((row, i) => (
                         <TableRow key={i}>
                            <TableCell className="text-xs font-bold text-slate-800 dark:text-slate-200">{String(row['COURSE'] || '')}</TableCell>
                            <TableCell className="text-[10px] font-medium text-slate-500">{String(row['ENTRY REQUIREMENT'] || '')}</TableCell>
                            <TableCell className="text-xs font-black text-primary">{String(row['TUITION'] || '')}</TableCell>
                         </TableRow>
                       ))}
                    </TableBody>
                 </Table>
              </div>
           </CardContent>
           <CardFooter className="p-6 md:p-10 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col md:flex-row justify-end gap-4">
              <Button variant="ghost" onClick={() => setWorkbook(null)} className="w-full md:w-auto dark:text-white">Discard Scan</Button>
              <Button onClick={handleImportInstitutional} disabled={processing} className="w-full md:w-auto h-14 px-10 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20">
                 {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5 mr-2" />}
                 Deploy Institutional Intelligence
              </Button>
           </CardFooter>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
         {schools.map(s => (
           <Card key={s.id} className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6 group hover:shadow-2xl transition-all">
              <div className="flex justify-between items-start">
                 <div className="flex items-center gap-4">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center"><School className="text-primary w-5 h-5 md:w-6 md:h-6" /></div>
                    <div className="overflow-hidden">
                       <h4 className="text-sm font-black uppercase text-slate-900 dark:text-white truncate">{s.name}</h4>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{s.country} | {s.intakeStatus}</p>
                    </div>
                 </div>
                 <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => { setEditingSchool({...s}); setIsSchoolDialogOpen(true); }} className="text-slate-300 hover:text-primary rounded-xl h-8 w-8"><Edit className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteSchool(s.id)} className="text-slate-300 hover:text-red-500 rounded-xl h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button>
                 </div>
              </div>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <span>Programmes</span>
                    <span>{s.programmes.length} catalogued</span>
                 </div>
                 <div className="max-h-48 overflow-y-auto space-y-2 pr-2">
                    {s.programmes.slice(0, 5).map((p, i) => (
                      <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex justify-between items-center gap-2">
                         <div className="overflow-hidden flex-1">
                           <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200 truncate">{p.name}</p>
                           <p className="text-[8px] text-slate-400 truncate">{p.tuition}</p>
                         </div>
                         <Badge className="text-[7px] py-0 px-1 bg-secondary text-primary border-none whitespace-nowrap">{p.status}</Badge>
                      </div>
                    ))}
                    {s.programmes.length > 5 && <p className="text-[9px] text-center text-slate-400 italic">+{s.programmes.length - 5} more entries</p>}
                 </div>
              </div>
           </Card>
         ))}
      </div>

      <Dialog open={isSchoolDialogOpen} onOpenChange={setIsSchoolDialogOpen}>
         <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader>
               <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">{editingSchool?.id ? 'Adjust Institutional Profile' : 'Configure New Institution'}</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized placement destination configuration</DialogDescription>
            </DialogHeader>
            <div className="space-y-6 md:space-y-8 py-4 md:py-8">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Institutional Name</Label>
                     <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white" value={editingSchool?.name || ""} onChange={e => setEditingSchool({...editingSchool!, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Operational Region</Label>
                     <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white" value={editingSchool?.country || ""} onChange={e => setEditingSchool({...editingSchool!, country: e.target.value})} />
                  </div>
               </div>
               <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Intake Protocol</Label>
                  <Select value={editingSchool?.intakeStatus || "Open"} onValueChange={(v: any) => setEditingSchool({...editingSchool!, intakeStatus: v})}>
                     <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white"><SelectValue /></SelectTrigger>
                     <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                        <SelectItem value="Open">Accepting</SelectItem>
                        <SelectItem value="Closed">Not Accepting</SelectItem>
                        <SelectItem value="Limited">Limited Intake</SelectItem>
                     </SelectContent>
                  </Select>
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-2">
                     <h4 className="text-[10px] font-black uppercase text-primary">Academic Catalog</h4>
                     <Button variant="ghost" size="sm" onClick={() => setEditingSchool({...editingSchool!, programmes: [...(editingSchool!.programmes || []), { name: "New Entry", status: "Available", requirement: "", tuition: "" }]})} className="text-[10px] font-black uppercase">
                        <Plus className="w-3 h-3 mr-1" /> Add Programme
                     </Button>
                  </div>
                  <div className="space-y-4">
                     {editingSchool?.programmes?.map((p, idx) => (
                        <div key={idx} className="p-4 md:p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-4 relative group/p">
                           <Button variant="ghost" size="icon" onClick={() => {
                             const newList = [...editingSchool.programmes!];
                             newList.splice(idx, 1);
                             setEditingSchool({...editingSchool, programmes: newList});
                           }} className="absolute top-2 right-2 text-red-500 rounded-lg h-8 w-8"><X className="w-4 h-4" /></Button>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                 <Label className="text-[8px] font-black uppercase text-slate-400">Programme Title</Label>
                                 <Input className="h-9 text-xs dark:bg-slate-950" value={p.name || ""} onChange={e => {
                                    const newList = [...editingSchool.programmes!];
                                    newList[idx].name = e.target.value;
                                    setEditingSchool({...editingSchool, programmes: newList});
                                 }} />
                              </div>
                              <div className="space-y-1">
                                 <Label className="text-[8px] font-black uppercase text-slate-400">System Availability</Label>
                                 <Select value={p.status || "Available"} onValueChange={(v: any) => {
                                    const newList = [...editingSchool.programmes!];
                                    newList[idx].status = v;
                                    setEditingSchool({...editingSchool, programmes: newList});
                                 }}>
                                    <SelectTrigger className="h-9 text-xs dark:bg-slate-950"><SelectValue /></SelectTrigger>
                                    <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                                       <SelectItem value="Available">Available</SelectItem>
                                       <SelectItem value="Unavailable">Unavailable</SelectItem>
                                       <SelectItem value="Inactive">Inactive</SelectItem>
                                    </SelectContent>
                                 </Select>
                              </div>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                 <Label className="text-[8px] font-black uppercase text-slate-400">Entry Requirement</Label>
                                 <Input className="h-9 text-xs dark:bg-slate-950" value={p.requirement || ""} onChange={e => {
                                    const newList = [...editingSchool.programmes!];
                                    newList[idx].requirement = e.target.value;
                                    setEditingSchool({...editingSchool, programmes: newList});
                                 }} />
                              </div>
                              <div className="space-y-1">
                                 <Label className="text-[8px] font-black uppercase text-slate-400">Tuition Fee</Label>
                                 <Input className="h-9 text-xs dark:bg-slate-950" value={p.tuition || ""} onChange={e => {
                                    const newList = [...editingSchool.programmes!];
                                    newList[idx].tuition = e.target.value;
                                    setEditingSchool({...editingSchool, programmes: newList});
                                 }} />
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
            <DialogFooter>
               <Button onClick={handleSaveSchool} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20">Synchronize Institutional Records</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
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
    const unsubC = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => {
      setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });
    const unsubS = onSnapshot(collection(db, "students"), (snap) => {
      setAllStudents(snap.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived));
    });
    return () => { unsubC(); unsubS(); };
  }, []);

  const handleDeassign = async (studentId: string) => {
    await updateDoc(doc(db, "students", studentId), { counselorId: "", counselorName: "" });
    toast({ title: "Portfolio Adjusted", description: "Student deassigned from staff portfolio." });
  };

  const handleAssign = async (studentId: string, counselor: UserProfile) => {
    await updateDoc(doc(db, "students", studentId), { counselorId: counselor.uid, counselorName: counselor.name });
    toast({ title: "Assignment Successful", description: `Student assigned to ${counselor.name}.` });
    setIsAssignDialogOpen(false);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {counselors.map(c => {
            const assignedLeads = allStudents.filter(s => s.counselorId === c.uid);
            return (
              <Card key={c.id} className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden group hover:shadow-2xl transition-all duration-500">
                 <div className="p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-lg md:text-xl shadow-inner">
                          {getInitials(c.name)}
                       </div>
                       <div>
                          <h4 className="text-base md:text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight leading-none mb-1">{c.name}</h4>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Counselor Portfolio</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-3 md:p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center md:text-left">
                          <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Active Leads</p>
                          <span className="text-lg md:text-xl font-black text-slate-900 dark:text-white">{assignedLeads.length}</span>
                       </div>
                       <div className="p-3 md:p-4 rounded-2xl bg-primary/5 border border-primary/10 text-center md:text-left">
                          <p className="text-[9px] font-black uppercase text-primary mb-1">Converted</p>
                          <span className="text-lg md:text-xl font-black text-primary">{assignedLeads.filter(s => s.status === 'Converted').length}</span>
                       </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Popover>
                         <PopoverTrigger asChild>
                            <Button variant="outline" className="flex-1 h-12 rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest border-slate-200 dark:border-slate-800 dark:text-white">
                               Manage <ChevronDown className="ml-1 md:ml-2 w-3 h-3 md:w-4 h-4" />
                            </Button>
                         </PopoverTrigger>
                         <PopoverContent className="w-72 p-0 rounded-2xl overflow-hidden shadow-2xl dark:bg-slate-900 dark:border-slate-800">
                            <div className="bg-primary p-4 text-white"><h5 className="text-[10px] font-black uppercase">Portfolio: {c.name}</h5></div>
                            <ScrollArea className="max-h-64">
                               {assignedLeads.length === 0 ? (
                                 <div className="p-6 text-center text-slate-400 text-[10px] italic">No active leads assigned.</div>
                               ) : (
                                 assignedLeads.map(s => (
                                   <div key={s.id} className="p-4 border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex justify-between items-center group/lead">
                                      <div className="overflow-hidden flex-1 mr-2">
                                        <p className="text-xs font-black text-slate-900 dark:text-white truncate">{s.name}</p>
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
            <DialogHeader>
              <DialogTitle className="text-xl font-black uppercase tracking-tight dark:text-white">Portfolio Assignment</DialogTitle>
              <DialogDescription className="text-[10px] font-bold uppercase text-slate-400">Assign unassigned students to {activeCounselor?.name}</DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-96 mt-4">
              <div className="space-y-2">
                {allStudents.filter(s => !s.counselorId).length === 0 ? (
                  <p className="text-center py-8 text-xs italic text-slate-400 uppercase font-bold">No unassigned students detected.</p>
                ) : (
                  allStudents.filter(s => !s.counselorId).map(s => (
                    <div key={s.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex justify-between items-center gap-4">
                      <div className="overflow-hidden flex-1">
                        <p className="text-xs font-black dark:text-white truncate">{s.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{s.email}</p>
                      </div>
                      <Button onClick={() => handleAssign(s.id, activeCounselor!)} size="sm" className="h-8 rounded-lg text-[9px] font-black uppercase shrink-0">Assign</Button>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </DialogContent>
       </Dialog>

       <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">Dossier Audit</DialogTitle>
            <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized administrative view of recruitment entry</DialogDescription>
          </DialogHeader>
          {selectedStudent && <StudentDossierContent student={selectedStudent} />}
          <DialogFooter>
            <Button onClick={() => setIsDetailOpen(false)} className="w-full h-12 rounded-xl bg-slate-950 dark:bg-white dark:text-slate-950 font-black uppercase text-[10px]">Close Audit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
         <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader>
               <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">Modify recruitment Entry</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized application parameter adjustment</DialogDescription>
            </DialogHeader>
            {selectedStudent && (
              <StudentEditContent 
                student={selectedStudent} 
                onSave={() => { setIsEditOpen(false); setSelectedStudent(null); }} 
              />
            )}
         </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminCenterView() { 
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [isPermissionDialogOpen, setIsPermissionDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    return onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile))));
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

  const filtered = users.filter(u => {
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

  const handleDeleteUser = async (uid: string) => {
    if (confirm("Terminate staff profile permanently?")) {
      await deleteDoc(doc(db, "users", uid));
      toast({ title: "Authorized Portal Terminated" });
    }
  };

  const handleUpdateRole = async (uid: string, newRole: UserRole) => {
    await updateDoc(doc(db, "users", uid), { role: newRole });
    toast({ title: "Clearance Level Synchronized" });
  };

  const handleUpdatePermissions = async (uid: string, perms: Partial<UserPermissions>) => {
    await updateDoc(doc(db, "users", uid), { permissions: perms });
    toast({ title: "Authorized Protocols Updated" });
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <button onClick={() => setFilterType('all')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'all' ? "border-primary shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
            <p className="text-[8px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Total</p>
            <p className="text-xl md:text-3xl font-black text-slate-900 dark:text-white">{metrics.total}</p>
        </button>
        <button onClick={() => setFilterType('online')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'online' ? "border-emerald-500 shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
            <p className="text-[8px] md:text-[10px] font-black uppercase text-emerald-500 tracking-widest mb-1">Active</p>
            <div className="flex items-center gap-2">
              <p className="text-xl md:text-3xl font-black text-slate-900 dark:text-white">{metrics.online}</p>
              <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
        </button>
        <button onClick={() => setFilterType('counselor')} className={cn("p-4 md:p-6 rounded-2xl md:rounded-[2rem] bg-white dark:bg-slate-900 border text-left transition-all", filterType === 'counselor' ? "border-blue-500 shadow-xl" : "border-slate-100 dark:border-slate-800 hover:shadow-lg")}>
            <p className="text-[8px] md:text-[10px] font-black uppercase text-blue-500 tracking-widest mb-1">Counselors</p>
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
                {filtered.map(u => {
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
                          <Select value={u.role || "user"} onValueChange={(v: UserRole) => handleUpdateRole(u.id, v)}>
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
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(u.id)} className="text-slate-400 hover:text-red-500 rounded-xl transition-colors h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button>
                        </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
          </Table>
        </div>
      </Card>

       <Dialog open={isPermissionDialogOpen} onOpenChange={setIsPermissionDialogOpen}>
          <DialogContent className="max-w-md rounded-[2rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
             <DialogHeader>
                <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">Security Clearance</DialogTitle>
                <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized personnel authorization for {editingUser?.name}</DialogDescription>
             </DialogHeader>
             <div className="space-y-4 py-6 md:py-8">
                {['showCRM', 'showPOF', 'showAnalytics', 'canAdd', 'canEdit', 'canDelete', 'canViewAllData'].map((perm) => (
                  <div key={perm} className="flex items-center justify-between p-3 md:p-4 rounded-xl md:rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                     <Label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest dark:text-white">{perm.replace(/([A-Z])/g, ' $1')}</Label>
                     <Switch 
                       checked={!!(editingUser?.permissions as any)?.[perm]} 
                       onCheckedChange={(checked) => {
                         const currentPerms = editingUser?.permissions || { canAdd: false, canEdit: false, canDelete: false, canViewAllData: false, showCRM: true, showPOF: false, showAnalytics: false };
                         const newPerms = { ...currentPerms, [perm]: checked };
                         if (editingUser) {
                           handleUpdatePermissions(editingUser.id, newPerms);
                           setEditingUser({ ...editingUser, permissions: newPerms });
                         }
                       }}
                     />
                  </div>
                ))}
             </div>
             <Button onClick={() => setIsPermissionDialogOpen(false)} className="w-full h-14 bg-primary rounded-2xl font-black uppercase tracking-widest text-[10px]">Synchronize clearance</Button>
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
    let q;
    if (isAdmin) {
      q = query(collection(db, "students"));
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }
    const unsubS = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[];
      setStudents(data);
    });
    const unsubC = onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => {
      setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });
    const unsubU = onSnapshot(query(collection(db, "users"), where("role", "==", "student")), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });
    const unsubSch = onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => {
      setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });
    return () => { unsubS(); unsubC(); unsubU(); unsubSch(); };
  }, [isAdmin, profile]);

  const filtered = students.filter(s => !s.isArchived && (s.name || "").toLowerCase().includes(searchTerm.toLowerCase()));

  const handleArchive = async (id: string) => {
    if(confirm("Archive this recruitment entry? This will hide the lead from your hub.")) {
      await updateDoc(doc(db, "students", id), { isArchived: true });
      toast({ title: "Authorized Entry Archived" });
    }
  };

  const [formStudent, setFormStudent] = useState<Partial<Student>>({ 
    name: "", email: "", country: "", city: "", branch: "Head Office", university: "", course: "", status: "Created", source: "Organic", linkedUserId: "",
    program: "Msc", startMonth: "September", startYear: "2024", sponsorship: "Self-funded", visaRefusal: "", preferredLocation: "",
    counselorId: "", counselorName: "",
    documentsStatus: {
      degreeCertificate: false, academicTranscripts: false, cv: false, englishTest: false, passportDataPage: false, academicReferenceLetter: false, professionalReferenceLetter: false, marriageCertificate: false
    }
  });

  const handleSaveStudent = async () => {
    if (!formStudent.name || !formStudent.email) return;
    try {
      const counselor = counselors.find(c => c.uid === formStudent.counselorId);
      const dataToSave = {
        ...formStudent,
        lastContacted: Timestamp.now(),
        counselorName: counselor?.name || formStudent.counselorName || profile?.name || "System",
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
        toast({ title: "New recruitment Entry Created" });
      }
      setIsEditOpen(false);
      setIsAddOpen(false);
    } catch (e: any) {
      toast({ variant: "destructive", title: "Save Failed", description: e.message });
    }
  };

  const selectedSchoolProgrammes = schools.find(s => s.name === formStudent.university)?.programmes || [];

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6 animate-in slide-in-from-bottom-2 duration-500 overflow-hidden relative">
      <div className={cn("flex-1 space-y-6 overflow-y-auto pr-2 pb-8 w-full", (isChatOpen && window.innerWidth < 1024) ? "hidden" : "block")}>
        <div className="flex flex-col md:flex-row gap-4 sticky top-0 bg-background dark:bg-slate-950 z-10 py-2">
           <div className="relative flex-1">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <Input placeholder="Search recruitment portfolio..." className="h-12 pl-12 rounded-xl bg-white dark:bg-slate-900 shadow-sm dark:border-slate-800 w-full" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
           </div>
           <Button onClick={() => { setFormStudent({ name: "", email: "", country: "", city: "", branch: "Head Office", status: "Created", source: "Organic", program: "Msc", sponsorship: "Self-funded", linkedUserId: "", documentsStatus: { degreeCertificate: false, academicTranscripts: false, cv: false, englishTest: false, passportDataPage: false, academicReferenceLetter: false, professionalReferenceLetter: false, marriageCertificate: false } }); setIsAddOpen(true); }} className="h-12 rounded-xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-primary/20 w-full md:w-auto"><Plus className="w-4 h-4 mr-2" /> New Student Profile</Button>
        </div>

        <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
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
                           <div className="flex items-center gap-3 md:gap-4">
                              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-secondary/10 text-primary flex items-center justify-center font-black text-xs shrink-0">{getInitials(s.name)}</div>
                              <div className="overflow-hidden">
                                 <p className="text-xs md:text-sm font-black text-slate-900 dark:text-white truncate">{s.name}</p>
                                 <p className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase truncate">{s.email}</p>
                                 <Badge className="mt-1 text-[7px] py-0 uppercase bg-secondary/10 text-primary border-none whitespace-nowrap">{s.status}</Badge>
                              </div>
                           </div>
                        </TableCell>
                        <TableCell className="px-6 md:px-8 py-4 md:py-6 hidden sm:table-cell">
                           <p className="text-xs font-black text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{s.university || 'Target Pending'}</p>
                           <p className="text-[10px] font-medium text-slate-400 uppercase truncate max-w-[150px]">{s.course || 'Course Selection...'}</p>
                        </TableCell>
                        <TableCell className="px-6 md:px-8 py-4 md:py-6 text-right space-x-1 md:space-x-2">
                           <Button variant="ghost" size="icon" onClick={() => { setActiveChatStudent(s); setIsChatOpen(true); }} className="text-slate-400 hover:text-primary rounded-xl h-8 w-8"><MessageSquare className="w-3.5 h-3.5" /></Button>
                           <Button variant="ghost" size="icon" onClick={() => { setSelectedStudent(s); setFormStudent({...s as any}); setIsEditOpen(true); }} className="text-slate-400 hover:text-primary rounded-xl h-8 w-8"><Edit className="w-3.5 h-3.5" /></Button>
                           <Button variant="ghost" size="icon" onClick={() => handleArchive(s.id)} className="text-slate-400 hover:text-red-500 rounded-xl h-8 w-8"><Trash2 className="w-3.5 h-3.5" /></Button>
                        </TableCell>
                     </TableRow>
                   ))}
                </TableBody>
             </Table>
           </div>
        </Card>
      </div>

      {isChatOpen && activeChatStudent && (
        <div className="fixed lg:relative inset-0 lg:inset-auto z-50 lg:z-0 lg:w-[450px] bg-white dark:bg-slate-900 lg:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-slate-100 dark:border-slate-800 animate-in slide-in-from-right-8">
           <ChatPanel student={activeChatStudent} onClose={() => setIsChatOpen(false)} />
        </div>
      )}

      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { if(!v) { setIsAddOpen(false); setIsEditOpen(false); setSelectedStudent(null); } }}>
         <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
            <DialogHeader>
               <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">{isEditOpen ? 'Adjust Student dossier' : 'Initialize recruitment Entry'}</DialogTitle>
               <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized academic and identity configuration</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 py-6 md:py-8">
               <div className="space-y-6">
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Full Legal Name</Label>
                     <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white w-full" value={formStudent.name || ""} onChange={e => setFormStudent({...formStudent, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Email Address</Label>
                     <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white w-full" value={formStudent.email || ""} onChange={e => setFormStudent({...formStudent, email: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Authorized User Account</Label>
                    <Select value={formStudent.linkedUserId || "unlinked"} onValueChange={(v) => {
                      const selectedUser = users.find(u => u.uid === v);
                      setFormStudent({
                        ...formStudent, 
                        linkedUserId: v === "unlinked" ? "" : v,
                        name: v !== "unlinked" && !formStudent.name ? selectedUser?.name : formStudent.name,
                        email: v !== "unlinked" && !formStudent.email ? selectedUser?.email : formStudent.email
                      });
                    }}>
                      <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white">
                        <SelectValue placeholder="Link to existing user account..." />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                        <SelectItem value="unlinked">No Linked Account</SelectItem>
                        {users.map(u => (
                          <SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-[9px] text-slate-400 italic">Link this dossier to a student's login portal for self-service tracking.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Program</Label>
                        <Select value={formStudent.program || "Msc"} onValueChange={(v: AcademicProgram) => setFormStudent({...formStudent, program: v})}>
                           <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white"><SelectValue /></SelectTrigger>
                           <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                              <SelectItem value="Msc">Msc</SelectItem>
                              <SelectItem value="Bsc">Bsc</SelectItem>
                              <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                              <SelectItem value="PG">PG</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">System Status</Label>
                        <Select value={formStudent.status || "Created"} onValueChange={(v: StudentStatus) => setFormStudent({...formStudent, status: v})}>
                           <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white"><SelectValue /></SelectTrigger>
                           <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                              {['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Authorized University</Label>
                     <Select value={formStudent.university || ""} onValueChange={(v) => setFormStudent({...formStudent, university: v, course: ""})}>
                        <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white"><SelectValue placeholder="Select Institution" /></SelectTrigger>
                        <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                           {schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Available catalog</Label>
                     <Select value={formStudent.course || ""} onValueChange={(v) => setFormStudent({...formStudent, course: v})}>
                        <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white" disabled={!formStudent.university}><SelectValue placeholder="Select Programme" /></SelectTrigger>
                        <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                           {selectedSchoolProgrammes.map(p => <SelectItem key={p.name} value={p.name}>{p.name} ({p.status})</SelectItem>)}
                        </SelectContent>
                     </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Admissions Advisor</Label>
                    <Select value={formStudent.counselorId || ""} onValueChange={(v) => setFormStudent({...formStudent, counselorId: v})}>
                      <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white">
                        <SelectValue placeholder="Identify Staff Portfolio" />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                        {counselors.map(c => <SelectItem key={c.uid} value={c.uid}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
               </div>
               <div className="space-y-6">
                  <h5 className="text-[10px] font-black uppercase tracking-widest text-primary mb-4 border-b pb-2">Operational intelligence</h5>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Financial Sponsorship</Label>
                        <Select value={formStudent.sponsorship || "Self-funded"} onValueChange={(v: SponsorshipType) => setFormStudent({...formStudent, sponsorship: v})}>
                           <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white"><SelectValue /></SelectTrigger>
                           <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                              <SelectItem value="Self-funded">Self-funded</SelectItem>
                              <SelectItem value="Sponsorship">Sponsorship</SelectItem>
                              <SelectItem value="Parents/Relative">Parents/Relative</SelectItem>
                           </SelectContent>
                        </Select>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Branch Portal</Label>
                        <Select value={formStudent.branch || "Head Office"} onValueChange={(v) => setFormStudent({...formStudent, branch: v})}>
                           <SelectTrigger className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white"><SelectValue /></SelectTrigger>
                           <SelectContent className="dark:bg-slate-900 dark:border-slate-800">
                              {['Head Office', 'Lagos Office', 'Abuja Office', 'Benin City'].map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                           </SelectContent>
                        </Select>
                     </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Target Country</Label>
                        <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white w-full" value={formStudent.country || ""} onChange={e => setFormStudent({...formStudent, country: e.target.value})} />
                     </div>
                     <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-slate-400">Preferred Location</Label>
                        <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white w-full" value={formStudent.preferredLocation || ""} onChange={e => setFormStudent({...formStudent, preferredLocation: e.target.value})} />
                     </div>
                  </div>
                  <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Visa History Alerts</Label>
                     <Input className="h-12 rounded-xl dark:bg-slate-950 dark:border-slate-800 dark:text-white w-full" value={formStudent.visaRefusal || ""} onChange={e => setFormStudent({...formStudent, visaRefusal: e.target.value})} placeholder="Authorized dossier note on refusals..." />
                  </div>
                  <div className="space-y-4">
                     <Label className="text-[10px] font-black uppercase text-slate-400">Authorized Dossier Checklist</Label>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {Object.keys(formStudent.documentsStatus || {}).map((key) => (
                           <div key={key} className="flex items-center space-x-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                              <Checkbox id={key} checked={!!(formStudent.documentsStatus as any)?.[key]} onCheckedChange={(v) => setFormStudent({...formStudent, documentsStatus: {...formStudent.documentsStatus, [key]: !!v}})} />
                              <Label htmlFor={key} className="text-[8px] md:text-[9px] font-bold uppercase cursor-pointer dark:text-white truncate">{key.replace(/([A-Z])/g, ' $1')}</Label>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            </div>
            <DialogFooter>
               <Button onClick={handleSaveStudent} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20">Synchronize authorized Entry</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
    </div>
  );
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) { 
  const { profile, theme, setTheme } = useAuth();
  return (
    <div className="max-w-4xl mx-auto space-y-8 md:space-y-12 py-6 md:py-12">
       <Card className="rounded-[1.5rem] md:rounded-[3rem] border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden">
          <CardHeader className="p-8 md:p-12 text-center space-y-4">
             <div className="mx-auto w-24 h-24 md:w-32 md:h-32 rounded-[1.5rem] md:rounded-[2.5rem] bg-secondary flex items-center justify-center text-primary text-3xl md:text-4xl font-black shadow-xl">
                {getInitials(profile?.name || 'U')}
             </div>
             <div>
                <CardTitle className="text-2xl md:text-3xl font-black uppercase tracking-tight dark:text-white">{profile?.name || "Unnamed Personnel"}</CardTitle>
                <CardDescription className="text-[10px] md:text-xs font-bold uppercase tracking-widest text-slate-400">Authorized {profile?.role} Portal</CardDescription>
             </div>
          </CardHeader>
          <CardContent className="px-8 md:px-12 pb-12 space-y-8">
             <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Interface Protocol</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                   <Button variant={theme === 'light' ? 'default' : 'outline'} onClick={() => setTheme('light')} className="rounded-xl uppercase font-black text-[9px] w-full">Light</Button>
                   <Button variant={theme === 'dark' ? 'default' : 'outline'} onClick={() => setTheme('dark')} className="rounded-xl uppercase font-black text-[9px] w-full">Dark</Button>
                   <Button variant={theme === 'amoled' ? 'default' : 'outline'} onClick={() => setTheme('amoled')} className="rounded-xl uppercase font-black text-[9px] w-full">Amoled</Button>
                </div>
             </div>
             <Button onClick={handleLogout} variant="destructive" className="w-full h-12 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2"><LogOut className="w-4 h-4" /> Terminate Session</Button>
          </CardContent>
       </Card>
    </div>
  ); 
}

function MyHubView() {
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "students"), where("email", "==", profile?.email || ''), limit(1));
    return onSnapshot(q, (snap) => {
      if (!snap.empty) setStudent({ id: snap.docs[0].id, ...snap.docs[0].data() } as Student);
    });
  }, [profile]);

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <section className="bg-white dark:bg-slate-900 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden text-center md:text-left">
        <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Welcome Back, {profile?.name}</h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Academic Pathway Dashboard</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
         <Card className="lg:col-span-2 rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-white dark:bg-slate-900 p-6 md:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Authorized Progress</h4>
              <Button variant="outline" size="sm" onClick={() => setIsDetailOpen(true)} className="w-full sm:w-auto rounded-xl gap-2 font-black uppercase text-[9px] dark:text-white dark:border-slate-800">
                <Eye className="w-4 h-4" /> View dossier Audit
              </Button>
            </div>
            <div className="space-y-4">
               <div className="flex justify-between items-end">
                  <p className="text-xl md:text-2xl font-black text-primary">{student?.status || 'Processing...'}</p>
                  <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400">System Stage</p>
               </div>
               <Progress value={50} className="h-4 bg-slate-50 dark:bg-slate-800" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-50 dark:border-slate-800">
               <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Target Institution</p>
                  <p className="text-sm font-black dark:text-white">{student?.university || 'Selecting Institution...'}</p>
                  <p className="text-[10px] md:text-[11px] font-bold text-slate-400">{student?.course || 'Selecting Course...'}</p>
               </div>
               <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Intake Timing</p>
                  <p className="text-sm font-black dark:text-white">{student?.startMonth || "TBD"} {student?.startYear || "TBD"}</p>
                  <p className="text-[10px] md:text-[11px] font-bold text-slate-400">{student?.program || "N/A"} Pathway</p>
               </div>
            </div>
         </Card>

         <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-none shadow-xl bg-slate-950 text-white p-8 md:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-2">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Your Admissions Advisor</h4>
               <div className="flex items-center gap-4 mt-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center font-black text-xs">{getInitials(student?.counselorName || 'A')}</div>
                  <div className="overflow-hidden">
                    <p className="text-lg md:text-xl font-black truncate">{student?.counselorName || 'Admissions Team'}</p>
                    <p className="text-[9px] font-black uppercase text-slate-500">Assigned Expert</p>
                  </div>
               </div>
            </div>
            <Button variant="outline" className="w-full h-12 rounded-xl text-[9px] font-black uppercase tracking-widest border-slate-800 text-white hover:bg-white hover:text-slate-950">Secure Line</Button>
         </Card>
      </div>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 dark:bg-slate-900 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-xl md:text-2xl font-black uppercase tracking-tight dark:text-white">Authorized dossier</DialogTitle>
            <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Verified academic and identity record</DialogDescription>
          </DialogHeader>
          {student && <StudentDossierContent student={student} />}
          <DialogFooter>
            <Button onClick={() => setIsDetailOpen(false)} className="w-full h-12 rounded-xl bg-slate-950 dark:bg-white dark:text-slate-950 font-black uppercase text-[10px]">Close dossier</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StudentDossierContent({ student }: { student: Student }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 py-6 md:py-8">
      <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Legal Identity</p>
            <p className="text-sm font-black dark:text-white">{student.name || "Unnamed Student"}</p>
            <p className="text-[10px] font-bold text-slate-400 truncate">{student.email}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center md:text-left">
                <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Academic Program</p>
                <p className="text-xs font-black dark:text-white">{student.program || "TBD"}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center md:text-left">
                <p className="text-[9px] font-black uppercase text-slate-400 mb-1">System Status</p>
                <Badge className="bg-primary/10 text-primary border-none text-[8px] uppercase">{student.status || "Created"}</Badge>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Authorized Destination</p>
            <p className="text-sm font-black dark:text-white truncate">{student.university || "Pending Selection"}</p>
            <p className="text-[10px] font-bold text-slate-400 truncate">{student.course || "Pending Course"}</p>
          </div>
      </div>

      <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <p className="text-[9px] font-black uppercase text-slate-400 mb-1">Financial Sponsorship</p>
            <p className="text-xs font-black dark:text-white">{student.sponsorship || "TBD"}</p>
          </div>
          
          <div className="space-y-4">
            <p className="text-[9px] font-black uppercase text-slate-400 mb-1 tracking-widest">Dossier Verification Status</p>
            <div className="grid grid-cols-1 gap-2">
                {student.documentsStatus && Object.entries(student.documentsStatus).map(([key, val]) => (
                  <div key={key} className="flex justify-between items-center p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-50 dark:border-slate-800">
                      <span className="text-[9px] md:text-[10px] font-bold uppercase dark:text-slate-300 truncate mr-2">{key.replace(/([A-Z])/g, ' $1')}</span>
                      {val ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <AlertCircle className="w-4 h-4 text-slate-300 shrink-0" />}
                  </div>
                ))}
            </div>
          </div>

          {student.visaRefusal && (
            <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
              <p className="text-[9px] font-black uppercase text-red-500 mb-1">Visa History Intelligence</p>
              <p className="text-[10px] font-medium text-red-800 dark:text-red-400">{student.visaRefusal}</p>
            </div>
          )}
      </div>
    </div>
  );
}

function StudentEditContent({ student, onSave }: { student: Student, onSave: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState<Partial<Student>>({ ...student });
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);

  useEffect(() => {
    onSnapshot(query(collection(db, "users"), where("role", "==", "counselor")), (snap) => {
      setCounselors(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });
    onSnapshot(query(collection(db, "users"), where("role", "==", "student")), (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });
    onSnapshot(query(collection(db, "schools"), orderBy("name", "asc")), (snap) => {
      setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });
  }, []);

  const handleSave = async () => {
    try {
      const counselor = counselors.find(c => c.uid === form.counselorId);
      await updateDoc(doc(db, "students", student.id), {
        ...form,
        counselorName: counselor?.name || form.counselorName || "Unassigned",
        lastContacted: Timestamp.now()
      });
      toast({ title: "Authorized Portfolio Updated" });
      onSave();
    } catch (e: any) {
      toast({ variant: "destructive", title: "Save Failed", description: e.message });
    }
  };

  const currentSchoolProgrammes = schools.find(s => s.name === form.university)?.programmes || [];

  return (
    <div className="space-y-6 md:space-y-8 py-4 md:py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          <div className="space-y-6">
            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">Full Legal Name</Label>
                <Input className="w-full" value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">Authorized User Account</Label>
                <Select value={form.linkedUserId || "unlinked"} onValueChange={(v) => {
                   const u = users.find(x => x.uid === v);
                   setForm({
                     ...form, 
                     linkedUserId: v === "unlinked" ? "" : v,
                     name: v !== "unlinked" && !form.name ? u?.name : form.name,
                     email: v !== "unlinked" && !form.email ? u?.email : form.email
                   });
                }}>
                   <SelectTrigger className="w-full"><SelectValue placeholder="Sync with portal user..." /></SelectTrigger>
                   <SelectContent>
                      <SelectItem value="unlinked">No Linked Account</SelectItem>
                      {users.map(u => (
                        <SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>
                      ))}
                   </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">Authorized University</Label>
                <Select value={form.university || ""} onValueChange={v => setForm({...form, university: v, course: ""})}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Identify Institution..." /></SelectTrigger>
                  <SelectContent>
                      {schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">programme catalog</Label>
                <Select value={form.course || ""} onValueChange={v => setForm({...form, course: v})}>
                  <SelectTrigger className="w-full" disabled={!form.university}><SelectValue placeholder="Identify programme..." /></SelectTrigger>
                  <SelectContent>
                      {currentSchoolProgrammes.map(p => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400">Admissions Advisor</Label>
              <Select value={form.counselorId || ""} onValueChange={v => setForm({...form, counselorId: v})}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Identify Staff Portfolio..." /></SelectTrigger>
                <SelectContent>
                  {counselors.map(c => <SelectItem key={c.uid} value={c.uid}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-slate-400">System Status</Label>
                <Select value={form.status || "Created"} onValueChange={(v: any) => setForm({...form, status: v})}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                      {['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted', 'Disqualified'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
            </div>
            <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase text-slate-400">Authorized Dossier Verification</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.keys(form.documentsStatus || {}).map((key) => (
                      <div key={key} className="flex items-center space-x-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border">
                        <Checkbox checked={!!(form.documentsStatus as any)?.[key]} onCheckedChange={(v) => setForm({...form, documentsStatus: {...form.documentsStatus, [key]: !!v}})} />
                        <Label className="text-[9px] font-bold uppercase truncate">{key.replace(/([A-Z])/g, ' $1')}</Label>
                      </div>
                  ))}
                </div>
            </div>
          </div>
      </div>
      <Button onClick={handleSave} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-xl">Synchronize Dossier Changes</Button>
    </div>
  );
}

function ChatPanel({ student, onClose }: { student: Student, onClose: () => void }) {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile || !student) return;
    const findChat = async () => {
      const q = query(collection(db, "chats"), where("participants", "array-contains", profile.uid));
      const snap = await getDocs(q);
      const existing = snap.docs.find(d => d.data().participants.includes(student.linkedUserId || student.id));
      if (existing) setChatId(existing.id);
      else {
        const newChat = await addDoc(collection(db, "chats"), {
          participants: [profile.uid, student.linkedUserId || student.id],
          studentName: student.name || "Unknown Student",
          counselorName: profile.name || "Admissions Team",
          createdAt: Timestamp.now()
        });
        setChatId(newChat.id);
      }
    };
    findChat();
  }, [student, profile]);

  useEffect(() => {
    if (!chatId) return;
    return onSnapshot(query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc")), (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage)));
    });
  }, [chatId]);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;
    await addDoc(collection(db, "chats", chatId, "messages"), {
      senderId: profile?.uid,
      senderName: profile?.name || "Personnel",
      text: newMessage,
      createdAt: Timestamp.now()
    });
    setNewMessage("");
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
       <div className="p-4 md:p-6 bg-white dark:bg-slate-900 border-b dark:border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs shrink-0">{getInitials(student.name)}</div>
             <div className="overflow-hidden">
                <p className="text-sm font-black uppercase leading-none mb-1 dark:text-white truncate">{student.name || "Unnamed Student"}</p>
                <p className="text-[9px] font-black text-slate-400 uppercase">Authorized Secure Line</p>
             </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-10 w-10"><X className="w-5 h-5" /></Button>
       </div>
       <ScrollArea className="flex-1 p-4 md:p-6">
          <div className="space-y-4">
             {messages.map(m => (
               <div key={m.id} className={cn("max-w-[85%] p-3 md:p-4 rounded-2xl text-[11px] md:text-xs font-medium leading-relaxed", m.senderId === profile?.uid ? "ml-auto bg-primary text-white rounded-tr-none" : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none")}>
                  {m.text}
               </div>
             ))}
             <div ref={scrollRef}></div>
          </div>
       </ScrollArea>
       <form onSubmit={handleSend} className="p-4 md:p-6 bg-white dark:bg-slate-900 border-t dark:border-slate-800 flex gap-2 md:gap-4">
          <Input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type a response..." className="h-12 rounded-xl bg-slate-50 dark:bg-slate-950 border-none px-6 dark:text-white flex-1" />
          <Button type="submit" size="icon" className="h-12 w-12 rounded-xl bg-primary text-white shrink-0 shadow-lg shadow-primary/20"><Send className="w-5 h-5" /></Button>
       </form>
    </div>
  );
}
