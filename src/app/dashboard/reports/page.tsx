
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
  AreaChart,
  Area,
  Cell
} from "recharts";
import { Users, TrendingUp, BarChart3 } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";

export default function ReportsPage() {
  const { students, loading } = useStudents();

  const analytics = useMemo(() => {
    const total = students.length;
    const enrolled = students.filter(s => s.status === 'Enrolled').length;
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : "0.0";

    const stages = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'];
    const distribution = stages.map(stage => ({
      name: stage,
      value: students.filter(s => s.status === stage).length
    }));

    return {
      total,
      conversionRate,
      distribution
    };
  }, [students]);

  if (loading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-primary">Synthesizing Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Institutional Intelligence</h1>
          <p className="text-muted-foreground text-sm font-medium">Core recruitment telemetry and agency yield analytics.</p>
        </div>
        <Badge variant="outline" className="bg-white px-3 py-1 text-[10px] font-black uppercase tracking-widest border-slate-200">
          Live Telemetry
        </Badge>
      </div>

      {/* Metric 1 & 2: Total Students and Conversion Rate */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all">
          <div className="h-1 bg-primary"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Total Students</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900">{analytics.total}</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Active Dossiers in Registry</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all">
          <div className="h-1 bg-[#D4AF37]"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Conversion Rate</CardTitle>
            <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900">{analytics.conversionRate}%</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Lead to Enrollment Velocity</p>
          </CardContent>
        </Card>
      </div>

      {/* Metric 3: Pipeline Distribution */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-slate-50/50">
          <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            Pipeline Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.distribution}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#64748b' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#64748b' }}
                  />
                  <ChartTooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={50}>
                    {analytics.distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === 'Enrolled' ? '#D4AF37' : '#2563EB'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Stage Breakdown</h4>
              {analytics.distribution.map((stage, idx) => (
                <div key={stage.name} className="flex items-center justify-between p-3 rounded-xl border bg-white">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${stage.name === 'Enrolled' ? 'bg-[#D4AF37]' : 'bg-primary'}`} />
                    <span className="text-xs font-bold text-slate-700">{stage.name}</span>
                  </div>
                  <span className="text-xs font-black text-slate-900">{stage.value}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
