"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ArrowUpDown, Edit, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ApplicationWithStudentInfo = Application & {
    studentId: string;
    studentName: string;
    studentEmail: string;
};

const statusColors: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
    "Started & Submitted For Options": "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
    Accepted: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
    Rejected: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
};

export const getColumns = (
    onEdit: (application: ApplicationWithStudentInfo) => void,
    onDelete: (application: ApplicationWithStudentInfo) => void
): ColumnDef<ApplicationWithStudentInfo>[] => [
        {
            accessorKey: "studentName",
            header: ({ column }) => (
                <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                    Student
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="font-medium">{row.original.studentName}</div>
            ),
        },
        {
            accessorKey: "university",
            header: "University",
        },
        {
            accessorKey: "program",
            header: "Program",
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status") as string;
                return (
                    <Badge variant="outline" className={cn("font-semibold", statusColors[status] || "bg-gray-100 text-gray-800")}>
                        {status}
                    </Badge>
                );
            },
        },
        {
            accessorKey: "intake",
            header: "Intake",
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const application = row.original;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(application)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => onDelete(application)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];