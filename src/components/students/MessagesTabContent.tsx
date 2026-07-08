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
  Smartphone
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

interface MessagesTabContentProps {
  student: Student;
  messages: Message[];
}

export function MessagesTabContent({ student, messages }: MessagesTabContentProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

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
          agencyId: student.agencyId,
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
          agencyId: student.agencyId,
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

  return (
    <div className="flex flex-col h-[calc(100vh-300px)] min-h-[600px] gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">

      {/* Messages Timeline Feed */}
      <div className="flex-1 min-h-0 bg-white/40 dark:bg-black/20 rounded-[2rem] border border-white/40 dark:border-white/10 shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-white/40 dark:border-white/10 bg-white/20 dark:bg-white/5 flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-foreground flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" /> Transmission History
          </h3>
          <Badge variant="outline" className="font-black uppercase text-[9px] tracking-widest bg-white/50 dark:bg-black/30">
            {messages.length} Records
          </Badge>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6">
            {messages.sort((a, b) => b.timestamp - a.timestamp).map((msg) => (
              <div key={msg.id} className="flex gap-4 group">
                <div className="flex flex-col items-center shrink-0">
                  <div className={cn(
                    "w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm border border-white/60 dark:border-white/10 transition-transform group-hover:scale-110",
                    msg.channel === "Email" ? "bg-blue-50 text-blue-600" : "bg-green-50 text-green-600"
                  )}>
                    {msg.channel === "Email" ? <Mail className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
                  </div>
                  <div className="w-px h-full bg-slate-100 dark:bg-slate-800 mt-2" />
                </div>

                <div className="flex-1 pb-6">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      {formatDateSafe(msg.timestamp, "MMM d, HH:mm")} • {msg.channel}
                    </p>
                    <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-none font-black text-[8px] uppercase tracking-tighter">
                      {msg.status}
                    </Badge>
                  </div>
                  <div className="bg-white/80 dark:bg-slate-900/80 p-4 rounded-2xl border border-white/60 dark:border-white/10 shadow-sm">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[8px] font-black uppercase">
                      {(msg.senderName || "U")[0]}
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{msg.senderName} ({msg.senderRole})</span>
                  </div>
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="py-20 text-center space-y-3 opacity-20">
                <Mail className="w-12 h-12 mx-auto" />
                <p className="text-xs font-black uppercase tracking-[0.2em]">Registry Sequence Idle</p>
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
                Omnichannel Composer <ChevronRight className="w-5 h-5 text-primary" />
              </h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Select Protocol & Execute Transmission</p>
            </div>

            <Select value={channel} onValueChange={(v: any) => setChannel(v)}>
              <SelectTrigger className="w-[180px] h-11 bg-white/10 border-white/10 text-white font-black uppercase text-[10px] tracking-widest rounded-xl focus:ring-primary ring-offset-[#0d1e30]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#0d1e30] border-white/10 text-white rounded-xl">
                <SelectItem value="Email" className="font-black uppercase text-[10px] tracking-widest hover:bg-white/10">Email Protocol</SelectItem>
                <SelectItem value="WhatsApp" className="font-black uppercase text-[10px] tracking-widest hover:bg-white/10">WhatsApp Protocol</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            {channel === "Email" ? (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Subject Authority</label>
                  <Input
                    placeholder="Enter clinical subject line..."
                    className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 font-bold focus:border-primary transition-all rounded-xl"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={isPending}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Transmission Body</label>
                  <Textarea
                    placeholder="Compose email payload..."
                    className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/20 font-medium focus:border-primary transition-all rounded-xl resize-none"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    disabled={isPending}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                <Alert className="bg-primary/10 border-primary/20 text-white rounded-2xl">
                  <AlertCircle className="w-4 h-4 text-primary" />
                  <AlertTitle className="text-[10px] font-black uppercase tracking-widest text-primary">Twilio Template Protocol</AlertTitle>
                  <AlertDescription className="text-[10px] font-bold text-slate-300 uppercase leading-relaxed">
                    Outbound sessions beyond 24 hours require pre-approved clinical templates. Ensure compliance with WhatsApp Business API directives.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Instant Message Payload</label>
                  <Textarea
                    placeholder="Compose WhatsApp transmission..."
                    className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/20 font-medium focus:border-primary transition-all rounded-xl resize-none"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    disabled={isPending}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-4 text-slate-500 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <UserCircle className="w-4 h-4" /> {student.name}
              </div>
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" /> {channel === "Email" ? student.email : student.phone}
              </div>
            </div>

            <Button
              onClick={handleDispatch}
              disabled={isPending || !body.trim()}
              className="h-14 px-10 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-primary/20 gap-3 group transition-all active:scale-95"
            >
              {isPending ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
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
