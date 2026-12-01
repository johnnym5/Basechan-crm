"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Building2, Loader2, MessageSquare, RefreshCw, Send } from "lucide-react";
import type { Student } from "@/lib/types";
import { useMessages } from "@/hooks/useMessages";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { messageStatusLabel, submitConversationDraft } from "@/lib/student-portal/conversations";

export function StudentConversationsWorkspace({ student }: { student: Student }) {
  const { messages, loading, sendMessage, refresh } = useMessages(student.id, "student-staff");
  const { profile } = useAuth();
  const { toast } = useToast();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!draft.trim() || sending) return;
    setSending(true);
    try {
      const outcome = await submitConversationDraft(draft, (text) => sendMessage(text, "In-App"));
      if (!outcome) return;
      if (outcome.clearDraft) {
        setDraft("");
      } else if (!outcome.result.success && outcome.result.reason === "unavailable") {
        toast({ variant: "destructive", title: "Unable to send", description: "Your conversation is not ready. Please refresh and try again." });
      } else if (!outcome.result.success && outcome.result.reason === "persistence-failed") {
        toast({ variant: "destructive", title: "Message not saved", description: "Your draft is still here. Check device storage and try again." });
      }
    } catch {
      toast({ variant: "destructive", title: "Message not saved", description: "Your draft is still here. Please try again." });
    } finally {
      setSending(false);
    }
  };

  return <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 pb-8">
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
      <div><p className="text-xs font-medium text-blue-700">Student portal</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Conversations</h1><p className="mt-1 text-sm text-slate-600">Your private in-app conversation with the study team.</p></div>
      <Button type="button" variant="outline" size="sm" onClick={() => void refresh()} className="h-9 rounded-lg border-slate-200 text-xs"><RefreshCw className="mr-2 size-3.5" />Refresh</Button>
    </header>

    <section className="flex min-h-[min(68vh,680px)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
        <span className="flex size-10 items-center justify-center rounded-full bg-blue-50 text-blue-700"><Building2 className="size-5" /></span>
        <div className="min-w-0"><h2 className="text-sm font-semibold text-slate-900">Adviser team</h2><p className="text-xs text-slate-500">{student.name}</p></div>
        <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800">In-app</span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-4 sm:p-6" aria-live="polite">
        {loading ? <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="size-4 animate-spin" />Loading conversation</div>
          : messages.length ? messages.map((message) => {
            const isMe = message.senderId === profile?.uid;
            return <div key={message.id} className={cn("flex max-w-[88%] flex-col gap-1 sm:max-w-[72%]", isMe ? "ml-auto items-end" : "items-start")}>
              <div className={cn("rounded-xl px-4 py-3 text-sm leading-6", isMe ? "rounded-br-sm bg-blue-700 text-white" : "rounded-bl-sm border border-slate-200 bg-white text-slate-900")}>
                {!isMe && <p className="mb-1 text-[11px] font-semibold text-blue-700">{message.senderName}</p>}{message.text}
              </div>
              <span className="px-1 text-[10px] text-slate-500">{format(message.timestamp, "dd MMM, h:mm a")} · {messageStatusLabel(message.status)}</span>
            </div>;
          }) : <div className="flex min-h-64 flex-col items-center justify-center text-center"><span className="flex size-12 items-center justify-center rounded-full border border-dashed border-slate-300 text-slate-400"><MessageSquare className="size-5" /></span><h3 className="mt-3 text-sm font-semibold text-slate-900">No messages yet</h3><p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">Send a message to ask about your applications, documents, or next steps.</p></div>}
      </div>

      <div className="border-t border-slate-100 bg-white p-3 sm:p-4">
        <div className="flex items-end gap-2 rounded-xl bg-slate-100 p-2"><Textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void handleSend(); } }} placeholder="Write a message to your adviser…" rows={2} className="max-h-32 min-h-11 resize-y border-0 bg-transparent text-sm shadow-none focus-visible:ring-0" /><Button type="button" onClick={() => void handleSend()} disabled={!draft.trim() || sending} className="size-10 shrink-0 rounded-lg bg-blue-700 text-white hover:bg-blue-800" aria-label="Send message">{sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}</Button></div>
        <p className="mt-2 px-1 text-[10px] text-slate-500">Messages are saved on this device and sync when a connection is available.</p>
      </div>
    </section>
  </div>;
}
