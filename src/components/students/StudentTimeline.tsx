
"use client";

import { Activity } from "@/lib/types";
import { format } from "date-fns";
import { 
  Phone, 
  Mail, 
  Users, 
  FileText, 
  Clock,
  MessageSquare,
  RefreshCw,
  PlusCircle,
  FileUp,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface StudentTimelineProps {
  activities: Activity[];
  compact?: boolean;
  onLogActivity?: (type: Activity['type'], title: string, content: string) => Promise<any>;
}

export function StudentTimeline({ activities, compact, onLogActivity }: StudentTimelineProps) {
  const [isLogging, setIsLogging] = useState(false);
  const [logContent, setLogContent] = useState("");
  const [logType, setLogType] = useState<Activity['type']>('call');

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'call': return Phone;
      case 'email': return Mail;
      case 'meeting': return Users;
      case 'status_change': return RefreshCw;
      case 'task_created': return PlusCircle;
      case 'document_uploaded': return FileUp;
      case 'note': return FileText;
      default: return MessageSquare;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'call': return 'bg-blue-100 text-blue-600';
      case 'email': return 'bg-purple-100 text-purple-600';
      case 'meeting': return 'bg-green-100 text-green-600';
      case 'status_change': return 'bg-amber-100 text-amber-600';
      case 'task_created': return 'bg-indigo-100 text-indigo-600';
      case 'document_uploaded': return 'bg-slate-100 text-slate-600';
      default: return 'bg-slate-100 text-slate-400';
    }
  };

  const handleLogSubmit = async () => {
    if (!logContent.trim() || !onLogActivity) return;
    const title = `Logged ${logType.charAt(0).toUpperCase() + logType.slice(1)}`;
    await onLogActivity(logType, title, logContent);
    setLogContent("");
    setIsLogging(false);
  };

  return (
    <div className="space-y-6">
      {!compact && (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          {!isLogging ? (
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Manual Interaction Log</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[9px] font-black uppercase" onClick={() => { setLogType('call'); setIsLogging(true); }}>
                  <Phone className="w-3 h-3" /> Call
                </Button>
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[9px] font-black uppercase" onClick={() => { setLogType('email'); setIsLogging(true); }}>
                  <Mail className="w-3 h-3" /> Email
                </Button>
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[9px] font-black uppercase" onClick={() => { setLogType('meeting'); setIsLogging(true); }}>
                  <Users className="w-3 h-3" /> Meeting
                </Button>
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[9px] font-black uppercase" onClick={() => { setLogType('note'); setIsLogging(true); }}>
                  <FileText className="w-3 h-3" /> Note
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">Logging {logType}...</span>
                <Button variant="ghost" size="sm" className="h-6 text-[9px] uppercase font-black" onClick={() => setIsLogging(false)}>Cancel</Button>
              </div>
              <Textarea 
                placeholder={`Describe the ${logType} interaction...`}
                className="min-h-[80px] bg-white text-sm font-medium"
                value={logContent}
                onChange={(e) => setLogContent(e.target.value)}
              />
              <div className="flex justify-end">
                <Button size="sm" className="h-8 text-[10px] font-black uppercase shadow-md" onClick={handleLogSubmit} disabled={!logContent.trim()}>
                  Save Entry
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="relative space-y-8 px-1">
        {activities.length > 0 && (
          <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-200 z-0"></div>
        )}

        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.type);
          const isAuto = ['status_change', 'task_created', 'document_uploaded'].includes(activity.type);
          
          return (
            <div key={activity.id} className="relative z-10 flex gap-4">
              <div className={cn(
                "shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border-2 border-white shadow-sm transition-all",
                getActivityColor(activity.type)
              )}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">
                      {activity.title}
                    </p>
                    {isAuto && <Badge variant="outline" className="text-[7px] font-black uppercase h-3.5 px-1 bg-slate-50">System</Badge>}
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase">
                    {format(activity.createdAt, 'MMM d, h:mm a')}
                  </span>
                </div>
                <div className={cn(
                  "text-xs leading-relaxed p-3 rounded-xl border shadow-sm",
                  isAuto ? "bg-slate-50/50 border-slate-100 text-slate-500 italic" : "bg-white border-slate-100 text-slate-700 font-medium"
                )}>
                  {activity.description}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 px-1">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Authorized By: {activity.createdBy}</span>
                </div>
              </div>
            </div>
          );
        })}

        {activities.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center bg-slate-50/50 border-2 border-dashed rounded-2xl">
            <Clock className="w-10 h-10 text-slate-200 mb-3" />
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em]">Dossier History Empty</p>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">Initialize the first interaction to begin tracking.</p>
          </div>
        )}
      </div>
    </div>
  );
}
