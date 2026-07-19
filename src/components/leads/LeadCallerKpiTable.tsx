"use client";

import { getInitials, cn } from "@/lib/utils";

const KPI_DATA = [
  { name: "Sarah Jenkins", role: "Sr. Counselor", leads: 150, applications: 45, enrolments: 38, conv: 84 },
  { name: "Michael Chen", role: "Counselor", leads: 120, applications: 35, enrolments: 25, conv: 71 },
  { name: "Aisha Bello", role: "Counselor", leads: 180, applications: 50, enrolments: 34, conv: 68 },
  { name: "David Smith", role: "Agent", leads: 90, applications: 20, enrolments: 11, conv: 55 },
  { name: "Elena Rodriguez", role: "Counselor", leads: 110, applications: 15, enrolments: 5, conv: 33 },
];

export function LeadCallerKpiTable() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="mb-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Lead Caller KPIs</h2>
        <p className="text-sm text-muted-foreground">Performance tracking by counselor.</p>
      </div>

      <div className="w-full overflow-x-auto rounded-[24px] border border-border/50 bg-background/50">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider font-bold">
            <tr>
              <th className="px-6 py-4 rounded-tl-[24px]">Caller Name</th>
              <th className="px-6 py-4">No. of Leads</th>
              <th className="px-6 py-4">Applications</th>
              <th className="px-6 py-4">Enrolments</th>
              <th className="px-6 py-4 rounded-tr-[24px]">Conv. %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {KPI_DATA.map((row, i) => (
              <tr key={i} className="hover:bg-muted/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary shadow-sm">
                      {getInitials(row.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{row.name}</p>
                      <p className="text-[10px] uppercase text-muted-foreground">{row.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-medium text-foreground">{row.leads}</td>
                <td className="px-6 py-4 font-medium text-foreground">{row.applications}</td>
                <td className="px-6 py-4 font-medium text-foreground">{row.enrolments}</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold",
                    row.conv >= 80 ? "bg-emerald-500/10 text-emerald-600" :
                    row.conv >= 50 ? "bg-amber-500/10 text-amber-600" :
                    "bg-red-500/10 text-red-600"
                  )}>
                    {row.conv}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
