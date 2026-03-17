"use client";

import { useStudents } from "@/hooks/useStudents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Target, Activity } from "lucide-react";

export default function ReportsPage() {
  const { students, loading } = useStudents();

  // Simple aggregation for chart data
  const statusData = [
    { name: 'Lead', value: students.filter(s => s.status === 'Lead').length },
    { name: 'Contacted', value: students.filter(s => s.status === 'Contacted').length },
    { name: 'Applied', value: students.filter(s => s.status === 'Applied').length },
    { name: 'Accepted', value: students.filter(s => s.status === 'Accepted').length },
    { name: 'Enrolled', value: students.filter(s => s.status === 'Enrolled').length },
  ];

  const COLORS = ['#94a3b8', '#3b82f6', '#eab308', '#22c55e', '#a855f7'];

  const stats = [
    { title: "Total Dossiers", value: students.length, icon: Users, color: "text-blue-600", trend: "+12%" },
    { title: "Active Conversion", value: "14.2%", icon: Target, color: "text-green-600", trend: "+2.5%" },
    { title: "Quarterly Target", value: "85%", icon: TrendingUp, color: "text-gold-600", trend: "On track" },
    { title: "System Velocity", value: "High", icon: Activity, color: "text-purple-600", trend: "Stable" },
  ];

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Institutional Intelligence</h1>
        <p className="text-muted-foreground">High-fidelity recruitment velocity and funnel analytics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <p className="text-[10px] font-bold text-green-600 mt-1 uppercase tracking-tighter">
                {stat.trend} <span className="text-muted-foreground font-medium">vs last period</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Recruitment Velocity (Admissions Funnel)</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }}
                />
                <ChartTooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Yield Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="250">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-full mt-4 grid grid-cols-2 gap-2">
              {statusData.map((item, idx) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
                  <span className="text-[10px] font-bold text-slate-600 uppercase truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
