
"use client";

import { useState } from "react";
import { Send, ShieldCheck, Users, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useMessages } from "@/hooks/useMessages";
import { useAuth } from "@/context/AuthContext";

export default function StaffChatPage() {
  const { messages, loading, sendMessage } = useMessages(undefined, 'staff-internal');
  const { profile } = useAuth();
  const [inputText, setInputText] = useState("");

  const handleSend = async () => {
    if (!inputText.trim()) return;
    await sendMessage(inputText);
    setInputText("");
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'superadmin': return 'bg-red-100 text-red-700 border-red-200';
      case 'admin': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'counselor': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Staff Secure Terminal</h1>
          <p className="text-muted-foreground text-sm font-medium">Internal agency collaboration channel.</p>
        </div>
        <Badge variant="outline" className="gap-2 px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-white">
          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
          Encrypted Session
        </Badge>
      </div>

      <div className="bg-white border rounded-2xl shadow-xl overflow-hidden flex flex-col h-[650px]">
        <div className="p-4 border-b bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-900">Agency Staff Channel</p>
              <p className="text-[9px] text-green-600 font-bold uppercase tracking-widest">Authorized Access Only</p>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Authenticating Stream...</p>
              </div>
            ) : messages.map((msg) => {
              const isMe = msg.senderId === profile?.uid;
              return (
                <div key={msg.id} className={cn(
                  "flex flex-col max-w-[70%]",
                  isMe ? "ml-auto items-end" : "items-start"
                )}>
                  {!isMe && (
                    <div className="flex items-center gap-2 mb-1.5 px-1">
                      <span className="text-[10px] font-black text-slate-900 uppercase">{msg.senderName}</span>
                      <Badge variant="outline" className={cn("text-[8px] font-black uppercase px-1.5 py-0 border-none", getRoleBadgeColor(msg.senderRole))}>
                        {msg.senderRole}
                      </Badge>
                    </div>
                  )}
                  <div className={cn(
                    "px-4 py-3 rounded-2xl text-sm shadow-sm transition-all hover:shadow-md",
                    isMe 
                      ? "bg-primary text-white rounded-tr-none" 
                      : "bg-slate-100 text-slate-900 rounded-tl-none border border-slate-200"
                  )}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1.5 font-bold uppercase tracking-tighter">
                    {format(msg.timestamp, 'h:mm a')}
                  </span>
                </div>
              );
            })}
            {!loading && messages.length === 0 && (
              <div className="py-20 text-center">
                <MessageSquare className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No transmissions recorded in this node.</p>
                <p className="text-[10px] text-slate-300 uppercase mt-1">Initiate collaboration to begin.</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-slate-50/50">
          <div className="flex items-center gap-3">
            <Input 
              placeholder="Enter authorized transmission..." 
              className="h-12 bg-white border-slate-200 text-sm font-medium px-4"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button size="icon" className="h-12 w-12 rounded-xl shrink-0 shadow-lg" onClick={handleSend} disabled={!inputText.trim()}>
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
