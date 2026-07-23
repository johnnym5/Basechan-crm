"use client";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { type ApplicationWithStudentInfo } from "./columns";

interface DeleteApplicationDialogProps {
    applications: ApplicationWithStudentInfo[];
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteApplicationDialog({ applications, isOpen, onClose, onConfirm }: DeleteApplicationDialogProps) {
    if (applications.length === 0) return null;

    const isSingle = applications.length === 1;
    const description = isSingle
        ? `This action cannot be undone. This will permanently delete the application for <strong>${applications[0].studentName}</strong> at <strong>${applications[0].university}</strong>.`
        : `This action cannot be undone. This will permanently delete <strong>${applications.length} applications</strong>.`;

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription dangerouslySetInnerHTML={{ __html: description }} />
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}