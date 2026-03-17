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
  AreaChart,
  Area
} from "recharts";
import { Users, Target, TrendingUp, Globe, GraduationCap, Briefcase } from "lucide-react";
import { useMemo } from "react";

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

    // Regions distribution
    const regionsMap: Record<string, number> = {};
    students.forEach(s => {
      regionsMap[s.country] = (regionsMap[s.country] || 0) + 1;
    });
    const regions = Object.entries(regionsMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Intake distribution
    const intakesMap: Record<string, number> = {};
    students.forEach(s => {
      intakesMap[s.intake] = (intakesMap[s.intake] || 0) + 1;
    });
    const intakes = Object.entries(intakesMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      total,
      conversionRate,
      distribution,
      regions,
      intakes
    };
  }, [students]);

  const COLORS = ['#2563EB', '#D4AF37', '#94a3b8', '#334155', '#64748b', '#1e293b'];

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
          <p className="text-muted-foreground text-sm font-medium">Targeted analytics for recruitment velocity and agency yield.</p>
        </div>
        <div className="flex items-center gap-2">
           <Badge variant="outline" className="bg-white px-3 py-1 text-[10px] font-black uppercase tracking-widest border-slate-200">
             Live Telemetry
           </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-bsi">
          <div className="h-1 bg-primary"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Total Dossiers</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{analytics.total}</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Accumulated Student Nodes</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-bsi">
          <div className="h-1 bg-[#D4AF37]"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Conversion Yield</CardTitle>
            <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">{analytics.conversionRate}%</div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Lead to Enrollment Velocity</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden group hover:shadow-md transition-bsi">
          <div className="h-1 bg-slate-900"></div>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Active Prospects</CardTitle>
            <Target className="w-4 h-4 text-slate-900" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900">
              {students.filter(s => s.status === 'Lead').length}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">Top-of-Funnel Opportunities</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary" />
              Pipeline Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.distribution}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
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
                  cursor={{ stroke: '#2563EB', strokeWidth: 1 }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#D4AF37]" />
              Regional Yield Segmentation
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="250">
              <PieChart>
                <Pie
                  data={analytics.regions}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {analytics.regions.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-full mt-6 grid grid-cols-2 gap-4">
              {analytics.regions.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between border-b pb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
                    <span className="text-[10px] font-black text-slate-600 uppercase truncate">{item.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-primary" />
              Intake Velocity
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
             <div className="space-y-4">
               {analytics.intakes.map((intake, idx) => (
                 <div key={intake.name} className="space-y-1.5">
                   <div className="flex justify-between text-[10px] font-black uppercase tracking-tight">
                     <span>{intake.name}</span>
                     <span className="text-primary">{intake.value} Students</span>
                   </div>
                   <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                     <div 
                       className="h-full bg-primary transition-all duration-500" 
                       style={{ width: `${(intake.value / analytics.total) * 100}%` }}
                     />
                   </div>
                 </div>
               ))}
             </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-xs font-black uppercase tracking-widest">Pipeline Volume Comparison</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] pt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.distribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }}
                />
                <ChartTooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} barSize={40}>
                   {analytics.distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Enrolled' ? '#D4AF37' : '#2563EB'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
