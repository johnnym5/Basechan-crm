"use client";

import { Bell, ChevronDown, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadsMatrixChart } from "./LeadsMatrixChart";
import { LeadTrendsChart } from "./LeadTrendsChart";
import { TopCitiesChart } from "./TopCitiesChart";
import { TopPerformersList } from "./TopPerformersList";
import { LeadCallerKpiTable } from "./LeadCallerKpiTable";
import { LeadStatusReportTable } from "./LeadStatusReportTable";
import { cn } from "@/lib/utils";

// Dummy Funnel Data
const FUNNEL_STAGES = [
  { stage: "CREATED", count: 1250, conversion: 100, color: "bg-blue-500" },
  { stage: "WELCOME MESSAGE", count: 980, conversion: 78, color: "bg-indigo-500" },
  { stage: "COUNSELLING BOOKED", count: 720, conversion: 57, color: "bg-purple-500" },
  { stage: "OFFER RECEIVED", count: 450, conversion: 36, color: "bg-amber-500" },
  { stage: "CONVERTED", count: 310, conversion: 24, color: "bg-emerald-500" },
];

export function LeadsAnalyticsDashboard() {
  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
      {/* 1. Dashboard Header & Global Actions */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">Leads Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Analytics and performance tracking for lead conversion.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-full shadow-sm bg-surface">
            Lead Report <ChevronDown className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* 2. Top Tier Metrics (Grid of 3 Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Leads Funnel */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 flex flex-col">
          <div className="mb-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Leads Funnel</h2>
            <p className="text-sm text-muted-foreground">Conversion pipeline stages.</p>
          </div>
          <div className="flex-1 flex flex-col justify-center space-y-4">
            {FUNNEL_STAGES.map((item, i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <span>{item.stage}</span>
                  <span className="text-foreground">{item.count} ({item.conversion}%)</span>
                </div>
                <div className="h-3 w-full bg-muted/50 rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full rounded-full transition-all duration-500", item.color)} 
                    style={{ width: `${item.conversion}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-border/50 flex justify-between items-center">
            <span className="text-sm font-semibold text-muted-foreground">Overall Conversion Rate</span>
            <span className="text-xl font-black text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full">24.8%</span>
          </div>
        </div>

        {/* Leads Matrix (Donut Chart) */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1">
          <LeadsMatrixChart />
        </div>

        {/* Top Performers */}
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1 h-[400px]">
          <TopPerformersList />
        </div>

      </div>

      {/* 3. Middle Tier (Red-Flagged Leads) */}
      <div className="bg-red-50/50 dark:bg-red-950/10 rounded-[28px] p-6 shadow-sm border border-red-100 dark:border-red-900/30">
        <div className="mb-4">
          <h2 className="text-lg font-semibold tracking-tight text-red-700 dark:text-red-400">Attention Required: Red-Flagged Leads</h2>
          <p className="text-sm text-red-600/70 dark:text-red-400/70">Users with stuck leads for more than 7 days.</p>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-red-200 dark:scrollbar-thumb-red-900">
          {[
            { name: "John Doe", count: 12 },
            { name: "Alice Smith", count: 8 },
            { name: "Bob Johnson", count: 5 },
            { name: "Eve Williams", count: 3 },
          ].map((user, i) => (
            <div key={i} className="flex-shrink-0 bg-white dark:bg-black/20 rounded-2xl p-4 border border-red-100 dark:border-red-900/50 min-w-[200px]">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-foreground">{user.name}</span>
                <span className="font-black text-red-600">{user.count}</span>
              </div>
              <div className="h-1.5 w-full bg-red-100 dark:bg-red-950 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Bottom Tier (Trends & Growth Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-2">
          <LeadTrendsChart />
        </div>
        <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 lg:col-span-1">
          <TopCitiesChart />
        </div>
      </div>

      {/* 5. Detailed Reporting Tables */}
      <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 overflow-hidden">
        <LeadCallerKpiTable />
      </div>

      <div className="bg-surface rounded-[28px] p-6 shadow-sm border border-border/50 overflow-hidden">
        <LeadStatusReportTable />
      </div>

    </div>
  );
}
