"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, BarChart, CheckSquare, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";

export default function DashboardPage() {
  const { students } = useStudents();
  const { tasks } = useTasks();

  const activeLeads = students.filter(s => s.status === 'Lead').length;
  const conversionRate = students.length > 0 
    ? ((students.filter(s => s.status === 'Enrolled').length / students.length) * 100).toFixed(1) 
    : "0.0";
  const tasksToday = tasks.filter(t => t.status === 'Pending').length;

  const stats = [
    { title: "Total Students", value: students.length, icon: Users, color: "text-blue-600" },
    { title: "Active Leads", value: activeLeads, icon: Target, color: "text-[#D4AF37]" },
    { title: "Conversion Rate", value: `${conversionRate}%`, icon: BarChart, color: "text-green-600" },
    { title: "Tasks Due Today", value: tasksToday, icon: CheckSquare, color: "text-purple-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Operations Command</h1>
        <p className="text-muted-foreground">Real-time recruitment telemetry and agency status.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider">Operational Feed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {students.slice(0, 5).map((student) => (
                <div key={student.id} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-[10px] font-bold text-primary shadow-sm">
                      {student.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{student.name} — <span className="text-muted-foreground font-medium">{student.program}</span></p>
                      <Badge variant="outline" className="text-[9px] uppercase tracking-tighter mt-1">{student.status}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase">
                    <Clock className="w-3 h-3" />
                    Just now
                  </div>
                </div>
              ))}
              {students.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm italic">
                  No recent operational telemetry detected.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider">Critical Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasks.filter(t => t.status === 'Pending').slice(0, 5).map((task) => (
              <div key={task.id} className="flex gap-3 items-start group cursor-pointer">
                <div className="w-1 h-8 bg-[#D4AF37] rounded-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div>
                  <p className="text-xs font-bold text-slate-800">{task.title}</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">Priority: {task.priority}</p>
                </div>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="text-xs text-muted-foreground italic">No pending tasks in the queue.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
