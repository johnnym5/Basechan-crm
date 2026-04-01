"use client";

import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";
import { useActivities } from "@/hooks/useActivities";
import { useNotices } from "@/hooks/useNotices";
import { useInvoices } from "@/hooks/useInvoices";
import { useMemo } from "react";
import { formatDateSafe } from "@/lib/utils";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Users, 
  Target, 
  CheckSquare, 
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
  ArrowRight,
  History,
  FileText,
  Banknote,
  CheckCircle2,
  Zap,
  Activity as PulseIcon,
  RefreshCw,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * BSIhub Command Center
 * Role-aware dashboard with clinical telemetry and interaction tracking.
 */
export default function DashboardPage() {
  const { isStudent, profile } = useAuth();
  const { students, loading: studentsLoading } = useStudents();
  const { tasks, loading: tasksLoading } = useTasks();
  const { activities, loading: activitiesLoading } = useActivities();
  const { notices } = useNotices();
  const { invoices } = useInvoices();

  const studentRecord = useMemo(() => {
    if (!isStudent || !profile) return null;
    const emailMatch = students.find(s => s.email.toLowerCase() === profile.email.toLowerCase());
    if (emailMatch) return emailMatch;
    // Fallback to name match for simulated accounts
    return students.find(s => s.name.toLowerCase().includes((profile.fullName || profile.name || "").toLowerCase()));
  }, [isStudent, profile, students]);

  const studentInvoices = useMemo(() => {
    if (!studentRecord) return [];
    return invoices.filter(i => i.studentId === studentRecord.id);
  }, [studentRecord, invoices]);

  const metrics = useMemo(() => {
    const total = students.length;
    const enrolled = students.filter(s => s.status === 'Enrolled').length;
    const activeLeads = students.filter(s => s.status === 'Lead' || s.status === 'Contacted').length;
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : "0.0";
    
    // Operational Pulse: Task velocity
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pulseValue = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

    return { total, enrolled, activeLeads, conversionRate, pulseValue };
  }, [students, tasks]);

  const stats = [
    { title: "Total Students", value: metrics.total, icon: Users, color: "text-blue-600", description: "Dossiers in registry" },
    { title: "Active Leads", value: metrics.activeLeads, icon: Target, color: "text-amber-500", description: "Prospects" },
    { title: "Conversion", value: `${metrics.conversionRate}%`, icon: TrendingUp, color: "text-green-600", description: "Yield" },
    { title: "Operational Pulse", value: `${metrics.pulseValue}%`, icon: Zap, color: "text-purple-600", description: "Task velocity" },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'call': return Phone;
      case 'email': return Mail;
      case 'meeting': return Users;
      case 'status_change': return RefreshCw;
      default: return MessageSquare;
    }
  };

  const getStudentName = (id: string) => {
    return students.find(s => s.id === id)?.name || "Unknown Student";
  };

  const getNoticeIcon = (type: string) => {
    switch (type) {
      case 'critical': return AlertTriangle;
      case 'warning': return Info;
      default: return Megaphone;
    }
  };

  const getNoticeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'bg-destructive/10 border-destructive/20 text-destructive dark:text-red-400';
      case 'warning': return 'bg-amber-100 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400';
      default: return 'bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400';
    }
  };

  if (studentsLoading || tasksLoading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 animate-pulse">Initializing Command Pulse...</p>
      </div>
    );
  }

  if (isStudent) {
    if (!studentRecord) {
      return (
        <div className="h-[70vh] flex items-center justify-center text-center p-4 animate-in fade-in duration-500">
          <div className="max-w-md space-y-4">
            <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <h2 className="text-xl font-bold text-foreground">Dossier Synchronization</h2>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest text-[10px]">Your student profile is being synchronized with the agency registry. If you are a new applicant, ensure your counselor has established your record.</p>
            <Button variant="outline" className="mt-4 font-black uppercase text-[10px] tracking-widest" onClick={() => window.location.reload()}>Retry Pulse</Button>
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

    const unpaidAmount = studentInvoices.filter(i => i.status === 'Unpaid').reduce((sum, i) => sum + i.amount, 0);

    return (
      <div className="w-full space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-foreground">Welcome, {studentRecord.name}</h1>
            <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest mt-1">Authorized Student Hub • Basechan International</p>
          </div>
          <Badge variant="outline" className="w-fit gap-2 px-3 py-1 text-[9px] font-black uppercase tracking-widest bg-card text-primary border-primary/20">
            <ShieldCheck className="w-3 h-3" /> Verified Dossier
          </Badge>
        </div>

        {/* Agency Broadcast Node (Student) */}
        {notices.length > 0 && (
          <div className="grid gap-4">
            {notices.map(notice => {
              const Icon = getNoticeIcon(notice.type);
              return (
                <div key={notice.id} className={cn("p-4 border rounded-2xl flex gap-4 animate-in fade-in slide-in-from-top-2", getNoticeColor(notice.type))}>
                  <Icon className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-black uppercase tracking-tight">{notice.title}</p>
                    <p className="text-xs mt-1 font-bold leading-relaxed">{notice.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl bg-primary text-primary-foreground overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 md:p-8 opacity-10">
                <GraduationCap className="w-24 h-24 md:w-32 md:h-32" />
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80">Application Roadmap</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-2xl md:text-3xl font-black">{studentRecord.status}</span>
                    <span className="text-xs font-black opacity-80">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2 bg-white/20" />
                </div>
                <div className="flex flex-wrap gap-4 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 opacity-60" />
                    <div>
                      <p className="text-[8px] font-black uppercase opacity-60">Primary Program</p>
                      <p className="text-xs font-black">{studentRecord.program || "Registry Unpopulated"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 opacity-60" />
                    <div>
                      <p className="text-[8px] font-black uppercase opacity-60">Target Intake</p>
                      <p className="text-xs font-black">{studentRecord.intake || "TBD"}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-none shadow-md bg-card">
                <CardHeader className="pb-3 border-b bg-muted/20">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                    <WalletCards className="w-4 h-4 text-primary" />
                    Financial Compliance
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-muted-foreground uppercase">Coverage Pulse</p>
                      <p className="text-xl font-black">{pofCoverage}%</p>
                    </div>
                    <Badge variant="outline" className={cn(
                      "text-[8px] font-black uppercase border-none",
                      studentRecord.pofStatus === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    )}>
                      {studentRecord.pofStatus || 'Pending'}
                    </Badge>
                  </div>
                  <Progress value={pofCoverage} className="h-1.5" />
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dashed">
                    <div>
                      <p className="text-[8px] font-black text-muted-foreground uppercase">Required</p>
                      <p className="text-xs font-bold">£{pofReq.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-muted-foreground uppercase">Current</p>
                      <p className="text-xs font-bold">£{pofCurr.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-md bg-card">
                <CardHeader className="pb-3 border-b bg-muted/20">
                  <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                    <Plane className="w-4 h-4 text-primary" />
                    Immigration Protocol
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[10px] font-black uppercase text-slate-600">CAS Status</span>
                    </div>
                    <Badge variant="secondary" className="text-[8px] font-black uppercase px-1.5 h-4">{studentRecord.casStatus || 'Pending'}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[10px] font-black uppercase text-slate-600">IHS Payment</span>
                    </div>
                    <Badge variant="secondary" className="text-[8px] font-black uppercase px-1.5 h-4">{studentRecord.ihsStatus || 'Pending'}</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[10px] font-black uppercase text-slate-600">Biometrics</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-900">{studentRecord.biometricsDate ? formatDateSafe(studentRecord.biometricsDate, 'MMM d, yyyy') : 'TBD'}</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="w-full flex bg-transparent border-b rounded-none h-12 p-0 md:gap-8 overflow-x-auto scrollbar-hide">
                <TabsTrigger value="timeline" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-4 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                  <History className="w-3.5 h-3.5 mr-2" />
                  Timeline
                </TabsTrigger>
                <TabsTrigger value="documents" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-4 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                  <FileText className="w-3.5 h-3.5 mr-2" />
                  Documents
                </TabsTrigger>
                <TabsTrigger value="payments" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-4 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                  <Banknote className="w-3.5 h-3.5 mr-2" />
                  Payments
                </TabsTrigger>
                <TabsTrigger value="messages" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary rounded-none px-4 h-full font-black uppercase text-[10px] tracking-widest whitespace-nowrap">
                  <MessageSquare className="w-3.5 h-3.5 mr-2" />
                  Chat
                </TabsTrigger>
              </TabsList>
              <TabsContent value="timeline" className="mt-6"><StudentTimeline activities={activities.filter(a => a.studentId === studentRecord.id)} compact /></TabsContent>
              <TabsContent value="documents" className="mt-6"><StudentDocuments studentId={studentRecord.id} /></TabsContent>
              <TabsContent value="payments" className="mt-6">
                <div className="space-y-4">
                  <div className="grid gap-4">
                    {studentInvoices.length === 0 ? (
                      <div className="py-20 text-center border-2 border-dashed rounded-2xl bg-slate-50/50">
                        <Receipt className="w-10 h-10 mx-auto text-slate-200 mb-3" />
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No payment records identified.</p>
                      </div>
                    ) : studentInvoices.map(inv => (
                      <Card key={inv.id} className="border-none shadow-sm overflow-hidden bg-card">
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 border flex items-center justify-center text-primary">
                              <Banknote className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-900 uppercase">{inv.type}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Due: {formatDateSafe(inv.dueDate, 'MMM d, yyyy')}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-black text-slate-900">{inv.currency} {inv.amount.toLocaleString()}</p>
                            <Badge variant="outline" className={cn(
                              "text-[8px] font-black uppercase border-none px-2 mt-1",
                              inv.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                            )}>
                              {inv.status}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="messages" className="mt-6"><StudentChat studentId={studentRecord.id} /></TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card className="border-border bg-card shadow-sm">
              <CardHeader className="border-b bg-muted/30 py-3 px-4">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Financial Obligations</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {unpaidAmount > 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
                    <div className="flex items-center gap-2 text-amber-800 mb-1">
                      <Receipt className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase">Outstanding Balance</span>
                    </div>
                    <p className="text-2xl font-black text-amber-900">£{unpaidAmount.toLocaleString()}</p>
                    <p className="text-[9px] font-bold text-amber-700 uppercase mt-1">Please coordinate with the Finance node.</p>
                  </div>
                ) : (
                  <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="text-[10px] font-black text-green-800 uppercase">Account Cleared</p>
                      <p className="text-[9px] font-bold text-green-600 uppercase">No pending vouchers detected.</p>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  {studentInvoices.slice(0, 3).map(inv => (
                    <div key={inv.id} className="flex items-center justify-between p-2 rounded-lg border bg-slate-50">
                      <div>
                        <p className="text-[10px] font-black text-slate-900 uppercase">{inv.type}</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase">{formatDateSafe(inv.dueDate, 'MMM d')}</p>
                      </div>
                      <Badge variant={inv.status === 'Paid' ? 'secondary' : 'outline'} className="text-[8px] font-black uppercase">
                        {inv.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-sm">
              <CardHeader className="border-b bg-muted/30 py-3 px-4">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">My Action Items</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {tasks.filter(t => t.studentId === studentRecord.id && t.status === 'pending').map(task => (
                  <div key={task.id} className="flex gap-3 items-start">
                    <div className="w-1 h-8 bg-primary rounded-full shrink-0" />
                    <div>
                      <p className="text-xs font-black text-foreground leading-tight">{task.title}</p>
                      <p className="text-[9px] text-muted-foreground font-bold uppercase mt-1">Due: {formatDateSafe(task.dueDate, 'MMM d')}</p>
                    </div>
                  </div>
                ))}
                {tasks.filter(t => t.studentId === studentRecord.id && t.status === 'pending').length === 0 && (
                  <p className="text-xs text-center py-4 text-muted-foreground italic font-medium">No urgent actions.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">BSIHub Command Center</h1>
        <p className="text-muted-foreground text-xs md:text-sm font-bold uppercase tracking-widest">Real-time recruitment telemetry and agency status.</p>
      </div>

      {/* Agency Broadcast Node (Staff) */}
      {notices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notices.slice(0, 3).map(notice => {
            const Icon = getNoticeIcon(notice.type);
            return (
              <div key={notice.id} className={cn("p-4 border rounded-2xl flex gap-3 shadow-sm transition-all hover:scale-[1.02]", getNoticeColor(notice.type))}>
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-widest truncate">{notice.title}</p>
                  <p className="text-[11px] mt-1 font-black leading-tight line-clamp-2 opacity-90">{notice.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-border bg-card shadow-sm w-full group hover:shadow-lg transition-all">
            <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 space-y-0 px-4 md:px-6 bg-muted/10">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.1em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${stat.color}`} />
            </CardHeader>
            <CardContent className="px-4 md:px-6 pt-4">
              <div className="text-2xl md:text-3xl font-black text-foreground">{stat.value}</div>
              <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight truncate">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <Card className="lg:col-span-2 border-border bg-card shadow-sm w-full overflow-hidden">
          <CardHeader className="border-b bg-muted/30 py-3 md:py-4 px-4 md:px-6 flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] md:text-xs font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
              <PulseIcon className="w-4 h-4 text-primary animate-pulse" />
              Interaction Stream
            </CardTitle>
            <Badge variant="outline" className="text-[8px] font-black uppercase tracking-tighter bg-card border-border text-slate-400">Live Telemetry</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {activities.slice(0, 8).map((activity) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div key={activity.id} className="flex items-start gap-3 md:gap-4 p-4 hover:bg-muted/10 transition-colors group">
                    <div className={cn("w-8 h-8 md:w-10 md:h-10 shrink-0 rounded-xl bg-muted border flex items-center justify-center text-primary", activity.type === 'status_change' && "bg-amber-50 text-amber-600")}>
                      <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <p className="text-xs md:sm font-black text-foreground truncate uppercase tracking-tight">
                          {activity.title} • {getStudentName(activity.studentId)}
                        </p>
                        <span className="text-[8px] md:text-[9px] font-black text-muted-foreground uppercase shrink-0">
                          {formatDateSafe(activity.createdAt, 'MMM d, HH:mm')}
                        </span>
                      </div>
                      <p className="text-[10px] md:text-xs text-muted-foreground line-clamp-1 italic font-medium opacity-80">"{activity.description}"</p>
                    </div>
                  </div>
                );
              })}
              {activities.length === 0 && (
                <div className="text-center py-24 text-muted-foreground text-xs font-bold uppercase border-2 border-dashed m-6 rounded-xl">
                  No operational telemetry detected.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-sm h-fit w-full overflow-hidden">
          <CardHeader className="border-b bg-muted/30 py-3 md:py-4 px-4 md:px-6 flex items-center justify-between">
            <CardTitle className="text-[10px] md:text-xs font-black uppercase tracking-widest text-muted-foreground">Critical Tasks</CardTitle>
            <Zap className="w-3 h-3 text-amber-500" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {tasks.filter(t => t.status === 'pending').slice(0, 10).map((task) => (
                <div key={task.id} className="flex gap-3 items-start p-4 hover:bg-muted/10 transition-colors group">
                  <div className={cn(
                    "w-1.5 h-8 md:h-10 rounded-full shrink-0",
                    task.priority === 'High' ? 'bg-destructive' : task.priority === 'Medium' ? 'bg-amber-500' : 'bg-slate-300'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] md:text-xs font-black text-foreground truncate leading-tight uppercase tracking-tight">{task.title}</p>
                    <p className="text-[8px] md:text-[10px] text-muted-foreground font-black uppercase mt-0.5 truncate opacity-60">
                      {getStudentName(task.studentId)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[8px] md:text-[9px] font-black text-muted-foreground uppercase">
                      {formatDateSafe(task.dueDate, 'MMM d')}
                    </div>
                    {task.priority === 'High' && <span className="text-[7px] font-black text-destructive uppercase animate-pulse">Urgent</span>}
                  </div>
                </div>
              ))}
              {tasks.filter(t => t.status === 'pending').length === 0 && (
                <div className="text-center py-24 text-muted-foreground font-bold uppercase italic border-2 border-dashed m-6 rounded-xl text-xs">
                  No pending tasks identified.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
