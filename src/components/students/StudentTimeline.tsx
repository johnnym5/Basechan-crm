"use client";

import { Activity } from "@/lib/types";
import { format } from "date-fns";
import { 
  Phone, 
  Mail, 
  Users, 
  FileText, 
  CheckCircle2,
  MoreHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface StudentTimelineProps {
  activities: Activity[];
  compact?: boolean;
  onLogActivity?: (type: Activity['type'], content: string) => Promise<any>;
}

export function StudentTimeline({ activities, compact, onLogActivity }: StudentTimelineProps) {
  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'Call': return Phone;
      case 'Email': return Mail;
      case 'Meeting': return Users;
      default: return FileText;
    }
  };

  const getActivityColor = (type: Activity['type']) => {
    switch (type) {
      case 'Call': return 'bg-blue-100 text-blue-600';
      case 'Email': return 'bg-purple-100 text-purple-600';
      case 'Meeting': return 'bg-green-100 text-green-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  if (activities.length === 0) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-4">
          <Clock className="w-6 h-6 text-slate-300" />
        </div>
        <p className="text-sm font-bold text-slate-400">No telemetry recorded yet.</p>
        {!compact && (
          <p className="text-xs text-slate-400 mt-1">Initialize the first interaction for this dossier.</p>
        )}
      </div>
    );
  }

  return (
    <div className="relative space-y-6">
      {/* Timeline Line */}
      {!compact && (
        <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-200 z-0"></div>
      )}

      {activities.map((activity, idx) => {
        const Icon = getActivityIcon(activity.type);
        return (
          <div key={activity.id} className="relative z-10 flex gap-4">
            <div className={cn(
              "shrink-0 w-9 h-9 rounded-full flex items-center justify-center border-2 border-white shadow-sm transition-transform hover:scale-110",
              getActivityColor(activity.type)
            )}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {activity.type} logged
                </p>
                <span className="text-[10px] font-medium text-slate-400 whitespace-nowrap">
                  {format(activity.timestamp, 'MMM d, h:mm a')}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed bg-white border border-slate-100 rounded-lg p-3 shadow-sm italic">
                "{activity.content}"
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

import { Clock } from "lucide-react";
