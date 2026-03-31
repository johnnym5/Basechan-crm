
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
  Cell,
  PieChart,
  Pie
} from "recharts";
import { Users, TrendingUp, BarChart3, Globe, Zap, Briefcase } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";

const COLORS = ['#2563EB', '#D4AF37', '#10B981', '#F59E0B', '#6366F1', '#EC4899'];

export default function ReportsPage() {
  const { students, loading } = useStudents();

  const analytics = useMemo(() => {
    const total = students.length;
    const enrolled = students.filter(s => s.status === 'Enrolled').length;
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : "0.0";

    const stages = ['Lead', 'Contacted', 'Applied', 'Reviewing', 'Accepted', 'Enrolled'];
    const distribution = stages.map((stage, idx) => ({
      name: stage,
      value: students.filter(s => s.status === stage).length,
      fill: COLORS[idx % COLORS.length]
    }));

    // Regional Data based on student countries
    const countries = Array.from(new Set(students.map(s => s.country || "Unknown")));
    const regionalData = countries.map(country => ({
      name: country,
      value: students.filter(s => (s.country || "Unknown") === country).length
    })).sort((a, b) => b.value - a.value).slice(0, 5);

    // Counselor performance
    const counselors = Array.from(new Set(students.map(s => s.counselorName || "Unassigned")));
    const counselorPerformance = counselors.map(name => ({
      name,
      value: students.filter(s => (s.counselorName || "Unassigned") === name).length
    })).sort((a, b) => b.value - a.value);

    // Mock Enrollment Trend
    const trendData = [
      { name: 'Jan', count: 4 },
      { name: 'Feb', count: 7 },
      { name: 'Mar', count: 12 },
      { name: 'Apr', count: 18 },
      { name: 'May', count: 24 },
      { name: 'Jun', count: enrolled }
    ];

    return {
      total,
      conversionRate,
      distribution,
      regionalData,
      counselorPerformance,
      trendData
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
          Terminal Session Active
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Conversion Yield</CardTitle>
            <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900">{analytics.conversionRate}%</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Lead to Enrollment Velocity</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-all">
          <div className="h-1 bg-green-500"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Operational Pulse</CardTitle>
            <Zap className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900">Optimal</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Sync Health & Performance</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Pipeline Funnel Velocity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.distribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeights: 900, fill: '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeights: 900, fill: '#64748b' }}
                />
                <ChartTooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={50}>
                  {analytics.distribution.map((entry, index) => (
                    <Cell key={`dist-cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary" />
              Personnel Yield Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.counselorPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fontSize: 9, fontWeights: 900, fill: '#64748b' }}
                  width={100}
                />
                <ChartTooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#2563EB" barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              Regional Yield Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.regionalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {analytics.regionalData.map((entry, index) => (
                    <Cell key={`regional-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {analytics.regionalData.map((entry, index) => (
                <div key={`legend-${entry.name}-${index}`} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-[10px] font-black uppercase text-slate-500">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em]">Enrollment Growth Trend</CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.trendData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                <ChartTooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#2563EB" 
                  fillOpacity={1} 
                  fill="url(#colorCount)" 
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
