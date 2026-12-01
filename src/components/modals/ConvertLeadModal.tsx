"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { convertLeadToStudent } from "@/app/dashboard/leads-management/convertLeadToStudent";
import { useLeadStore } from "@/app/dashboard/leads-management/useLeadStore";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Loader2 } from "lucide-react";

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: any;
}

export function ConvertLeadModal({ isOpen, onClose, lead }: ConvertLeadModalProps) {
  const { toast } = useToast();
  const [isConverting, setIsConverting] = useState(false);

  const handleConvert = async () => {
    if (!lead?.id) return;
    setIsConverting(true);
    try {
      const result = await convertLeadToStudent(lead.id);
      useLeadStore.getState().updateLead(lead.id, result.updatedLead);
      toast({
        title: "Student record created",
        description: `${result.student.name} is now available in Students. Create an application when their institution and program are confirmed.`,
      });
      onClose();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Conversion Failed",
        description: err instanceof Error ? err.message : "Could not create the student record. No application was created.",
      });
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-[2rem] p-6 shadow-2xl">
        <DialogHeader>
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2">
            <GraduationCap className="w-6 h-6" />
          </div>
          <DialogTitle className="text-xl font-black">Convert lead to student?</DialogTitle>
          <DialogDescription className="text-sm font-medium text-muted-foreground mt-1">
            {lead?.name
              ? `Create a student record for ${lead.name} and preserve the original lead history.`
              : "Create a student record and preserve the original lead history."}
          </DialogDescription>
        </DialogHeader>

        <div className="py-2 text-xs text-muted-foreground leading-relaxed">
          No application will be created until an institution, program, and intake are confirmed. You can add one later from Applications.
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-full px-5 font-bold text-xs"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleConvert}
            disabled={isConverting}
            className="rounded-full px-6 font-black text-xs bg-primary text-primary-foreground shadow-md gap-2"
          >
            {isConverting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Converting…
              </>
            ) : (
              <>
                <GraduationCap className="w-4 h-4" /> Convert to student
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
