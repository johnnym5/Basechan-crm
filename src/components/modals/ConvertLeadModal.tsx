"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { convertLeadToApplication } from "@/app/dashboard/leads-management/convertLeadToApplication";
import { useToast } from "@/hooks/use-toast";
import { ExternalLink, Loader2, Sparkles } from "lucide-react";

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: any;
}

export function ConvertLeadModal({ isOpen, onClose, lead }: ConvertLeadModalProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isConverting, setIsConverting] = useState(false);
  const [convertedAppId, setConvertedAppId] = useState<string | null>(null);

  const handleConvertAndOpen = async () => {
    if (!lead?.id) return;
    setIsConverting(true);
    try {
      const result = await convertLeadToApplication(lead.id);
      setConvertedAppId(result.createdApplication.id);
      toast({
        title: "Lead Converted 🎉",
        description: `Application #${result.createdApplication.id.slice(0, 8)} created for ${lead.name || 'Student'}.`,
      });
      onClose();
      router.push(`/dashboard/admissions-management?applicationId=${result.createdApplication.id}`);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Conversion Failed",
        description: "Could not auto-create application record.",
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
            <Sparkles className="w-6 h-6" />
          </div>
          <DialogTitle className="text-xl font-black">Lead Converted 🎉</DialogTitle>
          <DialogDescription className="text-sm font-medium text-muted-foreground mt-1">
            {lead?.name
              ? `${lead.name} has been converted and an Application record is ready.`
              : "The lead has been converted to a student record."}
          </DialogDescription>
        </DialogHeader>

        <div className="py-2 text-xs text-muted-foreground leading-relaxed">
          An application record was automatically seeded and linked to this lead's profile in the Admissions Management module.
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-full px-5 font-bold text-xs"
          >
            Stay on Leads
          </Button>

          <Button
            type="button"
            onClick={handleConvertAndOpen}
            disabled={isConverting}
            className="rounded-full px-6 font-black text-xs bg-primary text-primary-foreground shadow-md gap-2"
          >
            {isConverting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Converting…
              </>
            ) : (
              <>
                <ExternalLink className="w-4 h-4" /> Open Application in Admissions
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
