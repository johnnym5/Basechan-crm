"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const CITIES_DATA = [
  { city: "Lagos", leads: 850 },
  { city: "Abuja", leads: 620 },
  { city: "Port Harcourt", leads: 410 },
  { city: "Kano", leads: 290 },
  { city: "Ibadan", leads: 180 },
];

export function TopCitiesChart() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Top Cities</h2>
        <p className="text-sm text-muted-foreground">Leads by location.</p>
      </div>

      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={CITIES_DATA} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
            <XAxis 
              type="number" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }} 
            />
            <YAxis 
              dataKey="city" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#374151", fontSize: 13, fontWeight: 600 }} 
            />
            <Tooltip 
              cursor={{ fill: "transparent" }}
              contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              itemStyle={{ color: "#333", fontWeight: "bold" }}
            />
            <Bar dataKey="leads" radius={[0, 100, 100, 0]} barSize={24}>
              {CITIES_DATA.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? "#4285F4" : index === 1 ? "#34A853" : "#9CA3AF"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
