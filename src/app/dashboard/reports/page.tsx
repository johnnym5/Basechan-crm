
"use client";

import { useStudents } from "@/hooks/useStudents";
import { useTasks } from "@/hooks/useTasks";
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
import { Users, TrendingUp, BarChart3, Globe, Zap, Briefcase, Target, RefreshCw, BriefcaseConveyorBelt } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const COLORS = ['#2563EB', '#D4AF37', '#10B981', '#F59E0B', '#6366F1', '#EC4899'];

/**
 * Enterprise Intelligence Dashboard
 * Deterministic Portfolio Yield & Counselor Oversight.
 * Now including B2B and B2C segmentation.
 */
export default function ReportsPage() {
  const { students, loading: studentsLoading } = useStudents();
  const { tasks, loading: tasksLoading } = useTasks();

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

    // B2B vs B2C Split
    const b2bCount = students.filter(s => s.businessModel === 'B2B').length;
    const b2cCount = students.filter(s => s.businessModel === 'B2C' || !s.businessModel).length;
    const modelData = [
      { name: 'B2B (Partner)', value: b2bCount },
      { name: 'B2C (Direct)', value: b2cCount }
    ];

    // Regional Mix
    const branches = Array.from(new Set(students.map(s => s.branch || "Head Office")));
    const regionalData = branches.map(branch => ({
      name: branch,
      value: students.filter(s => (s.branch || "Head Office") === branch).length
    })).sort((a, b) => b.value - a.value);

    // Counselor Yield (Personnel Distribution)
    const counselors = Array.from(new Set(students.map(s => s.counselorName || "Unassigned")));
    const personnelYield = counselors.map(name => ({
      name: name.split(' ')[0], 
      fullName: name,
      value: students.filter(s => (s.counselorName || "Unassigned") === name).length
    })).sort((a, b) => b.value - a.value).slice(0, 8);

    // Operational Pulse: Task Completion Velocity
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pulseValue = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;
    const pulseStatus = pulseValue > 80 ? "Optimal" : pulseValue > 50 ? "Stable" : "Decline";

    // Growth Velocity Index (Enrollment Trend)
    const trendData = [
      { name: 'Week 1', count: Math.max(2, Math.floor(enrolled * 0.3)) },
      { name: 'Week 2', count: Math.max(5, Math.floor(enrolled * 0.5)) },
      { name: 'Week 3', count: Math.max(8, Math.floor(enrolled * 0.8)) },
      { name: 'Week 4', count: enrolled }
    ];

    return {
      total,
      enrolled,
      conversionRate,
      distribution,
      regionalData,
      personnelYield,
      trendData,
      pulseValue,
      pulseStatus,
      modelData
    };
  }, [students, tasks]);

  if (studentsLoading || tasksLoading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="w-10 h-10 animate-spin text-primary" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Synthesizing Enterprise Intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-foreground uppercase">Enterprise Intelligence</h1>
          <p className="text-muted-foreground text-xs font-black uppercase tracking-widest mt-1">Global portfolio yield & personnel recruitment telemetry</p>
        </div>
        <Badge variant="outline" className="bg-card px-3 py-1 text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary">
          Real-time Audit Mode
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Network Volume", val: analytics.total, icon: Users, color: "bg-blue-600", desc: "Total Dossiers" },
          { title: "Cumulative Yield", val: analytics.enrolled, icon: Target, color: "bg-green-600", desc: "Enrolled Students" },
          { title: "Conversion Ratio", val: `${analytics.conversionRate}%`, icon: TrendingUp, color: "bg-[#D4AF37]", desc: "Lead Acceleration" },
          { title: "Operational Pulse", val: analytics.pulseStatus, icon: Zap, color: "bg-indigo-600", desc: `${analytics.pulseValue}% Task Velocity` },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden group hover:shadow-lg transition-all duration-300 bg-card">
            <div className={cn("h-1.5", stat.color)}></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 bg-muted/5">
              <CardTitle className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
            </CardHeader>
            <CardContent className="pt-4">
              <div className="text-3xl font-black text-foreground">{stat.val}</div>
              <p className="text-[9px] text-muted-foreground mt-1 font-bold uppercase tracking-tight">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-md bg-card">
          <CardHeader className="border-b bg-muted/10 px-6 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
              <BarChart3 className="w-4 h-4 text-primary" />
              Admissions Pipeline Protocol
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[350px] md:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.distribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }} />
                <ChartTooltip 
                  cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                  {analytics.distribution.map((entry, index) => (
                    <Cell key={`dist-cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-card">
          <CardHeader className="border-b bg-muted/10 px-6 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
              <Target className="w-4 h-4 text-primary" />
              Business Model Split
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[350px] md:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.modelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                >
                  <Cell fill="#2563EB" />
                  <Cell fill="#D4AF37" />
                </Pie>
                <ChartTooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-4 px-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#2563EB]" />
                <span className="text-[8px] font-black uppercase text-slate-500">B2B (Partner)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                <span className="text-[8px] font-black uppercase text-slate-500">B2C (Direct)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-md bg-card">
          <CardHeader className="border-b bg-muted/10 px-6 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
              <Briefcase className="w-4 h-4 text-primary" />
              Counselor Portfolio oversight
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[350px] md:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.personnelYield} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 900, fill: '#64748b' }} width={80} />
                <ChartTooltip 
                  labelClassName="font-black uppercase text-[10px]"
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} fill="#2563EB" barSize={15} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md bg-card">
          <CardHeader className="border-b bg-muted/10 px-6 py-4">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
              <Globe className="w-4 h-4 text-primary" />
              Regional Hub Recruitment Mix
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-[350px] md:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.regionalData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {analytics.regionalData.map((entry, index) => (
                    <Cell key={`regional-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-4 mt-4 px-4">
              {analytics.regionalData.map((entry, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-[8px] font-black uppercase text-slate-500">{entry.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
