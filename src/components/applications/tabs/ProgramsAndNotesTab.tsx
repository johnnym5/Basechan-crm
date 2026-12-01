"use client";

import { useState } from "react";
import { GraduationCap, NotebookPen, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Application } from "@/lib/types";
import { formatDateSafe } from "@/lib/utils";
import type { ApplicationDashboardRecord } from "../types";

interface NoteRecord { id: string; text: string; author: string; createdAt: number; }
interface ProgramsAndNotesTabProps {
  record: ApplicationDashboardRecord;
  onUpdateApplication?: (changes: Partial<Application>) => Promise<void>;
  showProgram?: boolean;
}

export function ProgramsAndNotesTab({ record, onUpdateApplication, showProgram = true }: ProgramsAndNotesTabProps) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const { profile } = useAuth();
  const { toast } = useToast();
  const notes = Array.isArray(record.sourceApplication.notes)
    ? record.sourceApplication.notes as NoteRecord[]
    : [];

  const handleAddNote = async () => {
    if (!note.trim() || !onUpdateApplication || saving) return;
    const nextNote: NoteRecord = {
      id: crypto.randomUUID(),
      text: note.trim(),
      author: profile?.fullName || "Staff member",
      createdAt: Date.now(),
    };
    setSaving(true);
    try {
      await onUpdateApplication({ notes: [nextNote, ...notes] });
      setNote("");
      toast({ title: "Note saved", description: "The note is attached to this application." });
    } catch (error) {
      toast({ variant: "destructive", title: "Note not saved", description: error instanceof Error ? error.message : "Please try again." });
    } finally { setSaving(false); }
  };

  return <div className="space-y-5">
    {showProgram && <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-4 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-blue-700"><GraduationCap className="size-5" /></div><div><h3 className="text-lg font-semibold text-slate-950">Academic Program</h3><p className="text-sm text-slate-500">Program details recorded for this application.</p></div></div>
      <div className="rounded-2xl bg-slate-50 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold text-slate-950">{record.institution}</p><p className="mt-1 text-sm text-slate-700">{record.program}</p></div><Badge variant="outline" className="rounded-full">Preference {record.preferenceOrder || 1}</Badge></div>
        <p className="mt-3 text-xs text-slate-600">Intake: {record.intake}</p>
      </div>
    </section>}

    <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-4 flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-full bg-violet-50 text-violet-700"><NotebookPen className="size-5" /></div><div><h3 className="text-lg font-semibold text-slate-950">Application Notes</h3><p className="text-sm text-slate-500">Private staff notes attached to this application.</p></div></div>
      {onUpdateApplication && <div className="mb-5 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200">
        <Textarea placeholder="Write an internal application note…" value={note} onChange={(event) => setNote(event.target.value)} className="min-h-20 resize-y border-0 bg-transparent focus-visible:ring-0" />
        <div className="flex justify-end"><Button type="button" onClick={() => void handleAddNote()} disabled={!note.trim() || saving} size="sm" className="rounded-full"><Send className="mr-2 size-4" />{saving ? "Saving…" : "Post note"}</Button></div>
      </div>}
      {notes.length === 0 ? <p className="rounded-2xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No notes have been recorded for this application.</p> : <div className="space-y-3">{notes.map((item) => <article key={item.id} className="rounded-2xl bg-slate-50 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span className="font-medium text-slate-900">{item.author || "Staff member"}</span><time>{formatDateSafe(item.createdAt, "MMM d, yyyy h:mm a")}</time></div><p className="whitespace-pre-wrap text-sm text-slate-700">{item.text}</p>
      </article>)}</div>}
    </section>
  </div>;
}
