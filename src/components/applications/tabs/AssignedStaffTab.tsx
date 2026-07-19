"use client";

import { UsersRound, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { ApplicationDashboardRecord } from "../types";

interface AssignedStaffTabProps {
  record: ApplicationDashboardRecord;
}

export function AssignedStaffTab({ record }: AssignedStaffTabProps) {
  const { toast } = useToast();

  const handleAssignStaff = () => {
    toast({
      title: "Assign Staff",
      description: "Opening staff assignment modal...",
    });
  };

  const assignedStaff = [
    { role: "Created By", name: record.createdBy },
    { role: "Agent", name: record.agentName },
    { role: "Processing", name: "Visa Desk" },
    { role: "Finance", name: "Finance Review" },
  ];

  return (
    <div className="rounded-[28px] bg-white p-5 ring-1 ring-slate-200/70">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">Assigned Staff</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Processing officers and escalation owners handling this file.
          </p>
        </div>
        <Button
          onClick={handleAssignStaff}
          className="rounded-full bg-[#4F378B] px-5 hover:bg-[#4F378B]/90"
        >
          <Plus className="mr-2 h-4 w-4" />
          Assign Staff
        </Button>
      </div>

      <div className="flex flex-wrap gap-4">
        {assignedStaff.map((staff, idx) => (
          <div key={idx} className="flex items-center gap-3 rounded-[24px] bg-[#F7F2FA] p-3 pr-6 ring-1 ring-[#E7E0EC]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EADDFF] text-[#4F378B]">
              <UsersRound className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">{staff.role}</p>
              <p className="font-semibold text-slate-950">{staff.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
