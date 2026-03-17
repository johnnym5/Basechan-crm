"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, TrendingUp, CheckSquare, Activity, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const stats = [
    { title: "Total Students", value: "1,284", icon: Users, color: "text-blue-600", trend: "+12%" },
    { title: "Active Leads", value: "452", icon: UserCheck, color: "text-[#D4AF37]", trend: "+5%" },
    { title: "Conversion Rate", value: "12.5%", icon: TrendingUp, color: "text-green-600", trend: "+2.1%" },
    { title: "Tasks Today", value: "14", icon: CheckSquare, color: "text-purple-600", trend: "Normal" },
  ];

  const recentActivities = [
    { id: 1, type: "Registration", user: "Sarah Jenkins", detail: "MSc Computer Science", time: "2m ago" },
    { id: 2, type: "Payment", user: "John Doe", detail: "Agency Service Fee", time: "15m ago" },
    { id: 3, type: "Visa", user: "Amina Yusuf", detail: "CAS Issued", time: "1h ago" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Agency Commander</h1>
        <p className="text-muted-foreground">Welcome back, here's your real-time recruitment telemetry.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <p className="text-[9px] font-bold text-green-600 uppercase mt-1">{stat.trend} <span className="text-muted-foreground">vs last month</span></p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold uppercase tracking-wider">Operational Feed</CardTitle>
              <p className="text-xs text-muted-foreground">Recent actions across all recruitment nodes.</p>
            </div>
            <Activity className="w-4 h-4 text-primary opacity-50" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-center justify-between p-3 border rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-white border flex items-center justify-center text-[10px] font-bold text-primary shadow-sm">
                      {act.user.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{act.user} — <span className="text-muted-foreground font-medium">{act.detail}</span></p>
                      <Badge variant="outline" className="text-[9px] uppercase tracking-tighter mt-1">{act.type}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase">
                    <Clock className="w-3 h-3" />
                    {act.time}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-wider">Critical Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3 items-start group cursor-pointer">
                <div className="w-1 h-8 bg-[#D4AF37] rounded-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Follow up on Visa {i}</p>
                  <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">Due: Today, 5:00 PM</p>
                </div>
              </div>
            ))}
            <Button variant="link" className="text-[10px] font-bold uppercase p-0 h-auto text-[#D4AF37]">View Task Center</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}