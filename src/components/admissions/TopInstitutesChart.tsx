"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from "recharts";

const INSTITUTES_DATA = [
  { name: "University of Sunderland", count: 120 },
  { name: "Wolverhampton", count: 95 },
  { name: "Teesside University", count: 85 },
  { name: "University of Hull", count: 70 },
  { name: "Ulster University", count: 65 },
];

export function TopInstitutesChart() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Top Institutes</h2>
        <p className="text-sm text-muted-foreground">Most applications by university.</p>
      </div>

      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={INSTITUTES_DATA} layout="vertical" margin={{ top: 0, right: 30, left: -20, bottom: 0 }} barSize={24}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
            <XAxis 
              type="number" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }} 
            />
            <YAxis 
              dataKey="name" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#374151", fontSize: 12, fontWeight: 600 }} 
              width={160}
            />
            <Tooltip 
              cursor={{ fill: "transparent" }}
              contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              itemStyle={{ color: "#333", fontWeight: "bold" }}
            />
            <Bar dataKey="count" radius={[0, 100, 100, 0]} fill="#4285F4">
               <LabelList 
                dataKey="count" 
                position="right" 
                fill="#374151"
                fontWeight="bold"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
