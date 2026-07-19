"use client";

import { useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

const CITY_DATA = [
  { name: "Lagos", value: 800, color: "#D0BCFF" }, // Primary Tonal
  { name: "Abuja", value: 600, color: "#CCC2DC" }, // Secondary Tonal
  { name: "Port Harcourt", value: 400, color: "#EFB8C8" }, // Tertiary Tonal
  { name: "Other", value: 200, color: "#F2B8B5" }, // Error Tonal
];

const DESTINATION_DATA = [
  { name: "UK", value: 900, color: "#D0BCFF" },
  { name: "Canada", value: 500, color: "#CCC2DC" },
  { name: "USA", value: 400, color: "#EFB8C8" },
  { name: "Australia", value: 200, color: "#F2B8B5" },
];

const BRANCH_DATA = [
  { name: "Lagos HQ", value: 1200, color: "#D0BCFF" },
  { name: "Abuja", value: 500, color: "#CCC2DC" },
  { name: "Kano", value: 300, color: "#EFB8C8" },
];

const SOURCE_DATA = [
  { name: "Direct", value: 800, color: "#D0BCFF" },
  { name: "Agent", value: 700, color: "#CCC2DC" },
  { name: "Referral", value: 500, color: "#EFB8C8" },
];

type MatrixTab = "CITY" | "DESTINATION" | "BRANCH" | "SOURCE";

export function ApplicationMatrixChart() {
  const [activeTab, setActiveTab] = useState<MatrixTab>("CITY");

  const data = 
    activeTab === "CITY" ? CITY_DATA :
    activeTab === "DESTINATION" ? DESTINATION_DATA :
    activeTab === "BRANCH" ? BRANCH_DATA :
    SOURCE_DATA;

  const total = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6 flex justify-center overflow-x-auto pb-2 scrollbar-none">
        <div className="flex p-1 bg-muted/50 rounded-full">
          {(["CITY", "DESTINATION", "BRANCH", "SOURCE"] as MatrixTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap",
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

      <div className="flex-1 flex items-center">
        <div className="relative w-1/2 min-h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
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
            <span className="text-2xl font-bold text-foreground">{total}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Apps</span>
          </div>
        </div>
        
        <div className="w-1/2 pl-4 flex flex-col gap-3 justify-center">
          {data.map((entry, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground leading-tight">{entry.name}</span>
                <span className="text-xs font-medium text-muted-foreground leading-tight">{entry.value}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
