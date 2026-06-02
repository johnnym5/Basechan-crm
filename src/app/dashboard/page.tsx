"use client";

import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";
import { useActivities } from "@/hooks/useActivities";
import { useNotices } from "@/hooks/useNotices";
import { useInvoices } from "@/hooks/useInvoices";
import { useMemo } from "react";
import { formatDateSafe, cn } from "@/lib/utils";
import Link from "next/link";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Users, 
  Target, 
  TrendingUp, 
  Phone, 
  Mail, 
  MessageSquare,
  GraduationCap,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Info,
  Megaphone,
  WalletCards,
  Plane,
  CreditCard,
  FileCheck,
  Receipt,
  History,
  FileText,
  Banknote,
  CheckCircle2,
  Zap,
  Activity,
  RefreshCw,
  Loader2,
  Briefcase,
  ChevronRight,
  LayoutGrid,
  Shield
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

/**
 * basechan crm Dashboard - Optimized Responsive View
 */
export default function DashboardPage() {
  const { isStudent, profile } = useAuth();
  const { students, loading: studentsLoading } = useStudents();
  const { tasks, loading: tasksLoading } = useTasks();
  const { activities } = useActivities();
  const { notices } = useNotices();
  const { invoices } = useInvoices();

  const studentRecord = useMemo(() => {
    if (!isStudent || !profile) return null;
    const studentEmail = profile.email?.toLowerCase();
    const emailMatch = students.find(s => s.email?.toLowerCase() === studentEmail);
    if (emailMatch) return emailMatch;
    
    const userName = (profile.fullName || profile.name || "").toLowerCase();
    return students.find(s => s.name?.toLowerCase().includes(userName));
  }, [isStudent, profile, students]);

  const metrics = useMemo(() => {
    const total = students.length;
    const enrolled = students.filter(s => s.status === 'Enrolled').length;
    const activeLeads = students.filter(s => s.status === 'Lead' || s.status === 'Contacted').length;
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : "0.0";
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const completionValue = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

    return { total, enrolled, activeLeads, conversionRate, completionValue };
  }, [students, tasks]);

  const stats = [
    { title: "Total Records", value: metrics.total, icon: Users, color: "text-blue-600", description: "Active registry", href: "/dashboard/students" },
    { title: "Incoming Leads", value: metrics.activeLeads, icon: Target, color: "text-amber-500", description: "Potential candidates", href: "/dashboard/students/?view=leads" },
    { title: "Success Rate", value: `${metrics.conversionRate}%`, icon: TrendingUp, color: "text-green-600", description: "Enrolled students", href: "/dashboard/reports" },
    { title: "Task Progress", value: `${metrics.completionValue}%`, icon: Zap, color: "text-purple-600", description: "Team efficiency", href: "/dashboard/tasks" },
  ];

  if (studentsLoading || tasksLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Synchronizing Terminal...</p>
      </div>
    );
  }

  /**
   * STUDENT VIEW: Simplified "Hub & Spoke" Architecture
   */
  if (isStudent) {
    if (!studentRecord) {
      return (
        <div className="h-[70vh] flex items-center justify-center text-center p-4">
          <div className="max-w-md space-y-4">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <h2 className="text-xl font-bold uppercase tracking-tighter">Initializing Identity Node</h2>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">Your information is being synchronized with the registry.</p>
            <Button variant="outline" className="mt-4 font-black uppercase text-[10px] tracking-widest" onClick={() => window.location.reload()}>Refresh Terminal</Button>
          </div>
        </div>
      );
    }

    const stages = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'];
    const currentIdx = stages.indexOf(studentRecord.status);
    const progress = Math.round(((currentIdx + 1) / stages.length) * 100);

    const pofReq = studentRecord.pofRequired || 0;
    const pofCurr = studentRecord.pofCurrent || 0;
    const pofCoverage = pofReq > 0 ? Math.min(Math.round((pofCurr / pofReq) * 100), 100) : 0;

    return (
      <div className="w-full space-y-6 md:space-y-10 animate-in fade-in duration-700 max-w-6xl mx-auto px-1 md:px-0">
        {/* Header Hero */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black uppercase text-[9px] tracking-[0.3em] px-4 py-1 mb-2">
              <ShieldCheck className="w-3 h-3 mr-2" /> Authorized User Terminal
            </Badge>
            <h1 className="text-3xl md:text-6xl font-black tracking-tighter text-foreground uppercase leading-tight">
              Hello, <span className="text-[#cab348]">{studentRecord.name.split(' ')[0]}</span>
            </h1>
            <p className="text-muted-foreground text-[10px] md:text-sm font-bold uppercase tracking-[0.2em]">Registry ID: {studentRecord.id.slice(0, 12)}</p>
          </div>
          <div className="hidden lg:block text-right">
             <p className="text-[10px] font-black uppercase text-slate-300 tracking-[0.4em] mb-1">System Status</p>
             <div className="flex items-center justify-end gap-2">
               <span className="size-2 rounded-full bg-green-500 animate-pulse" />
               <span className="text-[10px] font-black uppercase text-slate-400">Registry Online</span>
             </div>
          </div>
        </div>

        {/* Status Pulse - Responsive Component */}
        <Card className="border-none shadow-2xl bg-[#0d1e30] text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <GraduationCap className="size-32 md:size-48" />
          </div>
          <CardContent className="p-6 md:p-12 space-y-6 md:space-y-8 relative z-10">
            <div>
              <p className="text-[9px] md:text-xs font-black uppercase tracking-[0.4em] text-[#cab348] mb-4">Current Milestone</p>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
                <h2 className="text-4xl md:text-8xl font-black tracking-tighter uppercase leading-none">{studentRecord.status}</h2>
                <div className="text-left md:text-right">
                   <p className="text-2xl md:text-4xl font-black text-[#cab348] leading-none mb-1">{progress}%</p>
                   <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-400">Protocol Progress</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 md:space-y-4">
              <div className="h-3 md:h-4 w-full bg-white/10 rounded-full overflow-hidden p-0.5 md:p-1 border border-white/5">
                <div className="h-full bg-[#cab348] rounded-full transition-all duration-1000 ease-out" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex justify-between text-[8px] md:text-[11px] font-black uppercase tracking-widest text-slate-500">
                <span>Initialization</span>
                <span>Finalized</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Telemetry Nodes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <Card className="border-none shadow-xl bg-white overflow-hidden">
            <CardContent className="p-6 md:p-8 flex items-center justify-between gap-4 md:gap-6">
              <div className="flex items-center gap-4 md:gap-6">
                <div className="size-12 md:size-16 rounded-xl md:rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <WalletCards className="size-6 md:size-8" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Financial Coverage</p>
                  <h3 className="text-2xl md:text-3xl font-black text-slate-900 leading-none">{pofCoverage}%</h3>
                </div>
              </div>
              <div className="text-right">
                <Badge variant="outline" className={cn(
                  "font-black uppercase text-[8px] md:text-[10px] border-none px-3 md:px-4 py-1 md:py-1.5",
                  studentRecord.pofStatus === 'Verified' ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                )}>
                  {studentRecord.pofStatus || 'Pending'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl bg-white overflow-hidden">
            <CardContent className="p-6 md:p-8 flex items-center justify-between gap-4 md:gap-6">
              <div className="flex items-center gap-4 md:gap-6">
                <div className="size-12 md:size-16 rounded-xl md:rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                  <Shield className="size-6 md:size-8" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Visa Protocol</p>
                  <h3 className="text-2xl md:text-3xl font-black text-slate-900 leading-none uppercase truncate max-w-[120px] md:max-w-none">{studentRecord.casStatus || 'STANDBY'}</h3>
                </div>
              </div>
              <Link href="/dashboard/visa" className="group">
                <div className="size-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all">
                  <ChevronRight className="size-5" />
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { name: 'My Path', icon: LayoutGrid, href: '/dashboard/applications', color: 'bg-indigo-600', desc: 'Admission Status' },
            { name: 'Vault', icon: FileText, href: '/dashboard/documents', color: 'bg-blue-600', desc: 'Secure Files' },
            { name: 'Support', icon: Plane, href: '/dashboard/services', color: 'bg-emerald-600', desc: 'Logistics' },
            { name: 'Chat', icon: MessageSquare, href: '/dashboard/messages', color: 'bg-[#cab348]', desc: 'Inbox' },
          ].map((action) => (
            <Link key={action.name} href={action.href} className="group">
              <Card className="border-none shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 bg-white overflow-hidden text-center h-full">
                <CardContent className="p-5 md:p-8 flex flex-col items-center">
                  <div className={cn("size-12 md:size-16 rounded-xl md:rounded-2xl mb-3 md:mb-4 flex items-center justify-center text-white shadow-xl transition-transform group-hover:scale-110", action.color)}>
                    <action.icon className="size-6 md:size-8" />
                  </div>
                  <h4 className="text-xs md:text-lg font-black uppercase tracking-tighter text-slate-900 mb-1">{action.name}</h4>
                  <p className="text-[7px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden sm:block">{action.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Global Notices */}
        {notices.length > 0 && (
          <div className="pt-4">
            <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-6 px-1">Administrative Transmissions</p>
            <div className="grid gap-4">
              {notices.map(notice => (
                <div key={notice.id} className="p-4 md:p-6 bg-white border border-slate-100 rounded-2xl md:rounded-3xl flex items-start gap-4 md:gap-6 shadow-sm">
                  <div className="size-10 md:size-12 rounded-xl md:rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                    <Megaphone className="size-5 md:size-6" />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-xs md:text-sm font-black uppercase tracking-tight text-slate-900 truncate">{notice.title}</h5>
                    <p className="text-[10px] md:text-xs text-slate-500 font-medium mt-1 leading-relaxed line-clamp-2 md:line-clamp-none">{notice.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  /**
   * STAFF VIEW: Clinical Telemetry
   */
  return (
    <div className="w-full space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl md:text-2xl font-black text-foreground tracking-tight uppercase">Terminal Control</h1>
        <p className="text-muted-foreground text-[10px] md:text-sm font-bold uppercase tracking-widest">Real-time recruitment telemetry & personnel activity.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href} className="block w-full">
            <Card className="border-border bg-card shadow-sm w-full group hover:shadow-lg transition-all hover:border-primary/40 cursor-pointer active:scale-95 duration-200">
              <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 space-y-0 px-4 md:px-6 bg-muted/10">
                <CardTitle className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em] text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-transform group-hover:scale-125 ${stat.color}`} />
              </CardHeader>
              <CardContent className="px-4 md:px-6 pt-4 pb-4">
                <div className="text-xl md:text-3xl font-black text-foreground">{stat.value}</div>
                <p className="text-[9px] md:text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight truncate">{stat.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <Card className="lg:col-span-2 border-border bg-card shadow-sm w-full overflow-hidden">
          <CardHeader className="border-b bg-muted/30 py-3 md:py-4 px-4 md:px-6 flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
              <Activity className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary animate-pulse" />
              Live Activity Stream
            </CardTitle>
            <Badge variant="outline" className="hidden sm:inline-flex text-[8px] font-black uppercase tracking-tighter bg-card border-border text-slate-400">Authorized Logs</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {activities.slice(0, 8).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 md:gap-4 p-4 hover:bg-muted/10 transition-colors group">
                  <div className="size-8 md:size-10 shrink-0 rounded-lg md:rounded-xl bg-muted border flex items-center justify-center text-primary">
                    {activity.type === 'status_change' ? <RefreshCw className="size-3.5 md:size-4" /> : <MessageSquare className="size-3.5 md:size-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <p className="text-[10px] md:text-xs font-black text-foreground uppercase tracking-tight truncate">{activity.title}</p>
                      <span className="text-[7px] md:text-[8px] font-black text-muted-foreground uppercase">{formatDateSafe(activity.createdAt, 'MMM d, HH:mm')}</span>
                    </div>
                    <p className="text-[9px] md:text-[10px] text-muted-foreground line-clamp-1 italic font-medium opacity-80">"{activity.description}"</p>
                  </div>
                </div>
              ))}
              {activities.length === 0 && (
                <div className="py-20 text-center text-[10px] font-black uppercase text-slate-300">Registry sequence idle.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-sm h-fit w-full overflow-hidden">
          <CardHeader className="border-b bg-muted/30 py-3 md:py-4 px-4 md:px-6 flex items-center justify-between">
            <CardTitle className="text-[10px] md:text-xs font-black uppercase tracking-widest text-muted-foreground">Urgent Directives</CardTitle>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {tasks.filter(t => t.status === 'pending').slice(0, 5).map((task) => (
                <div key={task.id} className="flex gap-3 items-start p-4 hover:bg-muted/10 transition-colors group">
                  <div className={cn(
                    "w-1 h-6 md:w-1.5 md:h-8 rounded-full shrink-0",
                    task.priority === 'High' ? 'bg-destructive' : 'bg-slate-300'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] md:text-[11px] font-black text-foreground truncate leading-tight uppercase tracking-tight">{task.title}</p>
                    <p className="text-[7px] md:text-[8px] text-muted-foreground font-black uppercase mt-0.5 truncate">Deadline: {formatDateSafe(task.dueDate, 'MMM d')}</p>
                  </div>
                </div>
              ))}
              {tasks.filter(t => t.status === 'pending').length === 0 && (
                <div className="py-12 text-center text-[10px] font-black uppercase text-slate-300">All directives cleared.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
