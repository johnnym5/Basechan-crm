"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_DATA = [
  { stage: "Created", color: "bg-slate-400", values: { "2026": 1200, "2025": 4500, "2024": 3800 } },
  { stage: "Welcome Message", color: "bg-blue-400", values: { "2026": 1150, "2025": 4100, "2024": 3500 } },
  { stage: "Counselling Booked", color: "bg-indigo-500", values: { "2026": 850, "2025": 3200, "2024": 2800 } },
  { stage: "Applied", color: "bg-amber-500", values: { "2026": 600, "2025": 2100, "2024": 1900 } },
  { stage: "Offer Received", color: "bg-orange-500", values: { "2026": 450, "2025": 1800, "2024": 1500 } },
  { stage: "Visa Approved", color: "bg-teal-500", values: { "2026": 380, "2025": 1500, "2024": 1200 } },
  { stage: "Converted", color: "bg-emerald-500", values: { "2026": 350, "2025": 1400, "2024": 1100 } },
  { stage: "Lost/Rejected", color: "bg-red-500", values: { "2026": 50, "2025": 400, "2024": 300 } },
  { stage: "Deferred", color: "bg-purple-500", values: { "2026": 0, "2025": 120, "2024": 80 } },
];

const YEARS = ["2026", "2025", "2024"];

export function LeadStatusReportTable() {
  const [filter, setFilter] = useState("yearly");

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Lead Status Report</h2>
          <p className="text-sm text-muted-foreground">Historical progression matrix.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select defaultValue="created_at">
            <SelectTrigger className="w-[140px] rounded-full h-9 border-border bg-muted/30 text-xs shadow-sm">
              <SelectValue placeholder="Date Field" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="created_at">Created At</SelectItem>
              <SelectItem value="updated_at">Updated At</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[140px] rounded-full h-9 border-border bg-muted/30 text-xs shadow-sm">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="yearly">Yearly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-[24px] border border-border/50 bg-background/50">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4 rounded-tl-[24px]">Stage</th>
              {YEARS.map(year => (
                <th key={year} className="px-6 py-4 text-right">{year}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {STATUS_DATA.map((row, i) => (
              <tr key={i} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${row.color}`} />
                    <span className="font-semibold text-foreground">{row.stage}</span>
                  </div>
                </td>
                {YEARS.map(year => {
                  const val = row.values[year as keyof typeof row.values] || 0;
                  return (
                    <td key={year} className="px-6 py-3 text-right">
                      {val === 0 ? (
                        <span className="text-muted-foreground/40">—</span>
                      ) : (
                        <span className="font-medium text-foreground">{val.toLocaleString()}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {/* Total Row */}
            <tr className="bg-muted/10 border-t-2 border-border/80">
              <td className="px-6 py-4 font-black uppercase text-foreground text-xs">Total</td>
              {YEARS.map(year => {
                const total = STATUS_DATA.reduce((acc, curr) => acc + (curr.values[year as keyof typeof curr.values] || 0), 0);
                return (
                  <td key={year} className="px-6 py-4 text-right font-black text-foreground">
                    {total.toLocaleString()}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
