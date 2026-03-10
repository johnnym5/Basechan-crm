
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
  writeBatch,
  arrayUnion,
  arrayRemove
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
  StudentSource,
  SchoolProgramme
} from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { 
  Users, 
  LayoutDashboard, 
  Search,
  CheckCircle2,
  Wallet,
  Plus,
  Settings,
  LogOut,
  BarChart3,
  Bell,
  Zap,
  Mail,
  ShieldCheck,
  Edit,
  ArrowRight,
  Globe,
  TrendingUp,
  Clock,
  GraduationCap,
  MessageSquare,
  Download,
  Upload,
  Database,
  X,
  Building2,
  Activity,
  School,
  Send,
  Phone,
  User,
  AlertCircle,
  CheckCircle,
  Lightbulb,
  ArrowUpRight,
  FileSpreadsheet,
  FileText,
  Loader2,
  Trash2,
  UserCheck,
  Briefcase,
  Monitor,
  FileCheck,
  ChevronDown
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
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselNext, 
  CarouselPrevious 
} from "@/components/ui/carousel";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { useTab } from "@/context/TabContext";
import { cn, getInitials } from "@/lib/utils";
import { signOut } from "firebase/auth";
import { format, differenceInDays } from "date-fns";
import * as XLSX from 'xlsx';
import POFPage from "./pof/page";
import { analyzeBankStatement } from "@/ai/flows/analyze-bank-statement";

export default function DashboardPage() {
  const { activeTab, setActiveTab } = useTab();
  const { profile, isAdmin, isStudent } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (!isAdmin) return;
    
    const q = query(collection(db, "notifications"), where("status", "==", "unread"), limit(20));
    const unsubscribeNotifications = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setNotifications(data);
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
          status: 'Created',
          source: 'Organic',
          country: 'TBD',
          counselorId: counselorId || '',
          counselorName: counselor?.name || 'Unassigned',
          lastContacted: Timestamp.now(),
          isArchived: false,
          linkedUserId: userId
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
            {activeTab === 'admin' && <ShieldCheck className="w-6 h-6" />}
            {activeTab === 'settings' && <Settings className="w-6 h-6" />}
            {activeTab === 'reports' && <BarChart3 className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {isStudent && activeTab === 'overview' ? 'My Hub' : 
               activeTab === 'overview' ? 'BSIhub Overview' : 
               activeTab === 'students' ? 'Student Hub' :
               activeTab === 'admin' ? 'Counselor Hub' :
               activeTab.toUpperCase()}
            </h1>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">
              {isStudent ? 'Student Terminal' : 'Multipurpose Agency ERP'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {isAdmin && (
            <Popover>
              <PopoverTrigger asChild>
                <button className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-primary transition-colors relative">
                  <Bell className="w-5 h-5" />
                  {notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0 rounded-2xl overflow-hidden shadow-2xl" align="end">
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
                           <Button onClick={() => handleNotificationAction(notif.id, notif.userId, 'counselor')} size="sm" variant="outline" className="text-[9px] font-bold h-7">Counsellor</Button>
                           <Button onClick={() => handleNotificationAction(notif.id, notif.userId, 'admin')} size="sm" variant="outline" className="text-[9px] font-bold h-7">Admin</Button>
                        </div>
                        <div className="pt-2 border-t border-slate-50 dark:border-slate-800">
                          <Select onValueChange={(v) => handleNotificationAction(notif.id, notif.userId, 'student', v)}>
                             <SelectTrigger className="h-8 text-[9px] font-bold uppercase">
                               <SelectValue placeholder="Promote to Student & Assign Counselor" />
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
          )}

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
              <DropdownMenuItem onClick={() => setActiveTab('settings')}><Settings className="w-4 h-4 mr-2" /> Profile</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-500" onClick={handleLogout}><LogOut className="w-4 h-4 mr-2" /> Sign Out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto scrollbar-hide pb-24 md:pb-8 p-6">
        <div className="max-w-7xl mx-auto w-full">
          {activeTab === "overview" && (isStudent ? <MyHubView /> : <OverviewView />)}
          {activeTab === "students" && <StudentsHubView />}
          {activeTab === "pof" && <POFPage />}
          {activeTab === "reports" && <IntelligenceView />}
          {activeTab === "admin" && isAdmin && <AdminCenterView />}
          {activeTab === "settings" && <SettingsView handleLogout={handleLogout} />}
        </div>
      </main>
    </div>
  );
}

function MyHubView() {
  const { profile } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [pof, setPof] = useState<POFRecord | null>(null);
  const { setActiveTab } = useTab();

  useEffect(() => {
    const q = query(collection(db, "students"), where("email", "==", profile?.email || ''), limit(1));
    const unsubscribe = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        setStudent({ id: snap.docs[0].id, ...snap.docs[0].data() } as Student);
      }
    });

    const pofQ = query(collection(db, "pof_records"), where("studentId", "in", [profile?.uid || '', student?.id || '']), limit(1));
    const unsubscribePof = onSnapshot(pofQ, (snap) => {
      if (!snap.empty) {
        setPof({ id: snap.docs[0].id, ...snap.docs[0].data() } as POFRecord);
      }
    });

    return () => { unsubscribe(); unsubscribePof(); };
  }, [profile, student?.id]);

  const tips = [
    { title: "Complete Profile", text: "Ensure your GPA and transcript details are up to date for faster processing.", icon: <Edit className="w-5 h-5" /> },
    { title: "Proof of Funds", text: "Start organizing your financial documents early to avoid visa delays.", icon: <Wallet className="w-5 h-5" /> },
    { title: "Message Counselor", text: "Have questions? Chat with your assigned counselor directly in the terminal.", icon: <MessageSquare className="w-5 h-5" /> },
    { title: "Upload Passport", text: "A clear passport scan is required for all initial applications.", icon: <Upload className="w-5 h-5" /> }
  ];

  const getProgress = (status: string) => {
    switch (status) {
      case 'Created': return 10;
      case 'Welcome Message': return 20;
      case 'Welcome Call': return 30;
      case 'Counselling Booked': return 40;
      case 'Counselling Done': return 60;
      case 'Converted': return 100;
      default: return 5;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Zap className="w-48 h-48" />
        </div>
        <div className="relative z-10 space-y-4">
          <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-none px-4 py-1 text-[10px] font-black uppercase tracking-widest">Active Application Node</Badge>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Welcome to Your Hub, {profile?.name}</h2>
          <p className="text-slate-500 max-w-xl font-medium">Tracking your journey to {student?.university || 'your dream university'} in {student?.country || 'Destination'}. Your counselor {student?.counselorName} is standing by.</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-50 dark:border-slate-800">
              <CardTitle className="text-base font-black uppercase tracking-widest">Pipeline Progress</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                   <p className="text-[10px] font-black uppercase text-slate-400">Current Phase: {student?.status}</p>
                   <p className="text-2xl font-black">{getProgress(student?.status || '')}%</p>
                </div>
                <Progress value={getProgress(student?.status || '')} className="h-4 rounded-full bg-slate-50 dark:bg-slate-800" />
              </div>
              <div className="flex justify-between overflow-x-auto gap-4 pb-2">
                 {['Created', 'Welcome Message', 'Welcome Call', 'Counselling Booked', 'Counselling Done', 'Converted'].map((s, i) => (
                   <div key={s} className={cn("text-center space-y-2 min-w-[80px]", student?.status === s ? "opacity-100" : "opacity-30")}>
                      <div className={cn("mx-auto w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold", student?.status === s ? "bg-primary text-white" : "bg-slate-100 text-slate-400")}>{i+1}</div>
                      <p className="text-[8px] font-black uppercase tracking-tighter">{s}</p>
                   </div>
                 ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Card className="rounded-3xl border-none shadow-xl bg-slate-950 text-white p-8">
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Academic Target</h4>
                   <div className="space-y-1">
                      <p className="text-lg font-black">{student?.university || 'Selecting Institution...'}</p>
                      <p className="text-xs text-slate-400 font-medium">{student?.course || 'Programme TBD'}</p>
                   </div>
                   <Badge variant="outline" className="border-slate-800 text-[8px] font-black text-slate-500 uppercase">{student?.program || 'N/A'}</Badge>
                </div>
             </Card>

             <Card className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 p-8">
                <div className="space-y-4">
                   <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Financial Status (POF)</h4>
                   {pof ? (
                     <div className="space-y-4">
                        <div className="flex justify-between items-end">
                           <p className="text-2xl font-black">{pof.currency} {pof.currentBalance.toLocaleString()}</p>
                           <p className="text-[10px] font-bold text-slate-400 uppercase">of {pof.requiredAmount.toLocaleString()}</p>
                        </div>
                        <Progress value={(pof.currentBalance / pof.requiredAmount) * 100} className="h-2" />
                        <p className="text-[8px] font-black uppercase text-slate-400">Last Verified: {pof.updatedAt ? format(pof.updatedAt.toDate(), 'MMM d, yyyy') : 'Pending'}</p>
                     </div>
                   ) : (
                     <p className="text-xs text-slate-400 font-medium italic">POF Tracker not yet initialized for your record.</p>
                   )}
                </div>
             </Card>
          </div>
        </div>

        <div className="space-y-8">
           <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-2">Knowledge Base & Tips</h4>
              <Carousel className="w-full">
                <CarouselContent>
                  {tips.map((tip, i) => (
                    <CarouselItem key={i}>
                      <Card className="bg-primary text-white border-none rounded-3xl p-6 h-48 flex flex-col justify-between">
                         <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">{tip.icon}</div>
                         <div className="space-y-1">
                            <h5 className="font-bold text-sm uppercase">{tip.title}</h5>
                            <p className="text-[10px] text-white/70 leading-relaxed">{tip.text}</p>
                         </div>
                      </Card>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <div className="flex gap-2 mt-4 justify-end">
                  <CarouselPrevious className="relative left-0 translate-y-0" />
                  <CarouselNext className="relative right-0 translate-y-0" />
                </div>
              </Carousel>
           </div>

           <Card className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
              <CardHeader className="p-6 bg-slate-50 dark:bg-slate-800/50">
                 <h4 className="text-[10px] font-black uppercase tracking-widest">Assigned Advisor</h4>
              </CardHeader>
              <CardContent className="p-6">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center text-primary font-black text-xs">
                       {getInitials(student?.counselorName || 'Admissions Team')}
                    </div>
                    <div>
                       <p className="text-sm font-black text-slate-900 dark:text-white">{student?.counselorName || 'Admissions Team'}</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Intake Counselor</p>
                    </div>
                 </div>
                 <Button onClick={() => setActiveTab('students')} variant="outline" className="w-full mt-6 h-12 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                    <Send className="w-3 h-3" /> Initialize Secure Chat
                 </Button>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

function OverviewView() {
  const { isAdmin, profile } = useAuth();
  const { setActiveTab } = useTab();
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    visaApproved: 0,
    staleLeads: 0,
    totalPof: 0
  });
  const [availableSchools, setAvailableSchools] = useState<PartnerSchool[]>([]);

  useEffect(() => {
    let q;
    if (isAdmin || profile?.permissions?.canViewAllData) {
      q = collection(db, "students");
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }
        
    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student)).filter(s => !s.isArchived);
      const now = new Date();
      const staleCount = data.filter(s => {
        const lastDate = s.lastContacted?.toDate() || now;
        return differenceInDays(now, lastDate) >= 7;
      }).length;
      
      setMetrics(prev => ({
        ...prev,
        totalStudents: data.length,
        visaApproved: data.filter(s => s.status === 'Converted').length,
        staleLeads: staleCount
      }));
    });

    const schoolsQ = query(collection(db, "schools"), limit(4));
    const unsubscribeSchools = onSnapshot(schoolsQ, (snap) => {
      setAvailableSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });

    return () => { unsubscribeStudents(); unsubscribeSchools(); };
  }, [isAdmin, profile]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="flex flex-col md:flex-row md:items-center gap-6 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner text-2xl font-black">
          {getInitials(profile?.name || 'S')}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight uppercase tracking-tight">Welcome, {profile?.name || 'Staff'}</h2>
          <p className="text-sm text-slate-500 font-bold tracking-widest uppercase mt-1">Agency Management Terminal</p>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Students" value={metrics.totalStudents} icon={<Users className="w-6 h-6" />} color="bg-primary text-white" onClick={() => setActiveTab('students')} />
        <MetricCard title="Converted" value={metrics.visaApproved} icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />} color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" onClick={() => setActiveTab('students')} />
        <MetricCard title="Stale Leads" value={metrics.staleLeads} icon={<Clock className="w-6 h-6 text-red-600" />} color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" subValue="7+ days" onClick={() => setActiveTab('students')} />
        <MetricCard title="POF Status" value={metrics.totalPof} icon={<Wallet className="w-6 h-6 text-amber-600" />} color="bg-white dark:bg-slate-900 text-slate-900 dark:text-white" onClick={() => setActiveTab('pof')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="rounded-3xl border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden h-full">
            <CardHeader className="p-8 border-b border-slate-50 dark:border-slate-800">
               <CardTitle className="text-base font-black uppercase tracking-widest text-slate-900 dark:text-white">Quarterly Performance</CardTitle>
            </CardHeader>
            <CardContent className="p-8">
               <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[{name: 'Q1', s: 40}, {name: 'Q2', s: 70}, {name: 'Q3', s: 110}, {name: 'Q4', s: 150}]}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                       <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                       <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                       <Area type="monotone" dataKey="s" stroke="#2463eb" strokeWidth={4} fill="#2463eb10" />
                    </AreaChart>
                  </ResponsiveContainer>
               </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-8">
           <Card className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
              <CardHeader className="p-6 bg-slate-50 dark:bg-slate-800/50">
                 <h4 className="text-[10px] font-black uppercase tracking-widest">Institutional Directory</h4>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                 {availableSchools.map((s, i) => (
                   <div key={i} className="flex items-center justify-between group cursor-pointer" onClick={() => setActiveTab('admin')}>
                      <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all"><Building2 className="w-4 h-4" /></div>
                         <div>
                            <p className="text-xs font-bold text-slate-800 dark:text-white">{s.name}</p>
                            <p className="text-[9px] font-medium text-slate-400 uppercase">{s.country}</p>
                         </div>
                      </div>
                   </div>
                 ))}
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}

function IntelligenceView() {
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheets, setSheets] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [sheetData, setSheetData] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProcessing(true);
    
    // Check if it's a binary file (PDF/Word) vs Spreadsheet
    if (file.name.match(/\.(pdf|docx?)$/i)) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUri = event.target?.result as string;
        try {
          const result = await analyzeBankStatement({ documentDataUri: dataUri });
          toast({ title: "Deep Scan Complete", description: "Document intelligence extracted successfully." });
          // In a real scenario, we'd map this data to the state
          console.log("AI Extracted:", result);
        } catch (err: any) {
          toast({ variant: "destructive", title: "Intelligence Failure", description: err.message });
        } finally {
          setProcessing(false);
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    // Handle Spreadsheet
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target?.result as ArrayBuffer);
      const wb = XLSX.read(data, { type: 'array' });
      setWorkbook(wb);
      setSheets(wb.SheetNames);
      setSelectedSheet(wb.SheetNames[0]);
      parseSheet(wb, wb.SheetNames[0]);
      setProcessing(false);
    };
    reader.readAsArrayBuffer(file);
  };

  const parseSheet = (wb: XLSX.WorkBook, sheetName: string) => {
    const ws = wb.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
    if (data.length > 0) {
      const detectedHeaders = (data[0] as any[]).map(h => String(h).trim());
      setHeaders(detectedHeaders);
      
      const jsonData = XLSX.utils.sheet_to_json(ws);
      setSheetData(jsonData);

      // Intelligent mapping
      const newMapping: Record<string, string> = {};
      Object.entries(FUZZY_HEADER_MAP).forEach(([key, aliases]) => {
        const found = detectedHeaders.find(h => aliases.includes(h.toLowerCase()));
        if (found) newMapping[key] = found;
      });
      setMapping(newMapping);
    }
  };

  const handleImport = async () => {
    if (sheetData.length === 0) return;
    setProcessing(true);
    
    try {
      const batch = writeBatch(db);
      sheetData.forEach(row => {
        const studentData: any = {
          lastContacted: Timestamp.now(),
          isArchived: false,
          status: 'Created',
          source: 'Organic'
        };

        Object.entries(mapping).forEach(([key, header]) => {
          if (row[header]) studentData[key] = row[header];
        });

        if (studentData.name && studentData.email) {
          const newDocRef = doc(collection(db, "students"));
          batch.set(newDocRef, studentData);
        }
      });

      await batch.commit();
      toast({ title: "Import Successful", description: `${sheetData.length} records processed.` });
      setWorkbook(null);
      setSheetData([]);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Import Failed", description: err.message });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-primary rounded-2xl shadow-lg shadow-primary/20"><FileSpreadsheet className="w-8 h-8 text-white" /></div>
             <div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Intelligence Terminal</h2>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Multi-Sheet Document & Data Scanner</p>
             </div>
          </div>
          
          <div className="p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] bg-slate-50/50 dark:bg-slate-800/20 flex flex-col items-center justify-center text-center space-y-4 transition-all hover:border-primary/50 group">
             <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 shadow-xl flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform"><Upload className="w-8 h-8" /></div>
             <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white">Drop agency workbooks or documents here</p>
                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest italic">Supports .xlsx, .doc, .pdf, and .csv formats</p>
             </div>
             <input type="file" accept=".xlsx, .xls, .csv, .doc, .docx, .pdf" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
          </div>
        </div>
      </section>

      {workbook && (
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
          <CardHeader className="p-10 border-b border-slate-50 dark:border-slate-800 bg-slate-50/30">
            <div className="flex justify-between items-center">
               <div className="space-y-1">
                  <CardTitle className="text-xl font-black uppercase">Intelligence Scan Result</CardTitle>
                  <CardDescription className="text-[10px] font-bold uppercase tracking-widest">Detecting sheet structures and mapping academic fields</CardDescription>
               </div>
               <Select value={selectedSheet} onValueChange={(v) => { setSelectedSheet(v); parseSheet(workbook, v); }}>
                  <SelectTrigger className="w-64 h-12 rounded-xl bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"><SelectValue placeholder="Switch Sheet" /></SelectTrigger>
                  <SelectContent>
                    {sheets.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
               </Select>
            </div>
          </CardHeader>
          <CardContent className="p-10 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               {Object.keys(FUZZY_HEADER_MAP).map(key => (
                 <div key={key} className="space-y-3">
                    <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{key.replace(/([A-Z])/g, ' $1')}</Label>
                    <Select value={mapping[key]} onValueChange={(v) => setMapping({...mapping, [key]: v})}>
                       <SelectTrigger className={cn("h-12 rounded-xl bg-white dark:bg-slate-800", mapping[key] ? "border-primary/50 bg-primary/5" : "border-slate-200 dark:border-slate-700")}>
                          <SelectValue placeholder={`Map ${key}...`} />
                       </SelectTrigger>
                       <SelectContent>
                          {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                       </SelectContent>
                    </Select>
                 </div>
               ))}
            </div>

            <div className="space-y-4">
               <div className="flex justify-between items-center px-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sheet Preview ({sheetData.length} records detected)</h4>
                  <div className="flex gap-2">
                     <Badge variant="outline" className="text-[9px] font-black">{selectedSheet}</Badge>
                     <Badge className="bg-emerald-50 text-emerald-600 border-none text-[9px] font-black uppercase">{headers.length} Headers</Badge>
                  </div>
               </div>
               <div className="rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                       <TableRow>
                          {headers.slice(0, 5).map(h => <TableHead key={h} className="text-[9px] font-black uppercase">{h}</TableHead>)}
                          <TableHead className="text-[9px] font-black uppercase">...</TableHead>
                       </TableRow>
                    </TableHeader>
                    <TableBody>
                       {sheetData.slice(0, 5).map((row, i) => (
                         <TableRow key={i}>
                            {headers.slice(0, 5).map(h => <TableCell key={h} className="text-xs font-medium text-slate-600 dark:text-slate-400">{row[h] || '-'}</TableCell>)}
                            <TableCell>...</TableCell>
                         </TableRow>
                       ))}
                    </TableBody>
                  </Table>
               </div>
            </div>
          </CardContent>
          <CardFooter className="p-10 bg-slate-50/50 dark:bg-slate-800/20 flex justify-end gap-4 border-t border-slate-50 dark:border-slate-800">
             <Button variant="ghost" className="rounded-xl font-bold uppercase tracking-widest text-[10px]" onClick={() => setWorkbook(null)}>Discard Node</Button>
             <Button 
               disabled={processing}
               onClick={handleImport}
               className="h-14 px-10 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[10px] gap-3 shadow-xl shadow-primary/20"
             >
                {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5" />}
                Inject Into Agency CRM
             </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}

const FUZZY_HEADER_MAP: Record<string, string[]> = {
  name: ["name", "full name", "student name", "student", "candidate", "full_name", "first name", "names"],
  email: ["email", "e-mail", "email address", "email_address", "contact email"],
  country: ["country", "destination", "target country", "country of interest", "target_country", "location"],
  course: ["course", "program", "programme", "course of interest", "intended course", "intended_course", "study"],
  cgpa: ["cgpa", "gpa", "grade", "academic grade", "academic_grade", "result"],
  phoneNumber: ["phone", "number", "mobile", "contact", "phone number", "phone_number", "whatsapp"]
};

const PIPELINE_STAGES: StudentStatus[] = [
  'Created', 
  'Welcome Message', 
  'Welcome Call', 
  'Counselling Booked', 
  'Counselling Done', 
  'Converted', 
  'Disqualified', 
  'Other'
];

function StudentsHubView() {
  const [students, setStudents] = useState<Student[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchUni, setSearchUni] = useState("");
  const [searchCourse, setSearchCourse] = useState("");
  const { toast } = useToast();
  const { profile, isAdmin, isStudent, isCounselor } = useAuth();
  
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // Unified Chat Panel State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatStudent, setActiveChatStudent] = useState<Student | null>(null);

  // Pipeline Filtering State
  const [activeSource, setActiveSource] = useState<'All' | 'Organic' | 'In Organic'>('All');
  const [activeStage, setActiveStage] = useState<StudentStatus | 'ALL'>('ALL');

  const [formStudent, setFormStudent] = useState<Partial<Student>>({ 
    name: "", 
    email: "", 
    country: "", 
    university: "",
    course: "",
    status: "Created",
    source: "Organic",
    linkedUserId: "",
    program: "Msc",
    startMonth: "September",
    startYear: "2024",
    sponsorship: "Self-funded",
    visaRefusal: "",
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

  useEffect(() => {
    let q;
    if (isAdmin || profile?.permissions?.canViewAllData) {
      q = query(collection(db, "students"), orderBy("lastContacted", "desc"));
    } else if (isStudent) {
      q = query(collection(db, "students"), where("email", "==", profile?.email || ''));
    } else {
      q = query(collection(db, "students"), where("counselorId", "==", profile?.uid || ''));
    }

    const unsubscribeStudents = onSnapshot(q, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Student[]);
    });

    const usersQ = query(collection(db, "users"), where("role", "in", ["student", "user"]));
    const unsubscribeUsers = onSnapshot(usersQ, (snap) => {
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });

    const schoolsQ = query(collection(db, "schools"), orderBy("name", "asc"));
    const unsubscribeSchools = onSnapshot(schoolsQ, (snap) => {
      setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });

    return () => { unsubscribeStudents(); unsubscribeUsers(); unsubscribeSchools(); };
  }, [isAdmin, isStudent, profile]);

  const filtered = useMemo(() => {
    return students.filter(s => {
      if (s.isArchived) return false;
      const nameMatch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
      const uniMatch = (s.university || "").toLowerCase().includes(searchUni.toLowerCase());
      const courseMatch = (s.course || "").toLowerCase().includes(searchCourse.toLowerCase());
      
      const sourceMatch = activeSource === 'All' || s.source === activeSource;
      const stageMatch = activeStage === 'ALL' || s.status === activeStage;

      return nameMatch && uniMatch && courseMatch && sourceMatch && stageMatch;
    });
  }, [students, searchTerm, searchUni, searchCourse, activeSource, activeStage]);

  const counts = useMemo(() => {
    const res = {
      all: students.filter(s => !s.isArchived).length,
      organic: students.filter(s => !s.isArchived && s.source === 'Organic').length,
      inOrganic: students.filter(s => !s.isArchived && s.source === 'In Organic').length,
      stages: {} as Record<string, number>
    };
    
    PIPELINE_STAGES.forEach(stage => {
      res.stages[stage] = students.filter(s => !s.isArchived && s.status === stage).length;
    });

    return res;
  }, [students]);

  const selectedUniData = schools.find(s => s.name === formStudent.university);

  const handleArchiveStudent = async (studentId: string) => {
    if (confirm("Move this lead to archives? It will be removed from your active CRM.")) {
      await updateDoc(doc(db, "students", studentId), { isArchived: true, lastContacted: Timestamp.now() });
      toast({ title: "Lead Archived", description: "Record has been removed from active terminal." });
    }
  };

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const years = Array.from({ length: 7 }, (_, i) => (2024 + i).toString());

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 animate-in slide-in-from-bottom-2 duration-500 overflow-hidden">
      {/* CRM Main List */}
      <div className={cn("flex-1 space-y-6 overflow-y-auto pr-2 pb-8", isChatOpen ? "hidden lg:block" : "block")}>
        
        {/* Pipeline Filter Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 space-y-6 shadow-sm">
           {/* Top Row: Source */}
           <div className="flex items-center gap-8 border-b border-slate-50 dark:border-slate-800 pb-4">
              {['All', 'Organic', 'In Organic'].map(source => (
                <button 
                  key={source} 
                  onClick={() => setActiveSource(source as any)}
                  className={cn(
                    "flex items-center gap-2 pb-2 text-xs font-bold uppercase tracking-widest transition-all relative",
                    activeSource === source ? "text-primary border-b-2 border-primary" : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {source}
                  <Badge variant="secondary" className="text-[9px] h-5 min-w-[20px] px-1 font-black bg-slate-100/50 text-slate-500 border-none">
                    {source === 'All' ? counts.all : source === 'Organic' ? counts.organic : counts.inOrganic}
                  </Badge>
                </button>
              ))}
           </div>

           {/* Bottom Row: Stages */}
           <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => setActiveStage('ALL')}
                className={cn(
                  "px-4 h-9 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  activeStage === 'ALL' ? "bg-primary text-white" : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                )}
              >
                ALL ({counts.all})
              </button>
              {PIPELINE_STAGES.map(stage => (
                <button 
                  key={stage} 
                  onClick={() => setActiveStage(stage)}
                  className={cn(
                    "px-4 h-9 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                    activeStage === stage ? "bg-primary text-white border-primary" : "bg-white dark:bg-slate-800 text-slate-500 border-slate-100 dark:border-slate-700 hover:border-primary/30"
                  )}
                >
                  {stage.toUpperCase()} ({counts.stages[stage]})
                </button>
              ))}
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sticky top-0 bg-background z-10 py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search student name..." className="pl-10 h-12 rounded-xl dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Filter by university..." className="pl-10 h-12 rounded-xl dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white" value={searchUni} onChange={(e) => setSearchUni(e.target.value)} />
          </div>
          <div className="relative">
            <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Filter by course..." className="pl-10 h-12 rounded-xl dark:bg-slate-800 border-slate-200 dark:border-slate-700 dark:text-white" value={searchCourse} onChange={(e) => setSearchCourse(e.target.value)} />
          </div>
          {!isStudent && (
            <Button onClick={() => {
              setFormStudent({
                name: "", email: "", country: "", university: "", course: "", status: "Created", source: "Organic", linkedUserId: "",
                program: "Msc", startMonth: "September", startYear: "2024", sponsorship: "Self-funded", visaRefusal: "",
                documentsStatus: {
                  degreeCertificate: false, academicTranscripts: false, cv: false, englishTest: false,
                  passportDataPage: false, academicReferenceLetter: false, professionalReferenceLetter: false, marriageCertificate: false
                }
              });
              setIsAddOpen(true);
            }} className="h-12 rounded-xl bg-primary text-white font-bold uppercase tracking-widest text-[10px] gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> New Student Prospect
            </Button>
          )}
        </div>

        <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-slate-900 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
               <TableRow>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Student Information</TableHead>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">University / Program</TableHead>
                  <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Actions</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {filtered.map(s => (
                 <TableRow key={s.id} className={cn("hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer", activeChatStudent?.id === s.id && "bg-primary/5")}>
                    <TableCell className="px-8 py-6" onClick={() => { setActiveChatStudent(s); setIsChatOpen(true); }}>
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">{getInitials(s.name)}</div>
                          <div>
                             <p className="text-base font-bold text-slate-900 dark:text-white">{s.name}</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{s.email}</p>
                             <div className="flex gap-1 mt-1">
                                <Badge className="text-[7px] py-0 uppercase bg-secondary/10 text-primary border-none">{s.status}</Badge>
                                <Badge variant="outline" className="text-[7px] py-0 uppercase opacity-50">{s.source}</Badge>
                                {!s.linkedUserId && <Badge variant="destructive" className="text-[7px] py-0 uppercase">No Account</Badge>}
                             </div>
                          </div>
                       </div>
                    </TableCell>
                    <TableCell className="px-8 py-6" onClick={() => { setActiveChatStudent(s); setIsChatOpen(true); }}>
                       <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{s.university || 'Not Selected'}</p>
                          <p className="text-[10px] font-medium text-slate-400">{s.course || 'Course TBD'} ({s.program || 'N/A'})</p>
                          <p className="text-[9px] font-black uppercase tracking-tighter text-primary">{s.startMonth} {s.startYear}</p>
                       </div>
                    </TableCell>
                    <TableCell className="px-8 py-6 text-right space-x-2">
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setActiveChatStudent(s); setIsChatOpen(true); }} className={cn("rounded-xl transition-all", activeChatStudent?.id === s.id ? "text-primary bg-primary/10" : "text-slate-400 hover:text-emerald-500")}>
                          <MessageSquare className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedStudent(s); setFormStudent({...s as any}); setIsEditOpen(true); }} className="rounded-xl text-slate-400 hover:text-primary">
                          <Edit className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleArchiveStudent(s.id); }} className="rounded-xl text-slate-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                       </Button>
                    </TableCell>
                 </TableRow>
               ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      {/* Integrated Chat Panel */}
      {isChatOpen && activeChatStudent && (
        <div className="w-full lg:w-[450px] bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-slate-100 dark:border-slate-800 animate-in slide-in-from-right-4 duration-500">
           <ChatPanel student={activeChatStudent} onClose={() => setIsChatOpen(false)} />
        </div>
      )}

      {/* Shared Modals */}
      <Dialog open={isAddOpen || isEditOpen} onOpenChange={(v) => { setIsAddOpen(false); setIsEditOpen(false); }}>
        <DialogContent className="sm:max-w-[800px] rounded-[2.5rem] p-10 bg-white dark:bg-slate-900 border-none shadow-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader className="mb-8">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight dark:text-white">{isEditOpen ? 'Refine Student Node' : 'Initialize New Intake Node'}</DialogTitle>
            <DialogDescription className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Academic, Financial & Document Parameters</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-1">Core Identity</h4>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Link Terminal Account</Label>
                  <Select value={formStudent.linkedUserId} onValueChange={(v) => {
                    const u = users.find(u => u.uid === v);
                    if (u) setFormStudent({...formStudent, linkedUserId: v, name: u.name, email: u.email});
                    else setFormStudent({...formStudent, linkedUserId: v});
                  }}>
                    <SelectTrigger className="h-12 rounded-xl dark:bg-slate-800 dark:border-slate-700 dark:text-white"><SelectValue placeholder="Link existing user..." /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Manual Proxy (No Account)</SelectItem>
                      {users.map(u => <SelectItem key={u.uid} value={u.uid}>{u.name} ({u.email})</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Student Name</Label>
                    <Input value={formStudent.name} onChange={e => setFormStudent({...formStudent, name: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Email Address</Label>
                    <Input value={formStudent.email} onChange={e => setFormStudent({...formStudent, email: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-400">Lead Status</Label>
                      <Select value={formStudent.status} onValueChange={(v: StudentStatus) => setFormStudent({...formStudent, status: v})}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                           {PIPELINE_STAGES.map(stage => (
                             <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                           ))}
                        </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-400">Lead Source</Label>
                      <Select value={formStudent.source} onValueChange={(v: StudentSource) => setFormStudent({...formStudent, source: v})}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                           <SelectItem value="Organic">Organic</SelectItem>
                           <SelectItem value="In Organic">In Organic</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-1">Academic Pathing</h4>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Target Institution</Label>
                  <Select value={formStudent.university} onValueChange={(v) => {
                    const uni = schools.find(s => s.name === v);
                    setFormStudent({...formStudent, university: v, country: uni?.country || "", course: ""});
                  }}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Identify School..." /></SelectTrigger>
                    <SelectContent>{schools.map(s => <SelectItem key={s.id} value={s.name}>{s.name} ({s.country})</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Specific Course</Label>
                  <Select disabled={!formStudent.university} value={formStudent.course} onValueChange={(v) => setFormStudent({...formStudent, course: v})}>
                    <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select degree..." /></SelectTrigger>
                    <SelectContent>{selectedUniData?.programmes.filter(p => p.status === 'Available').map(p => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-400">Academic Program</Label>
                      <Select value={formStudent.program} onValueChange={(v: AcademicProgram) => setFormStudent({...formStudent, program: v})}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Msc">Msc (Masters)</SelectItem>
                          <SelectItem value="Bsc">Bsc (Bachelors)</SelectItem>
                          <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                          <SelectItem value="PG">PG (Postgraduate)</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-400">Sponsorship Node</Label>
                      <Select value={formStudent.sponsorship} onValueChange={(v: SponsorshipType) => setFormStudent({...formStudent, sponsorship: v})}>
                        <SelectTrigger className="h-12 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Self-funded">Self-funded</SelectItem>
                          <SelectItem value="Sponsorship">Direct Sponsorship</SelectItem>
                          <SelectItem value="Parents/Relative">Parents / Relative</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Start Month</Label>
                    <Select value={formStudent.startMonth} onValueChange={(v) => setFormStudent({...formStudent, startMonth: v})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>{months.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Start Year</Label>
                    <Select value={formStudent.startYear} onValueChange={(v) => setFormStudent({...formStudent, startYear: v})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-1">Asset Verification Checklist</h4>
                  <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl">
                     {[
                       { id: 'degreeCertificate', label: 'Degree Certificate' },
                       { id: 'academicTranscripts', label: 'Academic Transcripts' },
                       { id: 'cv', label: 'Curriculum Vitae (CV)' },
                       { id: 'englishTest', label: 'English Test / O-Level' },
                       { id: 'passportDataPage', label: 'Passport Data Page' },
                       { id: 'academicReferenceLetter', label: 'Academic Reference' },
                       { id: 'professionalReferenceLetter', label: 'Professional Reference' },
                       { id: 'marriageCertificate', label: 'Marriage Cert / Affidavit' },
                     ].map((doc) => (
                       <div key={doc.id} className="flex items-center space-x-3">
                          <Checkbox 
                            id={doc.id} 
                            checked={formStudent.documentsStatus?.[doc.id as keyof Student['documentsStatus']]} 
                            onCheckedChange={(checked) => {
                              const newDocs = { ...(formStudent.documentsStatus || {}), [doc.id]: !!checked };
                              setFormStudent({...formStudent, documentsStatus: newDocs as any});
                            }}
                          />
                          <Label htmlFor={doc.id} className="text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">{doc.label}</Label>
                       </div>
                     ))}
                  </div>
               </div>

               <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary border-b pb-1">Compliance & Risk</h4>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-slate-400">Visa History / Refusals</Label>
                    <Input 
                      placeholder="Specify any previous refusals or 'None'..." 
                      value={formStudent.visaRefusal} 
                      onChange={e => setFormStudent({...formStudent, visaRefusal: e.target.value})} 
                      className="h-12 rounded-xl"
                    />
                  </div>
               </div>
            </div>
          </div>
          <DialogFooter className="mt-10 gap-4">
            <Button variant="ghost" className="rounded-xl font-black uppercase text-[10px]" onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }}>Discard Changes</Button>
            <Button onClick={async () => {
              const payload = { ...formStudent, lastContacted: Timestamp.now() };
              if (isEditOpen && selectedStudent) {
                await updateDoc(doc(db, "students", selectedStudent.id), payload);
                toast({ title: "Node Configuration Updated" });
              } else {
                await addDoc(collection(db, "students"), { ...payload, counselorId: profile?.uid, counselorName: profile?.name, isArchived: false });
                toast({ title: "New Lead Deployed" });
              }
              setIsAddOpen(false); setIsEditOpen(false);
            }} className="flex-1 h-14 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20">Confirm Configuration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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

    // Find or create chat node
    const findChat = async () => {
      const q = query(
        collection(db, "chats"), 
        where("studentId", "==", student.linkedUserId || student.id),
        where("counselorId", "==", profile.uid)
      );
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        setChatId(snap.docs[0].id);
      } else {
        const newChat = await addDoc(collection(db, "chats"), {
          type: 'counselor_student',
          studentId: student.linkedUserId || student.id,
          studentName: student.name,
          counselorId: profile.uid,
          counselorName: profile.name,
          participants: [profile.uid, student.linkedUserId || student.id],
          createdAt: Timestamp.now()
        });
        setChatId(newChat.id);
      }
    };
    findChat();
  }, [student, profile]);

  useEffect(() => {
    if (!chatId) return;
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage)));
    });
    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chatId) return;

    await addDoc(collection(db, "chats", chatId, "messages"), {
      senderId: profile?.uid,
      senderName: profile?.name,
      text: newMessage,
      createdAt: Timestamp.now()
    });
    setNewMessage("");
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950">
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900">
         <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs">
               {getInitials(student.name)}
            </div>
            <div>
               <p className="text-sm font-black uppercase tracking-tight dark:text-white">{student.name}</p>
               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Secure Consultation Thread</p>
            </div>
         </div>
         <Button variant="ghost" size="icon" onClose={onClose} className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5" /></Button>
      </div>

      <ScrollArea className="flex-1 p-6">
         <div className="space-y-6">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex flex-col max-w-[85%]", m.senderId === profile?.uid ? "ml-auto items-end" : "mr-auto items-start")}>
                 <div className={cn("p-4 rounded-3xl text-[11px] font-medium leading-relaxed shadow-sm", m.senderId === profile?.uid ? "bg-primary text-white rounded-tr-none" : "bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-tl-none")}>
                    {m.text}
                 </div>
                 <p className="text-[8px] font-black uppercase text-slate-400 mt-2 tracking-tighter">{m.senderName} • {m.createdAt ? format(m.createdAt.toDate(), 'p') : '...'}</p>
              </div>
            ))}
            <div ref={scrollRef}></div>
         </div>
      </ScrollArea>

      <form onSubmit={handleSendMessage} className="p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex gap-4 items-center">
         <Input 
          value={newMessage} 
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Transmit instruction..." 
          className="flex-1 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 border-none px-6 dark:text-white text-xs"
         />
         <Button type="submit" size="icon" className="h-12 w-12 rounded-2xl bg-primary shadow-xl hover:scale-105 transition-transform shrink-0">
            <Send className="w-5 h-5 text-white" />
         </Button>
      </form>
    </div>
  );
}

function AdminCenterView() { 
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    active7d: 0,
    students: 0,
    counselors: 0,
    admins: 0
  });
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [counselors, setCounselors] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<PartnerSchool[]>([]);
  const [userFilter, setUserFilter] = useState<'all' | 'active' | 'inactive' | 'student' | 'counselor' | 'admin'>('all');
  const { toast } = useToast();
  
  const [isSchoolOpen, setIsSchoolOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<PartnerSchool | null>(null);
  
  const [isProgOpen, setIsProgOpen] = useState(false);
  const [activeSchoolId, setActiveSchoolId] = useState<string | null>(null);

  // Access Control State
  const [isAccessOpen, setIsAccessOpen] = useState(false);
  const [selectedUserForAccess, setSelectedUserForAccess] = useState<UserProfile | null>(null);

  useEffect(() => {
    const unsubscribeUsers = onSnapshot(collection(db, "users"), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile));
      setUsers(data);
      setCounselors(data.filter(u => u.role === 'counselor'));
      
      const now = new Date();
      const activeCount = data.filter(u => u.lastActive && differenceInDays(now, u.lastActive.toDate()) <= 7).length;
      
      setMetrics({
        totalUsers: data.length,
        active7d: activeCount,
        students: data.filter(u => u.role === 'student').length,
        counselors: data.filter(u => u.role === 'counselor').length,
        admins: data.filter(u => u.role === 'admin' || u.role === 'superadmin').length
      });
    });

    const unsubscribeSchools = onSnapshot(collection(db, "schools"), (snap) => {
      setSchools(snap.docs.map(d => ({ id: d.id, ...d.data() } as PartnerSchool)));
    });

    return () => { unsubscribeUsers(); unsubscribeSchools(); };
  }, []);

  const filteredUsers = useMemo(() => {
    const now = new Date();
    return users.filter(u => {
      const isActive = u.lastActive && differenceInDays(now, u.lastActive.toDate()) <= 7;
      if (userFilter === 'active') return isActive;
      if (userFilter === 'inactive') return !isActive;
      if (userFilter === 'student') return u.role === 'student';
      if (userFilter === 'counselor') return u.role === 'counselor';
      if (userFilter === 'admin') return u.role === 'admin' || u.role === 'superadmin';
      return true;
    });
  }, [users, userFilter]);

  const handleToggleProgrammeStatus = async (schoolId: string, programmeName: string, currentStatus: string) => {
    const school = schools.find(s => s.id === schoolId);
    if (!school) return;
    
    const statuses: SchoolProgramme['status'][] = ['Available', 'Unavailable', 'Inactive'];
    const nextStatus = statuses[(statuses.indexOf(currentStatus as any) + 1) % statuses.length];

    const newProgrammes = school.programmes.map(p => {
      if (p.name === programmeName) {
        return { ...p, status: nextStatus };
      }
      return p;
    });

    await updateDoc(doc(db, "schools", schoolId), { programmes: newProgrammes, lastUpdated: Timestamp.now() });
    toast({ title: "Programme Protocol Adjusted" });
  };

  const handleRemoveProgramme = async (schoolId: string, programmeName: string) => {
    const school = schools.find(s => s.id === schoolId);
    if (!school) return;
    
    await updateDoc(doc(db, "schools", schoolId), {
      programmes: school.programmes.filter(p => p.name !== programmeName),
      lastUpdated: Timestamp.now()
    });
    toast({ title: "Programme Terminated" });
  };

  const handleDeleteSchool = async (id: string) => {
    if (confirm("Terminate institutional node? This action is irreversible.")) {
      await deleteDoc(doc(db, "schools", id));
      toast({ title: "Institution Purged" });
    }
  };

  const handleAssignCounselorToStudent = async (studentUserId: string, counselorId: string) => {
    const studentUser = users.find(u => u.uid === studentUserId);
    const counselor = counselors.find(c => c.uid === counselorId);
    
    await updateDoc(doc(db, "users", studentUserId), { counselorId: counselorId });
    
    const q = query(collection(db, "students"), where("linkedUserId", "==", studentUserId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      await updateDoc(doc(db, "students", snap.docs[0].id), {
        counselorId: counselorId,
        counselorName: counselor?.name || 'Unassigned'
      });
    }
    toast({ title: "Counselor Linked", description: `${studentUser?.name} is now managed by ${counselor?.name}` });
  };

  const updatePermissions = async (userId: string, permissions: any) => {
    await updateDoc(doc(db, "users", userId), { permissions });
    toast({ title: "Access Terminal Updated" });
    setIsAccessOpen(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <MetricCard title="Total Directory" value={metrics.totalUsers} icon={<Database className="w-5 h-5" />} color={userFilter === 'all' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} onClick={() => setUserFilter('all')} />
          <MetricCard title="Active (7d)" value={metrics.active7d} icon={<Activity className="w-5 h-5 text-emerald-500" />} color={userFilter === 'active' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} onClick={() => setUserFilter('active')} />
          <MetricCard title="Students" value={metrics.students} icon={<GraduationCap className="w-5 h-5 text-blue-500" />} color={userFilter === 'student' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} onClick={() => setUserFilter('student')} />
          <MetricCard title="Counselors" value={metrics.counselors} icon={<Users className="w-5 h-5 text-amber-500" />} color={userFilter === 'counselor' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} onClick={() => setUserFilter('counselor')} />
          <MetricCard title="Admins" value={metrics.admins} icon={<ShieldCheck className="w-5 h-5 text-red-500" />} color={userFilter === 'admin' ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900'} onClick={() => setUserFilter('admin')} />
       </div>

       <Tabs defaultValue="users" className="space-y-8">
          <TabsList className="bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl h-14">
             <TabsTrigger value="users" className="rounded-xl h-12 px-8 font-bold uppercase tracking-widest text-[10px]">Personnel Hub</TabsTrigger>
             <TabsTrigger value="schools" className="rounded-xl h-12 px-8 font-bold uppercase tracking-widest text-[10px]">Institutional Nodes</TabsTrigger>
             <TabsTrigger value="counselor_loads" className="rounded-xl h-12 px-8 font-bold uppercase tracking-widest text-[10px]">Workloads</TabsTrigger>
          </TabsList>
          
          <TabsContent value="users">
             <Card className="rounded-[2.5rem] border-none shadow-xl overflow-hidden bg-white dark:bg-slate-900">
                <Table>
                   <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                      <TableRow>
                         <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">User Identity</TableHead>
                         <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">Counselor Mapping</TableHead>
                         <TableHead className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">Terminal Access</TableHead>
                      </TableRow>
                   </TableHeader>
                   <TableBody>
                      {filteredUsers.map(u => (
                        <TableRow key={u.id}>
                           <TableCell className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs uppercase text-primary">{getInitials(u.name)}</div>
                                 <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{u.name}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">{u.role}</p>
                                 </div>
                              </div>
                           </TableCell>
                           <TableCell className="px-8 py-6">
                              {u.role === 'student' ? (
                                <Select value={u.counselorId || 'unassigned'} onValueChange={(v) => handleAssignCounselorToStudent(u.uid, v)}>
                                   <SelectTrigger className="h-9 text-[9px] font-bold uppercase w-48 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                                      <SelectValue placeholder="Assign Advisor..." />
                                   </SelectTrigger>
                                   <SelectContent>
                                      <SelectItem value="unassigned">No Counselor</SelectItem>
                                      {counselors.map(c => <SelectItem key={c.uid} value={c.uid}>{c.name}</SelectItem>)}
                                   </SelectContent>
                                </Select>
                              ) : (
                                <Badge variant="ghost" className="text-[8px] opacity-30">N/A for {u.role}</Badge>
                              )}
                           </TableCell>
                           <TableCell className="px-8 py-6 text-right">
                              <Button 
                                onClick={() => { setSelectedUserForAccess(u); setIsAccessOpen(true); }}
                                variant="ghost" 
                                size="sm" 
                                className="text-[9px] font-black uppercase text-slate-400 hover:text-primary gap-2"
                              >
                                <Monitor className="w-3.5 h-3.5" />
                                Configure Access
                              </Button>
                           </TableCell>
                        </TableRow>
                      ))}
                   </TableBody>
                </Table>
             </Card>
          </TabsContent>

          <TabsContent value="schools" className="space-y-6">
             <div className="flex justify-end">
                <Button onClick={() => { setSelectedSchool(null); setIsSchoolOpen(true); }} className="rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest bg-primary text-white shadow-lg">
                   <Plus className="w-4 h-4" /> Initialize School Node
                </Button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {schools.map(s => (
                  <Card key={s.id} className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 p-6 space-y-6 group">
                     <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center"><Building2 className="w-6 h-6" /></div>
                           <div>
                              <h4 className="text-base font-black uppercase leading-none mb-2 dark:text-white">{s.name}</h4>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{s.country}</p>
                           </div>
                        </div>
                        <Badge className={cn("text-[8px] uppercase", s.intakeStatus === 'Open' ? "bg-emerald-50 text-emerald-600" : s.intakeStatus === 'Closed' ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600")}>{s.intakeStatus}</Badge>
                     </div>
                     <div className="space-y-3">
                        <div className="flex justify-between items-center">
                           <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Academic Pathways</p>
                           <Button variant="ghost" size="sm" className="h-6 text-[8px] uppercase font-black" onClick={() => { setActiveSchoolId(s.id); setIsProgOpen(true); }}>Add Course</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {s.programmes.map((p, pi) => (
                             <div key={pi} className="flex items-center gap-1 group/badge">
                               <button onClick={() => handleToggleProgrammeStatus(s.id, p.name, p.status)}>
                                 <Badge variant="outline" className={cn("text-[7px] py-0 px-1.5 uppercase font-bold transition-all", p.status === 'Available' ? "border-emerald-200 text-emerald-600 bg-emerald-50/10" : p.status === 'Unavailable' ? "border-red-200 text-red-600" : "opacity-30")}>{p.name}</Badge>
                               </button>
                               <button onClick={() => handleRemoveProgramme(s.id, p.name)} className="opacity-0 group-hover/badge:opacity-100 transition-opacity"><X className="w-2.5 h-2.5 text-red-400" /></button>
                             </div>
                           ))}
                        </div>
                     </div>
                     <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedSchool(s); setIsSchoolOpen(true); }} className="text-slate-400 hover:text-primary"><Edit className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteSchool(s.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></Button>
                     </div>
                  </Card>
                ))}
             </div>
          </TabsContent>

          <TabsContent value="counselor_loads">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {counselors.map(c => {
                   const counselorStudents = users.filter(u => u.counselorId === c.uid);
                   return (
                     <Card key={c.uid} className="rounded-3xl border-none shadow-xl bg-white dark:bg-slate-900 p-8 space-y-6">
                        <div className="flex items-center gap-4">
                           <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-primary font-black text-sm">{getInitials(c.name)}</div>
                           <div>
                              <h4 className="text-base font-black uppercase dark:text-white">{c.name}</h4>
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Intake Specialist</p>
                           </div>
                        </div>
                        <div className="space-y-2">
                           <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                              <span className="text-slate-400">Assigned Portfolio</span>
                              <span className="text-primary">{counselorStudents.length} Students</span>
                           </div>
                           <Progress value={(counselorStudents.length / 20) * 100} className="h-2" />
                        </div>
                        <div className="flex -space-x-3 overflow-hidden">
                           {counselorStudents.slice(0, 5).map((s, si) => (
                             <div key={si} className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900 bg-slate-100 flex items-center justify-center text-[8px] font-bold">{getInitials(s.name)}</div>
                           ))}
                           {counselorStudents.length > 5 && <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-[8px] font-bold">+{counselorStudents.length - 5}</div>}
                        </div>
                     </Card>
                   );
                })}
             </div>
          </TabsContent>
       </Tabs>

       {/* School Dialog */}
       <Dialog open={isSchoolOpen} onOpenChange={setIsSchoolOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-[2.5rem] bg-white dark:bg-slate-900 border-none shadow-2xl">
             <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase dark:text-white">{selectedSchool ? 'Adjust School Node' : 'New School Deployment'}</DialogTitle>
                <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Managing institutional data and programme availability</DialogDescription>
             </DialogHeader>
             <form className="space-y-6 pt-6" onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const data: any = {
                  name: formData.get('name'),
                  country: formData.get('country'),
                  intakeStatus: formData.get('intakeStatus'),
                  lastUpdated: Timestamp.now()
                };

                if (selectedSchool) {
                  await updateDoc(doc(db, "schools", selectedSchool.id), data);
                  toast({ title: "Node Updated" });
                } else {
                  data.programmes = [];
                  await addDoc(collection(db, "schools"), data);
                  toast({ title: "Institution Deployed" });
                }
                setIsSchoolOpen(false);
             }}>
                <div className="space-y-4">
                   <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-slate-400">Institutional Name</Label>
                      <Input name="name" defaultValue={selectedSchool?.name} className="h-12 rounded-xl" required />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase text-slate-400">Territory (Country)</Label>
                         <Input name="country" defaultValue={selectedSchool?.country} className="h-12 rounded-xl" required />
                      </div>
                      <div className="space-y-2">
                         <Label className="text-[10px] font-black uppercase text-slate-400">Intake Protocol</Label>
                         <Select name="intakeStatus" defaultValue={selectedSchool?.intakeStatus || 'Open'}>
                            <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                               <SelectItem value="Open">Accepting Intakes</SelectItem>
                               <SelectItem value="Closed">Not Accepting</SelectItem>
                               <SelectItem value="Limited">Limited Slots</SelectItem>
                            </SelectContent>
                         </Select>
                      </div>
                   </div>
                </div>
                <DialogFooter className="pt-6">
                   <Button type="submit" className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Confirm Deployment</Button>
                </DialogFooter>
             </form>
          </DialogContent>
       </Dialog>

       {/* Add Programme Dialog */}
       <Dialog open={isProgOpen} onOpenChange={setIsProgOpen}>
          <DialogContent className="sm:max-w-[400px] rounded-[2rem] p-8">
             <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase">Add Academic Programme</DialogTitle>
                <DialogDescription className="text-[10px] font-bold uppercase text-slate-400">Expand institutional offerings</DialogDescription>
             </DialogHeader>
             <form className="space-y-6 pt-4" onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const name = formData.get('pname') as string;
                if (!activeSchoolId || !name) return;

                await updateDoc(doc(db, "schools", activeSchoolId), {
                  programmes: arrayUnion({ name, status: 'Available' }),
                  lastUpdated: Timestamp.now()
                });
                toast({ title: "Programme Deployed" });
                setIsProgOpen(false);
             }}>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-slate-400">Course / Programme Name</Label>
                   <Input name="pname" placeholder="e.g. Msc Artificial Intelligence" className="h-12 rounded-xl" required />
                </div>
                <Button type="submit" className="w-full h-12 bg-primary text-white rounded-xl font-black uppercase text-[10px]">Add Course</Button>
             </form>
          </DialogContent>
       </Dialog>

       {/* Access Control Dialog */}
       <Dialog open={isAccessOpen} onOpenChange={setIsAccessOpen}>
          <DialogContent className="sm:max-w-[450px] rounded-[2.5rem] p-10 bg-white dark:bg-slate-900 border-none shadow-2xl">
             <DialogHeader className="mb-6">
                <DialogTitle className="text-2xl font-black uppercase tracking-tight dark:text-white">Terminal Authorization</DialogTitle>
                <DialogDescription className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Configuring module access for {selectedUserForAccess?.name}</DialogDescription>
             </DialogHeader>
             
             <div className="space-y-8">
                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase text-primary tracking-[0.2em]">Module Visibility</p>
                   {[
                     { id: 'showCRM', label: 'Student Hub Module' },
                     { id: 'showPOF', label: 'Financial Readiness Hub' },
                     { id: 'showAnalytics', label: 'Intelligence Analytics' }
                   ].map(perm => (
                     <div key={perm.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">{perm.label}</Label>
                        <Switch 
                          checked={(selectedUserForAccess?.permissions as any)?.[perm.id]} 
                          onCheckedChange={(checked) => {
                             if (selectedUserForAccess) {
                               const newPerms = { ...(selectedUserForAccess.permissions || {}), [perm.id]: checked };
                               setSelectedUserForAccess({ ...selectedUserForAccess, permissions: newPerms as any });
                             }
                          }}
                        />
                     </div>
                   ))}
                </div>

                <div className="space-y-4">
                   <p className="text-[10px] font-black uppercase text-primary tracking-[0.2em]">Data Constraints</p>
                   <div className="flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/10">
                      <div className="space-y-1">
                         <Label className="text-xs font-bold text-slate-900 dark:text-white">Global Data Visibility</Label>
                         <p className="text-[9px] text-slate-400 uppercase font-medium">Bypass counselor-specific filters</p>
                      </div>
                      <Switch 
                        checked={selectedUserForAccess?.permissions?.canViewAllData}
                        onCheckedChange={(checked) => {
                          if (selectedUserForAccess) {
                            const newPerms = { ...(selectedUserForAccess.permissions || {}), canViewAllData: checked };
                            setSelectedUserForAccess({ ...selectedUserForAccess, permissions: newPerms as any });
                          }
                        }}
                      />
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                   {[
                     { id: 'canAdd', label: 'ADD' },
                     { id: 'canEdit', label: 'EDIT' },
                     { id: 'canDelete', label: 'DELETE' }
                   ].map(perm => (
                     <Button 
                       key={perm.id}
                       variant={(selectedUserForAccess?.permissions as any)?.[perm.id] ? 'default' : 'outline'}
                       onClick={() => {
                          if (selectedUserForAccess) {
                            const newPerms = { ...(selectedUserForAccess.permissions || {}), [perm.id]: !(selectedUserForAccess.permissions as any)?.[perm.id] };
                            setSelectedUserForAccess({ ...selectedUserForAccess, permissions: newPerms as any });
                          }
                       }}
                       className="rounded-xl h-12 text-[9px] font-black uppercase tracking-widest"
                     >
                       {perm.label}
                     </Button>
                   ))}
                </div>
             </div>

             <DialogFooter className="mt-10">
                <Button 
                  onClick={() => selectedUserForAccess && updatePermissions(selectedUserForAccess.uid, selectedUserForAccess.permissions)}
                  className="w-full h-14 bg-primary text-white rounded-2xl font-black uppercase tracking-widest text-[10px]"
                >
                   Update Personnel Node
                </Button>
             </DialogFooter>
          </DialogContent>
       </Dialog>
    </div>
  ); 
}

function SettingsView({ handleLogout }: { handleLogout: () => void }) { 
  const { profile, theme, setTheme } = useAuth();
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-12">
       <Card className="rounded-[3rem] border-none shadow-2xl bg-white dark:bg-slate-900 overflow-hidden">
          <CardHeader className="p-12 text-center space-y-4">
             <div className="mx-auto w-32 h-32 rounded-[2.5rem] bg-secondary flex items-center justify-center text-primary text-4xl font-black shadow-xl border-4 border-white dark:border-slate-800">
                {getInitials(profile?.name || 'U')}
             </div>
             <div>
                <CardTitle className="text-3xl font-black uppercase tracking-tight dark:text-white">{profile?.name}</CardTitle>
                <CardDescription className="text-xs font-bold uppercase tracking-widest text-slate-400">{profile?.role} Terminal Node</CardDescription>
             </div>
          </CardHeader>
          <CardContent className="px-12 pb-12 space-y-10">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Visual Mode</Label>
                   <div className="grid grid-cols-3 gap-2">
                      <Button onClick={() => setTheme('light')} variant={theme === 'light' ? 'default' : 'outline'} className="rounded-xl h-12 text-[9px] font-black uppercase">Light</Button>
                      <Button onClick={() => setTheme('dark')} variant={theme === 'dark' ? 'default' : 'outline'} className="rounded-xl h-12 text-[9px] font-black uppercase">Dark</Button>
                      <Button onClick={() => setTheme('amoled')} variant={theme === 'amoled' ? 'default' : 'outline'} className="rounded-xl h-12 text-[9px] font-black uppercase">Amoled</Button>
                   </div>
                </div>
                <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Session Management</Label>
                   <Button onClick={handleLogout} variant="destructive" className="w-full h-12 rounded-xl text-[9px] font-black uppercase tracking-widest gap-2">
                      <LogOut className="w-4 h-4" /> Terminate Secure Session
                   </Button>
                </div>
             </div>
          </CardContent>
       </Card>
    </div>
  ); 
}

function MetricCard({ title, value, icon, color, subValue, onClick }: any) {
  return (
    <Card onClick={onClick} className={cn("p-8 rounded-[2rem] shadow-sm flex flex-col justify-between h-44 transition-all border-none group hover:shadow-2xl hover:-translate-y-1 cursor-pointer", color === 'bg-primary text-white' ? "bg-primary text-white scale-[1.02]" : "bg-white dark:bg-slate-900 shadow-xl")}>
      <div className="flex justify-between items-start">
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner", (color === 'bg-primary text-white' || color?.includes('dark:bg-slate-900')) ? "bg-white/10" : "bg-slate-50 dark:bg-slate-800")}>{icon}</div>
        {subValue && <Badge className="bg-red-50 text-red-600 border-none text-[8px] font-black uppercase tracking-widest px-2">{subValue}</Badge>}
      </div>
      <div>
        <div className="text-5xl font-black leading-none tracking-tighter mb-2 dark:text-white">{value}</div>
        <div className={cn("text-[10px] font-black uppercase tracking-widest", (color === 'bg-primary text-white' || color?.includes('dark:bg-slate-900')) ? "text-white/60" : "text-slate-400")}>{title}</div>
      </div>
    </Card>
  );
}
