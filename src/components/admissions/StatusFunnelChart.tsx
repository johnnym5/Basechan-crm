"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList } from "recharts";

interface FunnelData {
  stage: string;
  count: number;
}

interface StatusFunnelChartProps {
  title: string;
  description: string;
  data: FunnelData[];
  color: string;
}

export function StatusFunnelChart({ title, description, data, color }: StatusFunnelChartProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="flex-1 min-h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 30, left: -10, bottom: 0 }} barSize={32}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
            <XAxis 
              type="number" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#6B7280", fontSize: 12, fontWeight: 500 }} 
            />
            <YAxis 
              dataKey="stage" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: "#374151", fontSize: 12, fontWeight: 600 }} 
              width={140}
            />
            <Tooltip 
              cursor={{ fill: "transparent" }}
              contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
              itemStyle={{ color: "#333", fontWeight: "bold" }}
            />
            <Bar dataKey="count" radius={[0, 100, 100, 0]} fill={color}>
              <LabelList 
                dataKey="count" 
                position="right" 
                fill="#374151"
                fontWeight="bold"
                fontSize={13}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
