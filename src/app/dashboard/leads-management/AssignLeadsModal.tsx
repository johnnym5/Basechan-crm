'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';

import { useLeadStore } from '@/stores/useLeadStore';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AssignLeadsModalProps {
  leadIds: string[];
  isOpen: boolean;
  onClose: () => void;
}

// Mock agent data. In a real app, this would come from a user store.
const mockAgents = [
  { id: 'agent-1', name: 'John Doe' },
  { id: 'agent-2', name: 'Jane Smith' },
  { id: 'agent-3', name: 'Peter Jones' },
];

const assignLeadsSchema = z.object({
  agentId: z.string({ required_error: 'Please select an agent to assign.' }),
});

export function AssignLeadsModal({
  leadIds,
  isOpen,
  onClose,
}: AssignLeadsModalProps) {
  const { batchAssignLeads } = useLeadStore();

  const form = useForm<z.infer<typeof assignLeadsSchema>>({
    resolver: zodResolver(assignLeadsSchema),
  });

  const onSubmit = async (values: z.infer<typeof assignLeadsSchema>) => {
    await batchAssignLeads(leadIds, values.agentId);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-medium tracking-tight">
            Assign Leads
          </DialogTitle>
          <DialogDescription>
            Assign the selected {leadIds.length} lead(s) to a specific agent.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 py-4">
            <FormField
              control={form.control}
              name="agentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Agent</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an agent" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {mockAgents.map(agent => (
                        <SelectItem key={agent.id} value={agent.id}>
                          {agent.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                <UserPlus className="mr-2 h-4 w-4" /> Assign Leads
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}