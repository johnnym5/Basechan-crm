"use client";

import { useState } from "react";
import { Send, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useMessages } from "@/hooks/useMessages";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/hooks/use-toast";

export function StudentChat({ studentId }: { studentId: string }) {
  const { messages, loading, sendMessage } = useMessages(studentId, 'student-staff');
  const { profile } = useAuth();
  const { toast } = useToast();
  const [inputText, setInputText] = useState("");

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const result = await sendMessage(inputText);
    if (result.success) setInputText("");
    else if (result.reason === "unavailable") {
      toast({ variant: "destructive", title: "Unable to send", description: "The conversation is unavailable. Please try again." });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-[500px] border rounded-2xl bg-white items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2"></div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Opening Channel...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[500px] border rounded-2xl bg-white overflow-hidden shadow-sm">
      <div className="p-4 border-b bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-slate-900">Counselor Channel</p>
            <p className="text-[9px] text-green-600 font-bold uppercase tracking-widest">Active Connection</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg) => {
            const isMe = msg.senderId === profile?.uid;
            return (
              <div key={msg.id} className={cn(
                "flex flex-col max-w-[80%]",
                isMe ? "ml-auto items-end" : "items-start"
              )}>
                <div className={cn(
                  "px-4 py-3 rounded-2xl text-sm shadow-sm",
                  isMe 
                    ? "bg-primary text-white rounded-tr-none" 
                    : "bg-slate-100 text-slate-900 rounded-tl-none"
                )}>
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 font-bold uppercase tracking-tighter">
                  {msg.senderName} • {format(msg.timestamp, 'h:mm a')}
                </span>
              </div>
            );
          })}
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground py-20">
              <p className="text-xs font-bold uppercase tracking-widest">No messages in channel.</p>
              <p className="text-[9px] uppercase mt-1">Initiate transmission to begin.</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t bg-slate-50/50">
        <div className="flex items-center gap-2">
          <Input 
            placeholder="Type your transmission..." 
            className="bg-white border-slate-200"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <Button size="icon" className="shrink-0" onClick={handleSend} disabled={!inputText.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
