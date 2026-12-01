"use client";

import { Bell, Megaphone, AlertTriangle, Info, X, Clock, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useNotices } from "@/hooks/useNotices";
import { cn, formatDateSafe } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export function NotificationDropdown() {
  const { notices = [], deleteNotice, canDeleteNotices } = useNotices();
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const visibleNotices = notices.filter((notice) => !dismissedIds.has(notice.id));

  const getNoticeIcon = (type: string) => {
    switch (type) {
      case 'critical': return AlertTriangle;
      case 'warning': return Info;
      default: return Megaphone;
    }
  };

  const getNoticeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-amber-600 bg-amber-50';
      default: return 'text-primary bg-primary/5';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-slate-500 hover:text-primary transition-colors">
          <Bell className="w-5 h-5" />
          {visibleNotices.length > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0 border-none shadow-2xl rounded-2xl overflow-hidden">
        <DropdownMenuLabel className="p-4 bg-slate-50/50 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Agency Broadcasts</span>
          </div>
          <Badge variant="secondary" className="text-[8px] font-black uppercase px-1.5 h-4 bg-white shadow-sm">{visibleNotices.length} Active</Badge>
        </DropdownMenuLabel>
        
        <ScrollArea className="h-[350px]">
          <div className="p-2 space-y-1">
            {visibleNotices.length === 0 ? (
              <div className="py-12 text-center">
                <Bell className="w-10 h-10 mx-auto text-slate-100 mb-3" />
                <p className="text-[10px] font-black uppercase text-slate-400">Portal Quiet</p>
                <p className="text-[8px] text-slate-300 uppercase mt-1">No active transmissions</p>
              </div>
            ) : visibleNotices.map((notice) => {
              const Icon = getNoticeIcon(notice.type);
              return (
                <div key={notice.id} className="p-3 rounded-xl hover:bg-slate-50 transition-colors group relative border border-transparent hover:border-slate-100">
                  <div className="flex gap-3">
                    <div className={cn("w-8 h-8 rounded-lg shrink-0 flex items-center justify-center", getNoticeColor(notice.type))}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-900 leading-tight mb-1">{notice.title}</p>
                      <p className="text-[10px] text-slate-500 leading-relaxed line-clamp-2 font-medium">{notice.content}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Clock className="w-2.5 h-2.5 text-slate-300" />
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">
                          {formatDateSafe(notice.createdAt, 'MMM d, h:mm a')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    aria-label="Dismiss notice for this session"
                    onClick={(e) => {
                      e.preventDefault();
                      setDismissedIds((previous) => new Set(previous).add(notice.id));
                    }}
                    className={cn("absolute top-2 p-1 text-slate-300 hover:text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity", canDeleteNotices ? "right-8" : "right-2")}
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {canDeleteNotices && (
                    <button
                      aria-label="Delete notice for this agency"
                      onClick={(e) => {
                        e.preventDefault();
                        void deleteNotice(notice.id);
                      }}
                      className="absolute top-2 right-2 p-1 text-slate-300 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
        <DropdownMenuSeparator className="m-0" />
        <div className="p-3 bg-slate-50/50 text-center">
          <p className="text-[8px] font-black uppercase text-slate-400 tracking-[0.2em]">Authorized Transmission Record</p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
