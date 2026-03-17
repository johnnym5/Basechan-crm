"use client";

import { Activity } from "@/lib/types";
import { format } from "date-fns";
import { 
  Phone, 
  Mail, 
  Users, 
  FileText, 
  Clock,
  Plus,
  MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";

interface StudentTimelineProps {
  activities: Activity[];
  compact?: boolean;
  onLogActivity?: (type: Activity['type'], content: string) => Promise<any>;
}

export function StudentTimeline({ activities, compact, onLogActivity }: StudentTimelineProps) {
  const [isLogging, setIsLogging] = useState(false);
  const [logContent, setLogContent] = useState("");
  const [logType, setLogType] = useState<Activity['type']>('Call');

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'Call': return Phone;
      case 'Email': return Mail;
      case 'Meeting': return Users;
      default: return MessageSquare;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'Call': return 'bg-blue-100 text-blue-600';
      case 'Email': return 'bg-purple-100 text-purple-600';
      case 'Meeting': return 'bg-green-100 text-green-600';
      default: return 'bg-amber-100 text-amber-600';
    }
  };

  const handleLogSubmit = async () => {
    if (!logContent.trim() || !onLogActivity) return;
    await onLogActivity(logType, logContent);
    setLogContent("");
    setIsLogging(false);
  };

  return (
    <div className="space-y-6">
      {!compact && (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          {!isLogging ? (
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Interaction Log</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[10px] font-bold uppercase" onClick={() => { setLogType('Call'); setIsLogging(true); }}>
                  <Phone className="w-3 h-3" /> Log Call
                </Button>
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[10px] font-bold uppercase" onClick={() => { setLogType('Email'); setIsLogging(true); }}>
                  <Mail className="w-3 h-3" /> Log Email
                </Button>
                <Button size="sm" variant="outline" className="h-8 gap-2 text-[10px] font-bold uppercase" onClick={() => { setLogType('Meeting'); setIsLogging(true); }}>
                  <Users className="w-3 h-3" /> Log Meeting
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Logging {logType}...</span>
                <Button variant="ghost" size="sm" className="h-6 text-[9px] uppercase font-bold" onClick={() => setIsLogging(false)}>Cancel</Button>
              </div>
              <Textarea 
                placeholder={`Summarize the ${logType.toLowerCase()} interaction...`}
                className="min-h-[80px] bg-white text-sm"
                value={logContent}
                onChange={(e) => setLogContent(e.target.value)}
              />
              <div className="flex justify-end">
                <Button size="sm" className="h-8 text-[10px] font-bold uppercase" onClick={handleLogSubmit} disabled={!logContent.trim()}>
                  Save Interaction
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="relative space-y-6 px-1">
        {!compact && activities.length > 0 && (
          <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-200 z-0"></div>
        )}

        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.type);
          return (
            <div key={activity.id} className="relative z-10 flex gap-4">
              <div className={cn(
                "shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border-2 border-white shadow-sm transition-transform hover:scale-105",
                getActivityColor(activity.type)
              )}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-[11px] font-bold text-slate-900 uppercase tracking-tight">
                    {activity.type} Interaction
                  </p>
                  <span className="text-[10px] font-medium text-slate-400">
                    {format(activity.timestamp, 'MMM d, h:mm a')}
                  </span>
                </div>
                <div className="text-sm text-slate-600 leading-relaxed bg-white border border-slate-100 rounded-xl p-3 shadow-sm italic">
                  "{activity.content}"
                </div>
              </div>
            </div>
          );
        })}

        {activities.length === 0 && (
          <div className="py-12 flex flex-col items-center justify-center text-center bg-slate-50/50 border-2 border-dashed rounded-2xl">
            <Clock className="w-8 h-8 text-slate-300 mb-3" />
            <p className="text-xs font-bold text-slate-400 uppercase">No telemetry recorded yet.</p>
            {!compact && (
              <p className="text-[10px] text-slate-400 mt-1 uppercase">Initialize the first interaction for this dossier.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
