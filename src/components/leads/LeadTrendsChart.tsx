"use client";

import { useState } from "react";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

const TRENDS_DATA = [
  { month: "Jan", leads: 120, growth: 100 },
  { month: "Feb", leads: 180, growth: 150 },
  { month: "Mar", leads: 150, growth: 170 },
  { month: "Apr", leads: 250, growth: 220 },
  { month: "May", leads: 210, growth: 280 },
  { month: "Jun", leads: 380, growth: 350 },
  { month: "Jul", leads: 310, growth: 390 },
];

export function LeadTrendsChart() {
  const [view, setView] = useState<"TRENDS" | "GROWTH">("TRENDS");

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Lead Trends & Growth</h2>
          <p className="text-sm text-muted-foreground">Monthly lead acquisition over time.</p>
        </div>
        <div className="flex p-1 bg-muted/50 rounded-full">
          <button
            onClick={() => setView("TRENDS")}
            className={cn(
              "px-4 py-1.5 text-xs font-semibold rounded-full transition-colors",
              view === "TRENDS" ? "bg-surface shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Trends
          </button>
          <button
            onClick={() => setView("GROWTH")}
            className={cn(
              "px-4 py-1.5 text-xs font-semibold rounded-full transition-colors",
              view === "GROWTH" ? "bg-surface shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Growth
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          {view === "TRENDS" ? (
            <LineChart data={TRENDS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              <Line 
                type="monotone" 
                dataKey="leads" 
                stroke="#4285F4" 
                strokeWidth={4} 
                dot={false}
                activeDot={{ r: 6, fill: "#4285F4", stroke: "#fff", strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <AreaChart data={TRENDS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34A853" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#34A853" stopOpacity={0}/>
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
                dataKey="growth" 
                stroke="#34A853" 
                strokeWidth={4} 
                fillOpacity={1} 
                fill="url(#colorGrowth)" 
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
