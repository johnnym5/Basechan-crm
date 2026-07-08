"use client";

import { useState, useTransition } from "react";
import {
  Mail,
  MessageCircle,
  Send,
  AlertCircle,
  ChevronRight,
  Clock,
  UserCircle,
  Smartphone,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn, formatDateSafe } from "@/lib/utils";
import { Message, Student } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { sendEmailAction, sendWhatsAppAction } from "@/app/actions/communication";
import { useToast } from "@/hooks/use-toast";
import { useMessages } from "@/hooks/useMessages";

interface MessagesTabContentProps {
  student: Student;
}

export function MessagesTabContent({ student }: MessagesTabContentProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const { messages, loading: messagesLoading } = useMessages(student.id);

  // Composer State
  const [channel, setChannel] = useState<"Email" | "WhatsApp">("Email");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const handleDispatch = async () => {
    if (!body.trim()) return;
    if (channel === "Email" && !subject.trim()) {
      toast({ variant: "destructive", title: "Missing Subject", description: "Email transmissions require a valid subject line." });
      return;
    }

    startTransition(async () => {
      let result;
      if (channel === "Email") {
        result = await sendEmailAction({
          studentId: student.id,
          agencyId: student.agencyId || 'BSI_GLOBAL_DEFAULT',
          to: student.email,
          subject,
          body,
          senderId: profile?.uid || "System",
          senderName: profile?.fullName || "System",
          senderRole: profile?.role || "counselor"
        });
      } else {
        result = await sendWhatsAppAction({
          studentId: student.id,
          agencyId: student.agencyId || 'BSI_GLOBAL_DEFAULT',
          phone: student.phone,
          body,
          senderId: profile?.uid || "System",
          senderName: profile?.fullName || "System",
          senderRole: profile?.role || "counselor"
        });
      }

      if (result.success) {
        toast({ title: "Transmission Successful", description: result.message });
        setSubject("");
        setBody("");
      } else {
        toast({ variant: "destructive", title: "Transmission Failed", description: result.message });
      }
    });
  };

  if (messagesLoading) {
    return (
      <div className="flex flex-col h-[600px] items-center justify-center bg-white/50 rounded-[2rem] border border-slate-200">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Synchronizing Messaging Feed...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-250px)] min-h-[650px] gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">

      {/* Messages Timeline Feed */}
      <div className="flex-1 min-h-0 bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" /> Transmission History
          </h3>
          <Badge variant="outline" className="font-black uppercase text-[9px] tracking-widest bg-white">
            {messages.length} Records
          </Badge>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-8">
            {messages.sort((a, b) => b.timestamp - a.timestamp).map((msg) => (
              <div key={msg.id} className="flex gap-5 group">
                <div className="flex flex-col items-center shrink-0">
                  <div className={cn(
                    "w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm border transition-transform group-hover:scale-105",
                    msg.channel === "Email" ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-emerald-50 text-emerald-600 border-emerald-100"
                  )}>
                    {msg.channel === "Email" ? <Mail className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
                  </div>
                  <div className="w-px h-full bg-slate-100 mt-2" />
                </div>

                <div className="flex-1 pb-2">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      {formatDateSafe(msg.timestamp, "MMM d, HH:mm")} • {msg.channel} Transmission
                    </p>
                    <Badge className={cn(
                      "border-none font-black text-[8px] uppercase tracking-tighter",
                      msg.status === 'Sent' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-600"
                    )}>
                      {msg.status}
                    </Badge>
                  </div>
                  <div className="bg-slate-50/50 p-5 rounded-[1.5rem] border border-slate-100 group-hover:border-blue-100 group-hover:bg-white transition-all duration-300">
                    <p className="text-sm font-medium text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-3 pl-1">
                    <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center text-[8px] font-black text-blue-700 uppercase">
                      {(msg.senderName || "U")[0]}
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{msg.senderName} • {msg.senderRole}</span>
                  </div>
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="py-24 text-center space-y-4 opacity-30">
                <div className="size-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                  <Mail className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">Registry Sequence Idle</p>
                  <p className="text-[10px] font-medium text-slate-500 uppercase mt-1">No outbound transmissions recorded for this profile.</p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Message Composer (Sticky Bottom) */}
      <div className="bg-[#0d1e30] rounded-[2.5rem] p-6 md:p-8 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
          {channel === "Email" ? <Mail className="w-48 h-48 text-white" /> : <MessageCircle className="w-48 h-48 text-white" />}
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-white text-xl font-black uppercase tracking-tighter flex items-center gap-2 leading-none">
                Omnichannel Composer <ChevronRight className="w-5 h-5 text-[#cab348]" />
              </h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Select Protocol & Execute Transmission</p>
            </div>

            <Select value={channel} onValueChange={(v: any) => setChannel(v)}>
              <SelectTrigger className="w-[200px] h-11 bg-white/5 border-white/10 text-white font-black uppercase text-[10px] tracking-widest rounded-xl focus:ring-[#cab348] ring-offset-[#0d1e30] hover:bg-white/10 transition-all">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#0d1e30] border-white/10 text-white rounded-xl">
                <SelectItem value="Email" className="font-black uppercase text-[10px] tracking-widest focus:bg-white/10 focus:text-white">Email Protocol</SelectItem>
                <SelectItem value="WhatsApp" className="font-black uppercase text-[10px] tracking-widest focus:bg-white/10 focus:text-white">WhatsApp Protocol</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            {channel === "Email" ? (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Subject Authority</label>
                  <Input
                    placeholder="Enter clinical subject line..."
                    className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 font-bold focus:border-[#cab348] transition-all rounded-xl shadow-inner"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={isPending}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Transmission Body</label>
                  <Textarea
                    placeholder="Compose email payload..."
                    className="min-h-[140px] bg-white/5 border-white/10 text-white placeholder:text-white/20 font-medium focus:border-[#cab348] transition-all rounded-2xl resize-none shadow-inner"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    disabled={isPending}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <Alert className="bg-[#cab348]/10 border-[#cab348]/20 text-white rounded-2xl">
                  <AlertCircle className="w-4 h-4 text-[#cab348]" />
                  <AlertTitle className="text-[10px] font-black uppercase tracking-widest text-[#cab348]">Twilio Template Protocol</AlertTitle>
                  <AlertDescription className="text-[10px] font-bold text-slate-300 uppercase leading-relaxed">
                    Outbound sessions beyond 24 hours require pre-approved clinical templates. Ensure compliance with WhatsApp Business API directives.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1">Instant Message Payload</label>
                  <Textarea
                    placeholder="Compose WhatsApp transmission..."
                    className="min-h-[140px] bg-white/5 border-white/10 text-white placeholder:text-white/20 font-medium focus:border-[#cab348] transition-all rounded-2xl resize-none shadow-inner"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    disabled={isPending}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/5">
            <div className="flex items-center gap-6 text-slate-400 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <UserCircle className="w-4 h-4 text-[#cab348]" /> {student.name}
              </div>
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#cab348]" /> {channel === "Email" ? student.email : student.phone}
              </div>
            </div>

            <Button
              onClick={handleDispatch}
              disabled={isPending || !body.trim()}
              className="h-14 w-full sm:w-auto px-12 bg-[#cab348] hover:bg-[#cab348]/90 text-[#0d1e30] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-black/20 gap-3 group transition-all active:scale-95 disabled:opacity-50"
            >
              {isPending ? (
                <div className="w-5 h-5 border-2 border-[#0d1e30] border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Execute Dispatch <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

    </div>
  );
}
