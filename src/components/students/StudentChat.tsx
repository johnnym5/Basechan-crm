"use client";

import { useState } from "react";
import { Send, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Message {
  id: string;
  text: string;
  sender: 'Counselor' | 'Student';
  timestamp: number;
}

export function StudentChat({ studentId }: { studentId: string }) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! Welcome to Basechan International. I'll be your counselor for your MSc application.", sender: 'Counselor', timestamp: Date.now() - 3600000 },
    { id: '2', text: "Thank you! I've uploaded my passport copy to the vault.", sender: 'Student', timestamp: Date.now() - 1800000 },
  ]);
  const [inputText, setInputText] = useState("");

  const handleSend = () => {
    if (!inputText.trim()) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'Counselor',
      timestamp: Date.now(),
    };
    setMessages([...messages, newMessage]);
    setInputText("");
  };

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
            const isCounselor = msg.sender === 'Counselor';
            return (
              <div key={msg.id} className={cn(
                "flex flex-col max-w-[80%]",
                isCounselor ? "ml-auto items-end" : "items-start"
              )}>
                <div className={cn(
                  "px-4 py-3 rounded-2xl text-sm shadow-sm",
                  isCounselor 
                    ? "bg-primary text-white rounded-tr-none" 
                    : "bg-slate-100 text-slate-900 rounded-tl-none"
                )}>
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-400 mt-1 font-bold uppercase tracking-tighter">
                  {isCounselor ? 'You' : 'Student'} • {format(msg.timestamp, 'h:mm a')}
                </span>
              </div>
            );
          })}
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
          <Button size="icon" className="shrink-0" onClick={handleSend}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
