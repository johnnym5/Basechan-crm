"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { type Lead, type Note } from "@/components/layout/columns";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { getInitials } from "@/lib/utils";
import { Send } from "lucide-react";

const noteSchema = z.object({
    content: z.string().min(1, "Note content cannot be empty."),
});

type NoteFormValues = z.infer<typeof noteSchema>;

interface ProfileNotesViewProps {
    lead: Lead;
    onAddNote: (content: string) => void;
}

export function ProfileNotesView({ lead, onAddNote }: ProfileNotesViewProps) {
    const { profile } = useAuth();

    const form = useForm<NoteFormValues>({
        resolver: zodResolver(noteSchema),
        defaultValues: {
            content: "",
        },
    });

    const onSubmit = (data: NoteFormValues) => {
        onAddNote(data.content);
        form.reset();
    };

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b border-outline-variant">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-4">
                        <Avatar className="h-9 w-9 mt-1"><AvatarFallback>{getInitials(profile?.fullName || "U")}</AvatarFallback></Avatar>
                        <div className="flex-1">
                            <FormField control={form.control} name="content" render={({ field }) => (
                                <FormItem>
                                    <FormControl><Textarea placeholder={`Add a note for ${lead.name}...`} className="bg-surface-container-lowest" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <Button type="submit" size="icon" className="rounded-full h-9 w-9 mt-1" disabled={form.formState.isSubmitting}><Send className="h-4 w-4" /></Button>
                    </form>
                </Form>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
                {lead.notes && lead.notes.length > 0 ? (
                    lead.notes.slice().sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).map((note) => (
                        <div key={note.id} className="flex items-start gap-4">
                            <Avatar className="h-9 w-9"><AvatarFallback>{getInitials(note.author)}</AvatarFallback></Avatar>
                            <div className="flex-1 bg-surface-container-lowest p-3 rounded-xl rounded-tl-none">
                                <div className="flex items-center justify-between mb-1">
                                    <p className="text-sm font-bold">{note.author}</p>
                                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(note.createdAt, { addSuffix: true })}</p>
                                </div>
                                <p className="text-sm text-foreground/90 whitespace-pre-wrap">{note.content}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-16 text-muted-foreground"><p className="font-medium">No notes yet</p><p className="text-sm mt-1">Be the first to add a note for this lead.</p></div>
                )}
            </div>
        </div>
    );
}