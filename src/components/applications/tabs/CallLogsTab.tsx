"use client";

import { useState } from "react";
import { Bot, Phone, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Application } from "@/lib/types";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface ApplicationCall { id: string; summary: string; duration?: string; createdAt: number; createdBy: string; }
interface CallLogsTabProps {
  record: ApplicationDashboardRecord;
  onUpdateApplication?: (changes: Partial<Application>) => Promise<void>;
}

export function CallLogsTab({ record, onUpdateApplication }: CallLogsTabProps) {
  const [summary, setSummary] = useState("");
  const [duration, setDuration] = useState("");
  const [saving, setSaving] = useState(false);
  const { profile } = useAuth();
  const { toast } = useToast();
  const callLogs = Array.isArray(record.sourceApplication.callLogs)
    ? record.sourceApplication.callLogs as ApplicationCall[]
    : [];

  const addCall = async () => {
    if (!summary.trim() || !onUpdateApplication || saving) return;
    const entry: ApplicationCall = {
      id: crypto.randomUUID(),
      summary: summary.trim(),
      ...(duration.trim() ? { duration: duration.trim() } : {}),
      createdAt: Date.now(),
      createdBy: profile?.fullName || "Staff member",
    };
    setSaving(true);
    try {
      await onUpdateApplication({ callLogs: [entry, ...callLogs] });
      setSummary(""); setDuration("");
      toast({ title: "Call logged", description: "The record is attached to this application." });
    } catch (error) {
      toast({ variant: "destructive", title: "Call not saved", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setSaving(false); }
  };

  return <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
    <div className="mb-5"><h3 className="text-lg font-semibold text-slate-950">Call Logs</h3><p className="mt-1 text-sm text-slate-600">Manual call notes saved with this application. AI calling is not configured.</p></div>
    {onUpdateApplication && <div className="mb-5 space-y-3 rounded-2xl bg-slate-50 p-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_150px]"><Textarea rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Call outcome and summary" className="rounded-xl bg-white" /><Input value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="Duration (optional)" className="rounded-xl bg-white" /></div>
      <div className="flex justify-end"><Button type="button" size="sm" onClick={() => void addCall()} disabled={!summary.trim() || saving} className="rounded-full"><Send className="mr-2 size-4" />{saving ? "Saving…" : "Log call"}</Button></div>
    </div>}
    {callLogs.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No call records have been saved for this application.</p> : <div className="space-y-3">{callLogs.map((log) => <article key={log.id} className="flex gap-3 rounded-2xl bg-slate-50 p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700"><Phone className="size-4" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-semibold text-slate-900">{log.createdBy}</p><span className="text-xs text-slate-500">{formatDateSafe(log.createdAt, "MMM d, yyyy h:mm a")}{log.duration ? ` · ${log.duration}` : ""}</span></div><p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{log.summary}</p></div>
    </article>)}</div>}
    <div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600"><Bot className="size-4 shrink-0 text-slate-500" /><span>AI call records will appear here when an AI calling provider is configured.</span><Badge variant="outline" className="ml-auto rounded-full">Unavailable</Badge></div>
  </section>;
}
