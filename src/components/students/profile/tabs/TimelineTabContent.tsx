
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
  AlertCircle,
  CheckCircle2,
  History,
  MoreVertical,
  UserCircle,
  Activity as PulseIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface TimelineTabContentProps {
  activities: Activity[];
  compact?: boolean;
  onLogActivity?: (type: Activity['type'], title: string, content: string) => Promise<any>;
}

export function TimelineTabContent({ activities, compact, onLogActivity }: TimelineTabContentProps) {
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
      case 'task_completed': return CheckCircle2;
      case 'task_reopened': return RefreshCw;
      case 'document_uploaded': return FileUp;
      case 'reenquiry': return History;
      case 'note': return FileText;
      default: return MessageSquare;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'call': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'email': return 'bg-purple-100 text-purple-600 border-purple-200';
      case 'meeting': return 'bg-green-100 text-green-600 border-green-200';
      case 'status_change': return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'task_created': return 'bg-indigo-100 text-indigo-600 border-indigo-200';
      case 'task_completed': return 'bg-green-100 text-green-600 border-green-200';
      case 'task_reopened': return 'bg-amber-100 text-amber-600 border-amber-200';
      case 'document_uploaded': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'reenquiry': return 'bg-cyan-100 text-cyan-700 border-cyan-200';
      default: return 'bg-slate-100 text-slate-400 border-slate-200';
    }
  };

  const handleLogSubmit = async () => {
    if (!logContent.trim() || !onLogActivity) return;
    const title = `Manual ${logType.charAt(0).toUpperCase() + logType.slice(1)} Logged`;
    await onLogActivity(logType, title, logContent);
    setLogContent("");
    setIsLogging(false);
  };

  return (
    <div className="space-y-8">
      {!compact && (
        <Card className="border-none shadow-sm overflow-hidden bg-card">
          <div className="bg-muted/30 p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <UserCircle className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Manual Activity Logging</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { type: 'call' as const, label: 'Log Call', icon: Phone },
                { type: 'email' as const, label: 'Log Email', icon: Mail },
                { type: 'meeting' as const, label: 'Log Meeting', icon: Users },
                { type: 'note' as const, label: 'Internal Note', icon: FileText },
              ].map((btn) => (
                <Button 
                  key={btn.type}
                  size="sm" 
                  variant={logType === btn.type && isLogging ? "default" : "outline"} 
                  className={cn(
                    "h-8 gap-2 text-[9px] font-black uppercase tracking-widest px-3 border-slate-200 transition-all",
                    logType === btn.type && isLogging ? "bg-primary text-white" : "hover:border-primary/30"
                  )} 
                  onClick={() => { setLogType(btn.type); setIsLogging(true); }}
                >
                  <btn.icon className="w-3 h-3" /> {btn.label}
                </Button>
              ))}
            </div>
          </div>
          
          {isLogging && (
            <div className="p-6 space-y-4 animate-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-[8px] font-black uppercase bg-primary/5 border-primary/20 text-primary">
                  Logging {logType}...
                </Badge>
                <Button variant="ghost" size="sm" className="h-6 text-[9px] uppercase font-black text-slate-400" onClick={() => setIsLogging(false)}>Discard</Button>
              </div>
              <Textarea 
                placeholder={`Enter the details of this ${logType}...`}
                className="min-h-[100px] bg-slate-50/50 border-slate-200 text-sm font-medium focus:ring-primary/20"
                value={logContent}
                onChange={(e) => setLogContent(e.target.value)}
              />
              <div className="flex justify-end gap-3">
                <Button 
                  size="sm" 
                  className="h-10 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 px-6" 
                  onClick={handleLogSubmit} 
                  disabled={!logContent.trim()}
                >
                  Save Activity
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="relative space-y-10 px-1">
        {activities.length > 0 && (
          <div className="absolute left-5 top-0 bottom-0 w-px bg-slate-100 z-0"></div>
        )}

        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.type);
          const isAuto = ['status_change', 'task_created', 'task_completed', 'task_reopened', 'document_uploaded'].includes(activity.type);
          
          return (
            <div key={activity.id} className="relative z-10 flex gap-6 group">
              <div className={cn(
                "shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center border-2 border-white shadow-md transition-all group-hover:scale-110",
                getActivityColor(activity.type)
              )}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <p className="text-xs font-black text-slate-900 uppercase tracking-tight">
                      {activity.title}
                    </p>
                    {isAuto && <Badge variant="outline" className="text-[7px] font-black uppercase h-4 px-1.5 bg-slate-50 border-slate-200 text-slate-400">System Update</Badge>}
                  </div>
                  <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    <Clock className="w-3 h-3" />
                    {format(activity.createdAt, 'MMM d, h:mm a')}
                  </div>
                </div>
                <div className={cn(
                  "text-xs leading-relaxed p-4 rounded-2xl border shadow-sm transition-all group-hover:shadow-md",
                  isAuto 
                    ? "bg-slate-50/50 border-slate-100 text-slate-500 italic" 
                    : "bg-white border-slate-100 text-slate-700 font-medium"
                )}>
                  {activity.description}
                </div>
                <div className="mt-2 flex items-center gap-2 px-1">
                  <div className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center">
                    <UserCircle className="w-3 h-3 text-slate-400" />
                  </div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">Created By: {activity.createdBy}</span>
                </div>
              </div>
            </div>
          );
        })}

        {activities.length === 0 && (
          <div className="py-24 flex flex-col items-center justify-center text-center bg-slate-50/30 border-2 border-dashed rounded-3xl">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
              <PulseIcon className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-sm font-black text-slate-400 uppercase tracking-[0.3em]">No Activity Logged</p>
            <p className="text-[10px] text-slate-400 mt-2 uppercase font-bold max-w-[250px]">Interactions and system updates will appear here once recorded.</p>
          </div>
        )}
      </div>
    </div>
  );
}
