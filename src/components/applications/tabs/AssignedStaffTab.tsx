"use client";

import { useState } from "react";
import { UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getStaffDisplayName, useCounselors } from "@/hooks/useCounselors";
import type { Application } from "@/lib/types";
import type { ApplicationDashboardRecord } from "../types";

interface AssignedStaffTabProps {
  record: ApplicationDashboardRecord;
  onUpdateApplication?: (changes: Partial<Application>) => Promise<void>;
}

export function AssignedStaffTab({ record, onUpdateApplication }: AssignedStaffTabProps) {
  const { counselors, isLoading } = useCounselors();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState(record.sourceApplication.assignedStaff?.id || "");
  const [saving, setSaving] = useState(false);
  const assigned = record.sourceApplication.assignedStaff;

  const saveAssignment = async () => {
    const user = counselors.find((candidate) => candidate.id === selectedId);
    if (!user || !onUpdateApplication || saving) return;
    setSaving(true);
    try {
      await onUpdateApplication({ assignedStaff: { id: user.id, name: getStaffDisplayName(user) } });
      toast({ title: "Processing officer assigned", description: `${getStaffDisplayName(user)} is now assigned to this application.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Assignment failed", description: error instanceof Error ? error.message : "The assignment could not be saved." });
    } finally { setSaving(false); }
  };

  return <section className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
    <div className="mb-5"><h3 className="text-lg font-semibold text-slate-950">Assigned Staff</h3><p className="mt-1 text-sm text-slate-600">Staff recorded against this application.</p></div>
    <div className="mb-5 flex flex-wrap gap-3">
      {record.createdBy && <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3"><UsersRound className="size-4 text-slate-500" /><div><p className="text-xs text-slate-500">Created by</p><p className="text-sm font-medium text-slate-900">{record.createdBy}</p></div></div>}
      {assigned && <div className="flex items-center gap-3 rounded-2xl bg-blue-50 px-4 py-3"><UsersRound className="size-4 text-blue-700" /><div><p className="text-xs text-slate-500">Application officer</p><p className="text-sm font-medium text-slate-900">{assigned.name}</p></div><Badge variant="outline" className="rounded-full">Assigned</Badge></div>}
      {!assigned && <p className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">No officer is assigned directly to this application.</p>}
    </div>
    {onUpdateApplication && <div className="flex flex-wrap items-center gap-2">
      <Select value={selectedId} onValueChange={setSelectedId} disabled={isLoading || counselors.length === 0}>
        <SelectTrigger className="h-11 min-w-56 rounded-full"><SelectValue placeholder={isLoading ? "Loading staff…" : "Choose an officer"} /></SelectTrigger>
        <SelectContent>{counselors.map((user) => <SelectItem key={user.id} value={user.id}>{getStaffDisplayName(user)}</SelectItem>)}</SelectContent>
      </Select>
      <Button type="button" onClick={() => void saveAssignment()} disabled={!selectedId || saving || selectedId === assigned?.id} className="rounded-full">{saving ? "Saving…" : "Save assignment"}</Button>
      {!isLoading && counselors.length === 0 && <p className="text-xs text-slate-500">No active staff accounts are available to assign.</p>}
    </div>}
  </section>;
}
