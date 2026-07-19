"use client";

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const GROWTH_DATA = [
  { month: "Jan", students: 100 },
  { month: "Feb", students: 150 },
  { month: "Mar", students: 170 },
  { month: "Apr", students: 220 },
  { month: "May", students: 280 },
  { month: "Jun", students: 350 },
  { month: "Jul", students: 390 },
];

export function StudentGrowthChart() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Student Growth</h2>
        <p className="text-sm text-muted-foreground">Cumulative application growth.</p>
      </div>

      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={GROWTH_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4285F4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#4285F4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis 
              dataKey="month" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }} 
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }} 
            />
            <Tooltip 
              contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              itemStyle={{ color: "#333", fontWeight: "bold" }}
            />
            <Area 
              type="monotone" 
              dataKey="students" 
              stroke="#4285F4" 
              strokeWidth={4} 
              fillOpacity={1} 
              fill="url(#colorStudents)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
