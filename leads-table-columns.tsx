'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, MoreHorizontal } from 'lucide-react';

import { Lead, LeadStatus } from '@/types/lead';
import { useLeadStore } from '@/stores/useLeadStore';
import { useUIStore } from '@/stores/useUIStore';
import { formatDate, formatPhoneNumber } from '@/lib/formatters';
import { useToast, ToastAction } from '@/components/ui/toast';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

/**
 * A dedicated cell component for inline status updates.
 * It renders a badge that, when clicked, becomes a Select dropdown.
 */
const StatusCell = ({ row }: { row: { original: Lead } }) => {
  const lead = row.original;
  const { updateLeadStatus } = useLeadStore.getState();
  const { openModal } = useUIStore.getState();

  const handleStatusChange = (newStatus: LeadStatus) => {
    if (newStatus === 'Converted') {
      // This would trigger the conversion wizard modal
      openModal('convert-lead', { lead });
      console.log(`Triggering 'convert-lead' modal for lead: ${lead.id}`);
    } else {
      updateLeadStatus(lead.id, newStatus);
    }
  };

  const leadStatuses: LeadStatus[] = [
    'New',
    'Contacted',
    'Qualified',
    'Converted',
    'Lost',
  ];

  const statusColors: Record<LeadStatus, string> = {
    New: 'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-900/50 dark:text-blue-300',
    Contacted:
      'bg-cyan-100 text-cyan-800 hover:bg-cyan-200 dark:bg-cyan-900/50 dark:text-cyan-300',
    Qualified:
      'bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-900/50 dark:text-purple-300',
    Converted:
      'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/50 dark:text-green-300',
    Lost: 'bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-300',
  };

  return (
    <Select value={lead.status} onValueChange={handleStatusChange}>
      <SelectTrigger
        className="w-[120px] border-none !bg-transparent p-0 focus:ring-0 focus:ring-offset-0"
        aria-label="Update status"
      >
        <SelectValue asChild>
          <Badge
            variant="outline"
            className={`cursor-pointer border-0 font-medium ${statusColors[lead.status]}`}
          >
            {lead.status}
          </Badge>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {leadStatuses.map(status => (
          <SelectItem key={status} value={status}>
            {status}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export const leadsTableColumns: ColumnDef<Lead>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={value => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Name
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const lead = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{lead.name}</span>
          <span className="text-sm text-muted-foreground">{lead.email}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: StatusCell,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ row }) => formatPhoneNumber(row.original.phone),
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Date Added
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const lead = row.original;
      const { batchDeleteLeads } = useLeadStore.getState();
      const { openModal } = useUIStore.getState();
      const { toast } = useToast();

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => openModal('student-profile', { lead })}>
              View Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => {
                openModal('confirm-delete', {
                  onConfirm: async () => {
                    const deletedLeads = await batchDeleteLeads([lead.id]);
                    toast({
                      title: 'Lead Deleted',
                      description: `Lead "${lead.name}" has been successfully deleted.`,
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
                  title: 'Delete Lead?',
                  description: `Are you sure you want to delete the lead "${lead.name}"? This action cannot be undone.`,
                });
              }}
            >
              Delete Lead
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
    enableSorting: false,
    enableHiding: false,
  },
];