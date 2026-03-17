"use client";

import { useAuth } from "@/context/AuthContext";
import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";
import { useActivities } from "@/hooks/useActivities";
import { useMemo, useEffect, useState } from "react";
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
  FileText
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StudentChat } from "@/components/students/StudentChat";
import { StudentDocuments } from "@/components/students/StudentDocuments";
import { StudentTimeline } from "@/components/students/StudentTimeline";

export default function DashboardPage() {
  const { isStudent, profile } = useAuth();
  const { students } = useStudents();
  const { tasks } = useTasks();
  const { activities } = useActivities();

  // Find the student record if the user is a student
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
    { title: "Total Students", value: metrics.total, icon: Users, color: "text-blue-600", description: "Total dossiers in registry" },
    { title: "Active Leads", value: metrics.activeLeads, icon: Target, color: "text-[#D4AF37]", description: "Top-of-funnel prospects" },
    { title: "Conversion Rate", value: `${metrics.conversionRate}%`, icon: TrendingUp, color: "text-green-600", description: "Lead to Enrollment yield" },
    { title: "Tasks Due", value: tasks.filter(t => t.status === 'Pending').length, icon: CheckSquare, color: "text-purple-600", description: "Pending operational actions" },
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

  // Student-Specific View
  if (isStudent) {
    if (!studentRecord) {
      return (
        <div className="h-[70vh] flex items-center justify-center text-center p-8">
          <div className="max-w-md space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-8 h-8 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Dossier Under Verification</h2>
            <p className="text-sm text-slate-500">
              Welcome to the BSIHub Portal. Your student profile is currently being synchronized by our admissions team. Check back shortly for your application roadmap.
            </p>
          </div>
        </div>
      );
    }

    const stages = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'];
    const currentIdx = stages.indexOf(studentRecord.status);
    const progress = Math.round(((currentIdx + 1) / stages.length) * 100);

    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-slate-900">Welcome, {studentRecord.name}</h1>
            <p className="text-muted-foreground text-sm font-medium">Authorized Student Hub • Basechan International</p>
          </div>
          <Badge variant="outline" className="gap-2 px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-white border-primary/20 text-primary">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified Dossier
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-xl bg-primary text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <GraduationCap className="w-32 h-32" />
              </div>
              <CardHeader>
                <CardTitle className="text-xs font-black uppercase tracking-[0.3em] opacity-80">Current Application Roadmap</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-3xl font-black">{studentRecord.status}</span>
                    <span className="text-sm font-bold opacity-80">{progress}% Complete</span>
                  </div>
                  <Progress value={progress} className="h-3 bg-white/20" />
                </div>
                <div className="flex flex-wrap gap-4 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><GraduationCap className="w-4 h-4" /></div>
                    <div>
                      <p className="text-[9px] font-bold uppercase opacity-60">Program</p>
                      <p className="text-xs font-bold">{studentRecord.program}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><Clock className="w-4 h-4" /></div>
                    <div>
                      <p className="text-[9px] font-bold uppercase opacity-60">Target Intake</p>
                      <p className="text-xs font-bold">{studentRecord.intake}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="bg-transparent border-b rounded-none h-12 p-0 gap-8 mb-6">
                <TabsTrigger value="timeline" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">My Timeline</TabsTrigger>
                <TabsTrigger value="documents" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">My Documents</TabsTrigger>
                <TabsTrigger value="messages" className="border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent rounded-none px-0 h-full font-bold uppercase text-[10px] tracking-widest">Counselor Chat</TabsTrigger>
              </TabsList>
              
              <TabsContent value="timeline" className="mt-0">
                <StudentTimeline activities={activities.filter(a => a.studentId === studentRecord.id)} compact />
              </TabsContent>

              <TabsContent value="documents" className="mt-0">
                <StudentDocuments studentId={studentRecord.id} />
              </TabsContent>

              <TabsContent value="messages" className="mt-0">
                <StudentChat studentId={studentRecord.id} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="border-b bg-slate-50/50 py-4">
                <CardTitle className="text-xs font-black uppercase tracking-widest">My Action Items</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {tasks.filter(t => t.studentId === studentRecord.id && t.status === 'Pending').map(task => (
                  <div key={task.id} className="flex gap-3 items-start group">
                    <div className="w-1 h-10 bg-primary rounded-full opacity-40 group-hover:opacity-100 transition-opacity"></div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-800">{task.title}</p>
                      <p className="text-[9px] text-muted-foreground font-bold uppercase mt-1">Due: {formatDateSafe(task.dueDate, 'MMM d')}</p>
                    </div>
                  </div>
                ))}
                {tasks.filter(t => t.studentId === studentRecord.id && t.status === 'Pending').length === 0 && (
                  <p className="text-xs text-center py-8 text-muted-foreground italic">No urgent actions required.</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <div className="h-1 bg-[#D4AF37]"></div>
              <CardHeader className="pb-3">
                <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Admissions Support</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-bold text-slate-900 mb-1">Assigned Counselor</p>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Basechan London Branch</p>
                  <Button variant="link" className="p-0 h-auto text-[10px] font-black uppercase text-primary mt-2">
                    Request Call <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Admin/Counselor View (Existing)
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">BSIHub Command Center</h1>
        <p className="text-muted-foreground text-sm font-medium">Real-time recruitment telemetry and agency operational status.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <p className="text-[10px] text-muted-foreground mt-1 font-medium">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-widest">Interaction Stream</CardTitle>
            <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-tighter bg-white">Live Telemetry</Badge>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {activities.slice(0, 6).map((activity) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <div key={activity.id} className="flex items-start gap-4 p-3 border rounded-xl bg-white hover:border-primary/30 transition-colors">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-50 border flex items-center justify-center text-primary shadow-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-slate-900">
                          {activity.type} with {getStudentName(activity.studentId)}
                        </p>
                        <span className="text-[9px] font-bold text-slate-400 uppercase">
                          {formatDateSafe(activity.timestamp, 'MMM d, p')}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5 italic">"{activity.content}"</p>
                    </div>
                  </div>
                );
              })}
              {activities.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-sm italic border-2 border-dashed rounded-xl">
                  No operational telemetry detected. Log an activity to begin tracking.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50 py-4">
            <CardTitle className="text-xs font-bold uppercase tracking-widest">Critical Tasks</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {tasks.filter(t => t.status === 'Pending').slice(0, 5).map((task) => (
              <div key={task.id} className="flex gap-3 items-start group">
                <div className="w-1 h-10 bg-[#D4AF37] rounded-full opacity-40 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{task.title}</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5 truncate">Student: {getStudentName(task.studentId)}</p>
                </div>
                <div className="text-[9px] font-bold text-slate-400 uppercase whitespace-nowrap">
                  {formatDateSafe(task.dueDate, 'MMM d')}
                </div>
              </div>
            ))}
            {tasks.filter(t => t.status === 'Pending').length === 0 && (
              <p className="text-xs text-center py-12 text-muted-foreground italic border-2 border-dashed rounded-xl">No pending tasks in the queue.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
import { Button } from "@/components/ui/button";
