"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, User, Calendar, Clock, BookOpen, FileText } from "lucide-react";
import { useCounsellingStore, CounsellingSession } from "@/store/useCounsellingStore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useCounselors } from "@/hooks/useCounselors";

interface SessionDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: CounsellingSession;
}

const statusConfig: Record<CounsellingSession["status"], { label: string; className: string }> = {
  scheduled:  { label: "Scheduled",  className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  completed:  { label: "Completed",  className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  "no-show":  { label: "No-Show",    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300" },
  cancelled:  { label: "Cancelled",  className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" },
};

export function SessionDetailsModal({ isOpen, onClose, session }: SessionDetailsModalProps) {
  const { updateSessionStatus } = useCounsellingStore();
  const { toast } = useToast();
  const { trustedIdentity } = useAuth();
  const { counselors } = useCounselors();

  const counselorUser = counselors.find((user) => user.id === session.counselorId);
  const counselorName = counselorUser?.fullName || counselorUser?.name
    || `${counselorUser?.firstName ?? ""} ${counselorUser?.lastName ?? ""}`.trim()
    || session.counselorName
    || "Unknown Counselor";
  const counselorRole = counselorUser?.role ?? "";
  const [newStatus, setNewStatus] = useState<CounsellingSession["status"]>(session.status);
  const [notes, setNotes] = useState(session.outcomeNotes ?? "");
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges = newStatus !== session.status || notes !== (session.outcomeNotes ?? "");

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSessionStatus(trustedIdentity, session.id, newStatus, notes);
      toast({ title: "Session Updated", description: "Session details were saved on this device and queued to sync." });
      onClose();
    } catch (error) {
      console.error("Failed to update counselling session:", error);
      toast({ variant: "destructive", title: "Changes not saved", description: "Could not save session changes on this device. Please try again." });
    } finally {
      setIsSaving(false);
    }
  };

  const cfg = statusConfig[session.status];

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex flex-col max-h-[90vh] w-full max-w-lg rounded-[2.5rem] bg-background p-0 overflow-hidden border-none shadow-2xl [&>button]:hidden">
        <DialogTitle className="sr-only">Session Details</DialogTitle>

        {/* Header */}
        <div className="bg-muted/40 rounded-[2rem] m-3 p-5 flex items-center justify-between border border-border/30">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={cn("text-[11px] font-bold px-2.5 py-0.5 rounded-full", cfg.className)}>
                {cfg.label}
              </span>
            </div>
            <h2 className="text-xl font-black tracking-tight text-foreground truncate">
              {session.studentName}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{session.topic}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-background border border-border/40 flex items-center justify-center hover:bg-destructive/10 hover:text-destructive transition-colors shadow-sm shrink-0 ml-3"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info pills row */}
        <div className="px-5 pb-1 flex flex-wrap gap-2">
          {[
            { icon: User,     label: counselorName },
            { icon: Calendar, label: session.date },
            { icon: Clock,    label: session.time },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 bg-muted/60 border border-border/30 rounded-full px-3 py-1.5 text-xs font-semibold text-foreground">
              <Icon className="w-3 h-3 text-primary shrink-0" />
              {label}
            </div>
          ))}
          {counselorRole && (
            <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 text-xs font-semibold text-primary">
              <BookOpen className="w-3 h-3 shrink-0" />
              {counselorRole}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-5 mt-2">

          {/* Update Status */}
          <div className="bg-muted/30 rounded-3xl p-4 border border-border/30 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Update Status</p>
            <Select value={newStatus} onValueChange={(v) => setNewStatus(v as CounsellingSession["status"])}>
              <SelectTrigger className="h-11 rounded-2xl bg-background border-border/40 font-semibold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                {(Object.keys(statusConfig) as CounsellingSession["status"][]).map((s) => (
                  <SelectItem key={s} value={s} className="rounded-xl capitalize font-medium">
                    {statusConfig[s].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Outcome Notes */}
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <FileText className="w-3 h-3" /> Outcome Notes
            </p>
            <Textarea
              placeholder="Log what was discussed, decisions made, next steps..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              className="rounded-2xl bg-muted/40 border-border/40 font-medium resize-none focus:bg-background transition-colors text-sm"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pb-6 pt-2 flex gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="flex-1 h-12 rounded-full font-bold text-muted-foreground hover:bg-muted"
          >
            Close
          </Button>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className="flex-1 h-12 rounded-full font-bold bg-primary text-primary-foreground shadow-md hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            {isSaving ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
