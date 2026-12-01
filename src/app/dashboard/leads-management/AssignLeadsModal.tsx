'use client';

import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';

import { leadService } from './leadService';
import { useLeadStore } from './useLeadStore';
import { useToast } from '@/hooks/use-toast';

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

interface FirestoreUser {
  id: string;
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  status?: string;
}

const assignLeadsSchema = z.object({
  agentId: z.string({ required_error: 'Please select a staff member to assign.' }),
});

function getUserDisplayName(u: FirestoreUser): string {
  return u.name ?? u.fullName ?? (`${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.email || "Unknown");
}

function isUserActive(u: FirestoreUser): boolean {
  return u.isActive === true || u.status === "Active" || u.status === "active";
}

export function AssignLeadsModal({
  leadIds,
  isOpen,
  onClose,
}: AssignLeadsModalProps) {
  const [firestoreUsers, setFirestoreUsers] = useState<FirestoreUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { updateLead } = useLeadStore();
  const { toast } = useToast();

  // ── Load real users directly from Firestore ────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    setIsLoadingUsers(true);
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const users = snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreUser));
        setFirestoreUsers(users);
        setIsLoadingUsers(false);
      },
      (err) => {
        console.error("[AssignLeadsModal] Firestore error:", err);
        setIsLoadingUsers(false);
      }
    );
    return () => unsub();
  }, [isOpen]);

  const activeStaff = useMemo(() => {
    return firestoreUsers.filter((u) => isUserActive(u));
  }, [firestoreUsers]);

  const form = useForm<z.infer<typeof assignLeadsSchema>>({
    resolver: zodResolver(assignLeadsSchema),
    defaultValues: {
      agentId: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof assignLeadsSchema>) => {
    try {
      setIsSubmitting(true);
      const selectedUser = activeStaff.find((u) => u.id === values.agentId);
      const staffName = selectedUser ? getUserDisplayName(selectedUser) : "Assigned Staff";

      await leadService.batchAssignLeads(leadIds, values.agentId);

      // Update Zustand store
      leadIds.forEach((id) => {
        updateLead(id, {
          assignedAgentId: values.agentId,
          assignedStaff: selectedUser ? { id: selectedUser.id, name: staffName } : null,
        });
      });

      toast({
        title: "Leads Assigned",
        description: `${leadIds.length} lead(s) assigned to ${staffName}.`,
      });

      onClose();
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Assignment Failed",
        description: "Could not assign leads. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
        <DialogHeader>
          <DialogTitle className="font-bold tracking-tight text-lg">
            Assign Leads
          </DialogTitle>
          <DialogDescription>
            Assign the selected {leadIds.length} lead(s) to a staff member or counselor.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-2">
            <FormField
              control={form.control}
              name="agentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Select Staff / Counselor
                  </FormLabel>
                  {isLoadingUsers ? (
                    <div className="h-11 rounded-xl bg-muted/40 border border-border/40 flex items-center gap-2 px-3 text-sm text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading staff members...
                    </div>
                  ) : activeStaff.length === 0 ? (
                    <div className="h-11 rounded-xl bg-muted/40 border border-border/40 flex items-center px-3 text-sm text-muted-foreground">
                      No active staff members found.
                    </div>
                  ) : (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-11 rounded-xl">
                          <SelectValue placeholder="Select staff member" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="rounded-2xl max-h-60">
                        {activeStaff.map((user) => {
                          const name = getUserDisplayName(user);
                          return (
                            <SelectItem key={user.id} value={user.id} className="rounded-xl">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{name}</span>
                                <span className="text-xs text-muted-foreground capitalize">
                                  • {user.role || "Staff"}
                                </span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  )}
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 sm:gap-0">
              <Button type="button" variant="ghost" onClick={onClose} className="rounded-full font-bold">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || isLoadingUsers || activeStaff.length === 0}
                className="rounded-full bg-primary text-primary-foreground font-bold px-6 shadow-md"
              >
                {isSubmitting ? "Assigning..." : "Confirm Assignment"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
