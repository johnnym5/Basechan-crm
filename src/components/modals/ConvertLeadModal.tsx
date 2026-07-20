"use client";

/**
 * ConvertLeadModal — shown when a lead status is changed to 'Converted'.
 * Opens via openModal('convert-lead', { lead }).
 */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: any;
}

export function ConvertLeadModal({ isOpen, onClose, lead }: ConvertLeadModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Lead Converted 🎉</DialogTitle>
          <DialogDescription>
            {lead?.name
              ? `${lead.name} has been converted to a full student record.`
              : "The lead has been converted to a student record."}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-sm text-muted-foreground">
          You can now manage this student from the Student Hub.
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
