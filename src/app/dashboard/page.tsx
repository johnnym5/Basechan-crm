
"use client";

import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";
import { useActivities } from "@/hooks/useActivities";
import { useNotices } from "@/hooks/useNotices";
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
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  Info,
  Megaphone
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTimeline } from "@/components/students/StudentTimeline";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { isStudent, profile } = useAuth();
  const { students } = useStudents();
  const { tasks } = useTasks();
  const { activities } = useActivities();
  const { notices } = useNotices();

  const studentRecord = useMemo(() => {
    if (!isStudent || !profile) return null;
    return students.find(s => s.email.toLowerCase() === profile.email.toLowerCase());
  }, [isStudent, profile, students]);

  const metrics = useMemo(() => {
    const total = students.length;
    const enrolled = students.filter(s => s.status === 'Enrolled').length;
    const activeLeads = students.filter(s => s.status === 'Lead' || s.status === 'Contacted').length;
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : "0.0";
    return { total, enrolled, activeLeads, conversionRate };
  }, [students]);

  const stats = [
    { title: "Total Students", value: metrics.total, icon: Users, color: "text-blue-600", description: "Dossiers in registry" },
    { title: "Active Leads", value: metrics.activeLeads, icon: Target, color: "text-[#D4AF37]", description: "Prospects" },
    { title: "Conversion", value: `${metrics.conversionRate}%`, icon: TrendingUp, color: "text-green-600", description: "Yield" },
    { title: "Tasks Due", value: tasks.filter(t => t.status === 'Pending').length, icon: CheckSquare, color: "text-purple-600", description: "Operational actions" },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'Call': return Phone;
      case 'Email': return Mail;
      case 'Meeting': return Users;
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
      case 'critical': return 'bg-red-50 border-red-100 text-red-700';
      case 'warning': return 'bg-amber-50 border-amber-100 text-amber-700';
      default: return 'bg-blue-50 border-blue-100 text-blue-700';
    }
  };

  if (isStudent) {
    if (!studentRecord) {
      return (
        <div className="h-[70vh] flex items-center justify-center text-center p-4">
          <div className="max-w-md space-y-4">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-slate-900">Dossier Synchronization</h2>
            <p className="text-sm text-slate-500">Your student profile is being synchronized. Check back shortly.</p>
          </div>
        </div>
      );
    }

    const stages = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'];
    const currentIdx = stages.indexOf(studentRecord.status);
    const progress = Math.round(((currentIdx + 1) / stages.length) * 100);

    return (
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-slate-900">Welcome, {studentRecord.name}</h1>
            <p className="text-muted-foreground text-xs font-medium">Authorized Student Hub • Basechan International</p>
          </div>
          <Badge variant="outline" className="w-fit gap-2 px-3 py-1 text-[9px] font-black uppercase tracking-widest bg-white text-primary border-primary/20">
            <ShieldCheck className="w-3 h-3" /> Verified Dossier
          </Badge>
        </div>

        {/* Student Notice Board */}
        {notices.length > 0 && (
          <div className="grid gap-4">
            {notices.map(notice => {
              const Icon = getNoticeIcon(notice.type);
              return (
                <div key={notice.id} className={cn("p-4 border rounded-2xl flex gap-4 animate-in fade-in slide-in-from-top-2", getNoticeColor(notice.type))}>
                  <Icon className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-black uppercase tracking-tight">{notice.title}</p>
                    <p className="text-xs mt-1 font-medium leading-relaxed">{notice.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-xl bg-primary text-white overflow-hidden relative">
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
                    <span className="text-xs font-bold opacity-80">{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2 bg-white/20" />
                </div>
                <div className="flex flex-wrap gap-4 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 opacity-60" />
                    <div>
                      <p className="text-[8px] font-bold uppercase opacity-60">Program</p>
                      <p className="text-xs font-bold">{studentRecord.program}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 opacity-60" />
                    <div>
                      <p className="text-[8px] font-bold uppercase opacity-60">Intake</p>
                      <p className="text-xs font-bold">{studentRecord.intake}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="w-full flex bg-transparent border-b rounded-none h-12 p-0 md:gap-8 overflow-x-auto scrollbar-hide">
                <TabsTrigger value="timeline" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-4 h-full font-bold uppercase text-[9px] tracking-widest whitespace-nowrap">Timeline</TabsTrigger>
                <TabsTrigger value="documents" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-4 h-full font-bold uppercase text-[9px] tracking-widest whitespace-nowrap">Documents</TabsTrigger>
                <TabsTrigger value="messages" className="flex-1 md:flex-none border-b-2 border-transparent data-[state=active]:border-primary rounded-none px-4 h-full font-bold uppercase text-[9px] tracking-widest whitespace-nowrap">Chat</TabsTrigger>
              </TabsList>
              <TabsContent value="timeline" className="mt-6"><StudentTimeline activities={activities.filter(a => a.studentId === studentRecord.id)} compact /></TabsContent>
              <TabsContent value="documents" className="mt-6"><StudentDocuments studentId={studentRecord.id} /></TabsContent>
              <TabsContent value="messages" className="mt-6"><StudentChat studentId={studentRecord.id} /></TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="border-b bg-slate-50/50 py-3 px-4">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest">My Action Items</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {tasks.filter(t => t.studentId === studentRecord.id && t.status === 'Pending').map(task => (
                  <div key={task.id} className="flex gap-3 items-start">
                    <div className="w-1 h-8 bg-primary rounded-full" />
                    <div>
                      <p className="text-xs font-bold text-slate-800 leading-tight">{task.title}</p>
                      <p className="text-[9px] text-muted-foreground font-bold uppercase mt-1">Due: {formatDateSafe(task.dueDate, 'MMM d')}</p>
                    </div>
                  </div>
                ))}
                {tasks.filter(t => t.studentId === studentRecord.id && t.status === 'Pending').length === 0 && (
                  <p className="text-xs text-center py-4 text-muted-foreground italic">No urgent actions.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 md:space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">BSIHub Command Center</h1>
        <p className="text-muted-foreground text-xs md:text-sm font-medium">Real-time recruitment telemetry and agency status.</p>
      </div>

      {/* Staff Notice Board */}
      {notices.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notices.slice(0, 3).map(notice => {
            const Icon = getNoticeIcon(notice.type);
            return (
              <div key={notice.id} className={cn("p-4 border rounded-2xl flex gap-3 shadow-sm", getNoticeColor(notice.type))}>
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest">{notice.title}</p>
                  <p className="text-[11px] mt-1 font-bold leading-tight line-clamp-2">{notice.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-slate-200 shadow-sm w-full">
            <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 space-y-0 px-4 md:px-6">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent className="px-4 md:px-6">
              <div className="text-2xl md:text-3xl font-bold text-slate-900">{stat.value}</div>
              <p className="text-[10px] text-muted-foreground mt-1 font-medium truncate">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm w-full">
          <CardHeader className="border-b bg-slate-50/50 py-3 md:py-4 px-4 md:px-6 flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] md:text-xs font-bold uppercase tracking-widest">Interaction Stream</CardTitle>
            <Badge variant="outline" className="text-[8px] font-bold uppercase tracking-tighter bg-white">Live Telemetry</Badge>
          </CardHeader>
          <CardContent className="p-4 md:px-6">
            <div className="space-y-4">
              {activities.slice(0, 5).map((activity) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div key={activity.id} className="flex items-start gap-3 md:gap-4 p-3 border rounded-xl bg-white hover:border-primary/30 transition-colors">
                    <div className="w-8 h-8 md:w-10 md:h-10 shrink-0 rounded-xl bg-slate-50 border flex items-center justify-center text-primary">
                      <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <p className="text-xs md:text-sm font-bold text-slate-900 truncate">
                          {activity.type} with {getStudentName(activity.studentId)}
                        </p>
                        <span className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase shrink-0">
                          {formatDateSafe(activity.timestamp, 'MMM d')}
                        </span>
                      </div>
                      <p className="text-[10px] md:text-xs text-muted-foreground line-clamp-1 italic">"{activity.content}"</p>
                    </div>
                  </div>
                );
              })}
              {activities.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-xs italic border-2 border-dashed rounded-xl">
                  No operational telemetry detected.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm h-fit w-full">
          <CardHeader className="border-b bg-slate-50/50 py-3 md:py-4 px-4 md:px-6">
            <CardTitle className="text-[10px] md:text-xs font-bold uppercase tracking-widest">Critical Tasks</CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:px-6 space-y-4">
            {tasks.filter(t => t.status === 'Pending').slice(0, 5).map((task) => (
              <div key={task.id} className="flex gap-3 items-start group">
                <div className={cn(
                  "w-1 h-8 md:h-10 rounded-full opacity-40 group-hover:opacity-100",
                  task.priority === 'High' ? 'bg-red-500 opacity-100' : task.priority === 'Medium' ? 'bg-[#D4AF37]' : 'bg-slate-300'
                )} />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] md:text-xs font-bold text-slate-800 truncate leading-tight">{task.title}</p>
                  <p className="text-[8px] md:text-[10px] text-muted-foreground font-medium uppercase mt-0.5 truncate">
                    {getStudentName(task.studentId)}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase">
                    {formatDateSafe(task.dueDate, 'MMM d')}
                  </div>
                  {task.priority === 'High' && <span className="text-[7px] font-black text-red-600 uppercase">Urgent</span>}
                </div>
              </div>
            ))}
            {tasks.filter(t => t.status === 'Pending').length === 0 && (
              <p className="text-xs text-center py-12 text-muted-foreground italic border-2 border-dashed rounded-xl">No pending tasks.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
