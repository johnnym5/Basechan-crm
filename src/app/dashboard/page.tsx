"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, CheckSquare, Clock, TrendingUp, Phone, Mail, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";
import { useActivities } from "@/hooks/useActivities";
import { useMemo } from "react";
import { format } from "date-fns";

export default function DashboardPage() {
  const { students } = useStudents();
  const { tasks } = useTasks();
  const { activities } = useActivities();

  const metrics = useMemo(() => {
    const total = students.length;
    const enrolled = students.filter(s => s.status === 'Enrolled').length;
    const activeLeads = students.filter(s => s.status === 'Lead' || s.status === 'Contacted').length;
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : "0.0";

    return {
      total,
      enrolled,
      activeLeads,
      conversionRate
    };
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
                          {format(activity.timestamp, 'MMM d, p')}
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
                  {format(task.dueDate, 'MMM d')}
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