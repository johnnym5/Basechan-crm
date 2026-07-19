"use client";

import { Bot, Phone, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface CallLogsTabProps {
  record: ApplicationDashboardRecord;
}

export function CallLogsTab({ record }: CallLogsTabProps) {
  const callLogs = [
    {
      id: 1,
      type: "manual",
      agent: record.agentName,
      date: Date.now() - 1000 * 60 * 60 * 24 * 2, // 2 days ago
      duration: "04:23",
      summary: "Student called to ask about the LOA processing time. Informed them it usually takes 2-3 weeks.",
    },
    {
      id: 2,
      type: "ai",
      agent: "AI Assistant (Voice)",
      date: Date.now() - 1000 * 60 * 60 * 24 * 5, // 5 days ago
      duration: "02:15",
      summary: "Routine check-in regarding document submission. Intent: progress update. Sentiment: neutral-positive.",
      transcript: "AI: Hello, this is the Basechan CRM virtual assistant calling to check on your application for the MSc program. \n\nStudent: Hi, yes I'm just waiting for my previous university to send the final transcript. \n\nAI: Understood. Please upload it to your portal as soon as you receive it so we can proceed with your application. Have a great day.",
    },
  ];

  return (
    <div className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-950">Call Logs</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          History of all manual and AI-driven telephone interactions.
        </p>
      </div>

      <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
        {callLogs.map((log) => (
          <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            {/* Timeline Dot */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 relative">
              {log.type === "ai" ? <Bot className="h-4 w-4 text-[#006A6A]" /> : <Phone className="h-4 w-4 text-[#4F378B]" />}
            </div>

            {/* Content Card */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-[24px] bg-[#F7F2FA] ring-1 ring-[#E7E0EC] hover:ring-[#D0C4D8] transition-colors">
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline" className="rounded-full bg-white text-xs text-slate-600 font-medium">
                  {log.agent}
                </Badge>
                <div className="text-xs font-medium text-slate-400">
                  {formatDateSafe(log.date, "MMM d")} • {log.duration}
                </div>
              </div>
              <p className="text-sm text-slate-700">{log.summary}</p>

              {log.type === "ai" && log.transcript && (
                <Collapsible className="mt-3">
                  <CollapsibleTrigger className="flex items-center text-xs font-semibold text-[#006A6A] hover:underline">
                    View Transcript <ChevronDown className="ml-1 h-3 w-3" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="mt-2 rounded-[16px] bg-white p-3 text-xs text-slate-600 ring-1 ring-slate-200 whitespace-pre-wrap">
                    {log.transcript}
                  </CollapsibleContent>
                </Collapsible>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
