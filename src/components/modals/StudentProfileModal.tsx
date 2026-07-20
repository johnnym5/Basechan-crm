"use client";

/**
 * StudentProfileModal — stub for the global ModalProvider.
 * Renders the student profile sheet when openModal('student-profile', { lead }) fires.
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

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead?: any;
}

export function StudentProfileModal({ isOpen, onClose, lead }: StudentProfileModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Student Profile</DialogTitle>
          <DialogDescription>
            {lead?.name ?? "Student details"}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-sm text-muted-foreground">
          Full profile view coming soon.
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
