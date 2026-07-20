"use client";

/**
 * AddLeadModal — wraps the existing CreateLeadDialog for use inside the
 * global ModalProvider. Opens when openModal('add-lead') is dispatched.
 */
import { CreateLeadDialog } from "@/components/layout/create-lead-dialog";

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddLeadModal({ isOpen, onClose }: AddLeadModalProps) {
  return (
    <CreateLeadDialog
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      onLeadCreate={() => {
        onClose();
      }}
    />
  );
}
