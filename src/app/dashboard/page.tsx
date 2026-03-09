"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Send, 
  Plane, 
  Wallet, 
  TrendingUp, 
  CheckCircle2,
  Clock
} from "lucide-react";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts";
import { formatDistanceToNow } from "date-fns";

export default function DashboardPage() {
  const [metrics, setMetrics] = useState({
    totalStudents: 0,
    applied: 0,
    visa: 0,
    travelled: 0,
    totalPof: 0,
    verifiedPof: 0
  });

  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Fetch Metrics
      const studentSnap = await getDocs(collection(db, "students"));
      const pofSnap = await getDocs(collection(db, "pof_records"));
      
      const students = studentSnap.docs.map(d => d.data());
      const pof = pofSnap.docs.map(d => d.data());

      setMetrics({
        totalStudents: students.length,
        applied: students.filter(s => s.status === 'Applied').length,
        visa: students.filter(s => s.status === 'Visa').length,
        travelled: students.filter(s => s.status === 'Travelled').length,
        totalPof: pof.length,
        verifiedPof: pof.filter(p => p.status === 'Verified').length
      });

      // Fetch Recent Activity (Last 5 student updates)
      const activityQuery = query(
        collection(db, "students"), 
        orderBy("lastContacted", "desc"), 
        limit(5)
      );
      const activitySnap = await getDocs(activityQuery);
      setRecentActivities(activitySnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })));

      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  const chartData = [
    { name: 'Prospects', value: metrics.totalStudents - metrics.applied - metrics.visa - metrics.travelled },
    { name: 'Applied', value: metrics.applied },
    { name: 'Visa', value: metrics.visa },
    { name: 'Travelled', value: metrics.travelled },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Students" 
          value={metrics.totalStudents} 
          icon={<Users className="w-6 h-6" />}
          description="Active prospects & applicants"
          color="bg-primary/10 text-primary"
        />
        <MetricCard 
          title="Visa Processing" 
          value={metrics.visa} 
          icon={<Send className="w-6 h-6" />}
          description="In progress applications"
          color="bg-amber-100 text-amber-600"
        />
        <MetricCard 
          title="Successful Travels" 
          value={metrics.travelled} 
          icon={<Plane className="w-6 h-6" />}
          description="Life-changing journeys"
          color="bg-emerald-100 text-emerald-600"
        />
        <MetricCard 
          title="POF Verified" 
          value={`${metrics.verifiedPof}/${metrics.totalPof}`} 
          icon={<Wallet className="w-6 h-6" />}
          description="Verified financial proof"
          color="bg-blue-100 text-blue-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-slate-200 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Application Funnel
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-8 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                />
                <Bar dataKey="value" fill="#4D38BF" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm overflow-hidden">
          <CardHeader className="bg-slate-50/50 border-b">
            <CardTitle className="text-lg font-bold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {recentActivities.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  No recent activity recorded
                </div>
              ) : (
                recentActivities.map((activity) => (
                  <ActivityItem 
                    key={activity.id}
                    icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    title={`${activity.name} status: ${activity.status}`}
                    time={formatDistanceToNow(activity.lastContacted.toDate(), { addSuffix: true })}
                  />
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, description, color }: any) {
  return (
    <Card className="border-slate-200 shadow-sm hover:shadow-md transition-bsi">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-xl ${color}`}>
            {icon}
          </div>
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-medium text-slate-500">{title}</h4>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-400 font-medium">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ icon, title, time }: any) {
  return (
    <div className="p-4 flex gap-3 items-start hover:bg-slate-50 transition-bsi">
      <div className="mt-0.5">{icon}</div>
      <div>
        <p className="text-sm font-semibold text-slate-800 leading-tight">{title}</p>
        <p className="text-[10px] text-slate-400 font-medium uppercase mt-1">{time}</p>
      </div>
    </div>
  );
}