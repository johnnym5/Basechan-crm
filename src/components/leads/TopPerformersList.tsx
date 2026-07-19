"use client";

import { getInitials } from "@/lib/utils";

const PERFORMERS = [
  { name: "Sarah Jenkins", role: "Sr. Counselor", conversion: 85, color: "bg-emerald-500" },
  { name: "Michael Chen", role: "Counselor", conversion: 72, color: "bg-blue-500" },
  { name: "Aisha Bello", role: "Counselor", conversion: 68, color: "bg-amber-500" },
  { name: "David Smith", role: "Agent", conversion: 54, color: "bg-purple-500" },
  { name: "Elena Rodriguez", role: "Counselor", conversion: 45, color: "bg-slate-400" },
];

export function TopPerformersList() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Top Performers</h2>
        <p className="text-sm text-muted-foreground">Highest conversion rates this month.</p>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
        {PERFORMERS.map((person, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-bold text-muted-foreground shadow-sm ring-1 ring-border/50">
              {getInitials(person.name)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-end mb-1.5">
                <div>
                  <p className="text-sm font-bold text-foreground truncate">{person.name}</p>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">{person.role}</p>
                </div>
                <span className="text-sm font-bold text-foreground">{person.conversion}%</span>
              </div>
              <div className="h-2.5 w-full bg-muted/50 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${person.color}`} 
                  style={{ width: `${person.conversion}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
