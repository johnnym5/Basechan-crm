"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lead } from "@/lib/types";
import { 
  User, 
  Mail, 
  Phone, 
  Globe, 
  Target, 
  Calendar, 
  Clock, 
  StickyNote, 
  Share2,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import { formatDateSafe, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface ViewLeadDialogProps {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConvert: () => void;
  onArchive?: () => void;
}

/**
 * Lead Intelligence Viewer
 * Displays full candidate metadata and clinical notes.
 */
export function ViewLeadDialog({ lead, open, onOpenChange, onConvert, onArchive }: ViewLeadDialogProps) {
  if (!lead) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 border-none shadow-2xl overflow-hidden">
        <div className="h-1.5 bg-primary"></div>
        
        <div className="p-8 space-y-8">
          <DialogHeader className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-black shadow-inner">
                  {lead.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <DialogTitle className="text-2xl font-black tracking-tighter uppercase text-white">
                    {lead.name}
                  </DialogTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={cn(
                      "text-[8px] font-black uppercase px-2 py-0.5 border-none",
                      lead.stage === 'New' ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {lead.stage} Stage
                    </Badge>
                    <Badge variant="outline" className="text-[8px] font-black uppercase border-white/20 bg-white/5 text-white text-white/70">
                      ID: {lead.id.slice(0, 8)}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {onArchive && (
                  <Button 
                    variant="outline"
                    onClick={onArchive}
                    className="border-destructive/30 hover:bg-destructive/10 text-destructive font-black uppercase text-[10px] tracking-widest gap-2 h-10 px-4"
                  >
                    Archive
                  </Button>
                )}
                <Button 
                  onClick={onConvert}
                  className="bg-green-600 hover:bg-green-700 text-white font-black uppercase text-[10px] tracking-widest gap-2 h-10 px-6 shadow-lg shadow-green-600/20"
                >
                  <Target className="w-4 h-4" /> Convert to Student
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Primary Contact Node */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 border-b pb-2">Contact Channels</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border flex items-center justify-center text-white/70">
                      <Mail className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-slate-700">{lead.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border flex items-center justify-center text-white/70">
                      <Phone className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-slate-700">{lead.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-50 border flex items-center justify-center text-white/70">
                      <Globe className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-slate-700 uppercase">{lead.country}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 border-b pb-2">Inflow Origin</h4>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-dashed">
                  <Share2 className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-white">{lead.source}</p>
                    <p className="text-[8px] font-bold text-white/70 uppercase">Registered Tracking Node</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interest & Timeline Node */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 border-b pb-2">Primary Ambition</h4>
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-3.5 h-3.5 text-primary" />
                    <span className="text-[9px] font-black uppercase text-primary">Goal Identified</span>
                  </div>
                  <p className="text-sm font-black text-white leading-tight">{lead.studyGoal}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 border-b pb-2">Portal History</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                    <span className="text-white/70">Captured:</span>
                    <span className="text-slate-700">{formatDateSafe(lead.createdAt, 'MMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                    <span className="text-white/70">Last Pulse:</span>
                    <span className="text-slate-700">{formatDateSafe(lead.updatedAt, 'MMM d, HH:mm')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Notes Portal */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 border-b pb-2 flex items-center gap-2">
              <StickyNote className="w-3.5 h-3.5" />
              Clinical Insights
            </h4>
            <div className="p-6 rounded-2xl bg-slate-900 text-slate-300 font-mono text-[11px] leading-relaxed whitespace-pre-wrap border-t-4 border-primary shadow-xl">
              {lead.notes || "No additional metadata captured during onboarding."}
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t flex justify-center">
          <p className="text-[8px] font-black uppercase text-white/70 tracking-[0.4em]">BSIhub Recruitment Intelligence Active</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
