'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLeadStore } from '@/stores/useLeadStore';
import { Button } from '@/components/ui/button';
import {
  Archive,
  CheckCircle,
  ChevronDown,
  UserPlus,
  X,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LeadStatus } from '@/types/lead';
import { useUIStore } from '@/stores/useUIStore';
import { useToast, ToastAction } from '@/components/ui/toast';

export function FloatingActionBar() {
  const { selectedLeads, batchUpdateLeadStatus, batchDeleteLeads, clearSelection } =
    useLeadStore();
  const { openModal } = useUIStore();
  const { toast } = useToast();
  const hasSelection = selectedLeads.length > 0;

  const handleBatchStatusChange = (status: LeadStatus) => {
    batchUpdateLeadStatus(selectedLeads, status);
  };

  const handleBatchDelete = () => {
    openModal('confirm-delete', {
      onConfirm: async () => {
        const deletedLeads = await batchDeleteLeads(selectedLeads);
        toast({
          title: 'Leads Archived',
          description: `${deletedLeads.length} lead(s) have been successfully archived.`,
          action: (
            <ToastAction
              altText="Undo"
              onClick={() => useLeadStore.getState().restoreLeads(deletedLeads)}
            >
              Undo
            </ToastAction>
          ),
        });
      },
      title: 'Archive Selected Leads?',
      description: `Are you sure you want to archive ${selectedLeads.length} lead(s)? This action cannot be undone.`,
    });
  };

  const handleBatchAssign = () => {
    openModal('assign-leads', { leadIds: selectedLeads });
  };

  return (
    <AnimatePresence>
      {hasSelection && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="flex items-center gap-4 p-2 bg-surface-container-high dark:bg-surface-container-high-dark rounded-2xl shadow-lg border">
            <div className="flex items-center gap-2 pl-2">
              <Button variant="ghost" size="icon" onClick={clearSelection}>
                <X className="h-5 w-5" />
              </Button>
              <span className="font-medium text-sm">
                {selectedLeads.length} selected
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="tonal" onClick={handleBatchAssign}>
                <UserPlus className="mr-2 h-4 w-4" /> Assign
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="tonal">
                    <CheckCircle className="mr-2 h-4 w-4" /> Status{' '}
                    <ChevronDown className="ml-2 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {(['New', 'Contacted', 'Qualified', 'Lost'] as LeadStatus[]).map(status => (
                    <DropdownMenuItem key={status} onClick={() => handleBatchStatusChange(status)}>
                      {status}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="tonal" onClick={handleBatchDelete}>
                <Archive className="mr-2 h-4 w-4" /> Archive
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}