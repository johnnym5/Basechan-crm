"use client";

/**
 * AssignLeadsModal (global) — wraps the existing AssignLeadsModal from leads-management
 * for use inside the global ModalProvider.
 * Opens via openModal('assign-leads', { leadIds }).
 */
import { AssignLeadsModal as LocalAssignLeadsModal } from "@/app/dashboard/leads-management/AssignLeadsModal";

interface AssignLeadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadIds?: string[];
}

export function AssignLeadsModal({ isOpen, onClose, leadIds = [] }: AssignLeadsModalProps) {
  return (
    <LocalAssignLeadsModal isOpen={isOpen} onClose={onClose} leadIds={leadIds} />
  );
}
