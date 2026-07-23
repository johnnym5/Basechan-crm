"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Lead, statusColors } from '@/app/dashboard/leads-management/columns';
import { Mail, Phone, User, Globe, GitBranch, Edit } from 'lucide-react';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onEdit?: (lead: Lead) => void;
}

const InfoField = ({ icon, label, value }: { icon: React.ReactNode, label: string, value?: string | null }) => (
  <div className="flex items-start">
    <div className="flex-shrink-0 w-8 pt-1 text-muted-foreground">{icon}</div>
    <div className="flex-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value || 'N/A'}</p>
    </div>
  </div>
);

export function StudentProfileModal({ isOpen, onClose, lead, onEdit }: StudentProfileModalProps) {
  if (!lead) return null;

  const handleEdit = () => {
    if (onEdit) {
      onClose(); // Close this modal first
      onEdit(lead);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <DialogTitle className="flex items-center gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight">{lead.name}</span>
                <DialogDescription>
                  Lead Profile
                </DialogDescription>
              </div>
            </DialogTitle>
            {onEdit && (
              <Button variant="ghost" size="icon" onClick={handleEdit} className="flex-shrink-0 -mr-2 -mt-2">
                <Edit className="w-5 h-5" />
                <span className="sr-only">Edit Lead</span>
              </Button>
            )}
          </div>
        </DialogHeader>
        <div className="py-4 space-y-6">
          <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
            <p className="text-sm font-medium text-muted-foreground">Status</p>
            <Badge variant="outline" className={`font-bold uppercase text-xs ${statusColors[lead.status]}`}>{lead.status}</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
            <InfoField icon={<Mail size={16} />} label="Email" value={lead.email} />
            <InfoField icon={<Phone size={16} />} label="Phone" value={lead.phone} />
            <InfoField icon={<GitBranch size={16} />} label="Source" value={lead.source} />
            <InfoField icon={<Globe size={16} />} label="Country" value={lead.country} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
