"use client";

import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

const SOURCE_DATA = [
  { name: "Direct", value: 400, color: "#4285F4" }, // Google Blue
  { name: "Agent", value: 300, color: "#34A853" }, // Google Green
  { name: "Referral", value: 200, color: "#FBBC05" }, // Google Yellow
  { name: "Event", value: 100, color: "#EA4335" }, // Google Red
];

const DESTINATION_DATA = [
  { name: "UK", value: 450, color: "#4285F4" },
  { name: "Canada", value: 250, color: "#34A853" },
  { name: "USA", value: 200, color: "#FBBC05" },
  { name: "Australia", value: 100, color: "#EA4335" },
];

const BRANCH_DATA = [
  { name: "Lagos HQ", value: 500, color: "#4285F4" },
  { name: "Abuja", value: 300, color: "#34A853" },
  { name: "Port Harcourt", value: 150, color: "#FBBC05" },
  { name: "Kano", value: 50, color: "#EA4335" },
];

type MatrixTab = "SOURCE" | "DESTINATION" | "BRANCH";

export function LeadsMatrixChart() {
  const [activeTab, setActiveTab] = useState<MatrixTab>("SOURCE");

  const data = 
    activeTab === "SOURCE" ? SOURCE_DATA :
    activeTab === "DESTINATION" ? DESTINATION_DATA :
    BRANCH_DATA;

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-center">
        <div className="flex p-1 bg-muted/50 rounded-full">
          {(["SOURCE", "DESTINATION", "BRANCH"] as MatrixTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-1.5 text-xs font-semibold rounded-full transition-colors",
                activeTab === tab 
                  ? "bg-surface shadow-sm text-foreground" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={90}
              paddingAngle={5}
              dataKey="value"
              strokeWidth={0}
              cornerRadius={10}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)" }}
              itemStyle={{ color: "#333", fontWeight: "bold" }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold text-foreground">{total}</span>
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-y-3 gap-x-2">
        {data.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-sm font-medium text-foreground">{entry.name}</span>
            <span className="text-sm text-muted-foreground ml-auto">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
