'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';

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

interface AssignApplicationsModalProps {
    applicationIds: string[];
    isOpen: boolean;
    onClose: () => void;
    onAssign: (counselorId: string) => void;
}

// Mock counselor data. In a real app, this would come from a user store/hook.
const mockCounselors = [
    { id: 'counselor-1', name: 'Emily Carter' },
    { id: 'counselor-2', name: 'Michael Chen' },
    { id: 'counselor-3', name: 'Sarah Rodriguez' },
];

const assignApplicationsSchema = z.object({
    counselorId: z.string({ required_error: 'Please select a counselor to assign.' }),
});

export function AssignApplicationsModal({
    applicationIds,
    isOpen,
    onClose,
    onAssign,
}: AssignApplicationsModalProps) {
    const form = useForm<z.infer<typeof assignApplicationsSchema>>({
        resolver: zodResolver(assignApplicationsSchema),
    });

    const onSubmit = async (values: z.infer<typeof assignApplicationsSchema>) => {
        onAssign(values.counselorId);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="font-medium tracking-tight">Assign Applications</DialogTitle>
                    <DialogDescription>Assign the selected {applicationIds.length} application(s) to a specific counselor.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 py-4">
                        <FormField control={form.control} name="counselorId" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Counselor</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Select a counselor" /></SelectTrigger></FormControl>
                                    <SelectContent>{mockCounselors.map(counselor => (<SelectItem key={counselor.id} value={counselor.id}>{counselor.name}</SelectItem>))}</SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}><UserPlus className="mr-2 h-4 w-4" /> Assign Applications</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}