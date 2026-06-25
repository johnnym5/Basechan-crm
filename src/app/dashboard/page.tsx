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
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Syncing Portal...</p>
      </div>
    );
  }

  /**
   * STAFF VIEW: Clinical Telemetry
   */
  return (
    <div className="w-full space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl md:text-2xl font-black text-foreground tracking-tight uppercase">Portal Control</h1>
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
