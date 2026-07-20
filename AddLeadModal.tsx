'use client';

import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { CreateLeadForm } from '@/components/forms/CreateLeadForm';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddLeadModal({ isOpen, onClose }: AddLeadModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
        <CreateLeadForm />
      </DialogContent>
    </Dialog>
  );
}