"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, ArrowUpDown, User, Trash2, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";

export type Document = {
    id: string;
    name: string;
    url: string;
    size: number;
    type: string;
    uploadedAt: Date;
};

export type Note = {
    id: string;
    content: string;
    author: string;
    createdAt: Date;
};

export type Activity = {
    id: string;
    actor: string;
    action: string; // e.g., "status_changed", "note_added", "document_uploaded", "created"
    timestamp: Date;
    details?: {
        from?: string;
        to?: string;
        documentName?: string;
    };
};

export type Lead = {
    id: string;
    name: string;
    firstName?: string;
    lastName?: string;
    email: string;
    mobile?: string;
    birthday?: Date;
    gender?: string;
    country?: string;
    state?: string;
    city?: string;
    highestEducation?: string;
    areaOfInterest?: string;
    testscore?: string;
    destinationCountry?: string;
    comment?: string;
    status: "New" | "Contacted" | "Qualified" | "Unqualified" | "Converted";
    source: string;
    documents?: Document[];
    notes?: Note[];
    activity?: Activity[];
};

export const statusColors: Record<Lead['status'], string> = {
    New: "border-transparent bg-blue-100 text-blue-800 hover:bg-blue-100/80 dark:bg-blue-900/20 dark:text-blue-400",
    Contacted: "border-transparent bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80 dark:bg-yellow-900/20 dark:text-yellow-400",
    Qualified: "border-transparent bg-green-100 text-green-800 hover:bg-green-100/80 dark:bg-green-900/20 dark:text-green-400",
    Unqualified: "border-transparent bg-red-100 text-red-800 hover:bg-red-100/80 dark:bg-red-900/20 dark:text-red-400",
    Converted: "border-transparent bg-purple-100 text-purple-800 hover:bg-purple-100/80 dark:bg-purple-900/20 dark:text-purple-400",
};

export const getColumns = (
    onDelete: (lead: Lead) => void,
    onMarkAs: (lead: Lead, status: Lead['status']) => void
): ColumnDef<Lead>[] => [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
            cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
        },
        {
            accessorKey: "email",
            header: "Email",
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status") as Lead["status"];
                return (
                    <Badge variant="outline" className={cn("font-bold uppercase text-[9px]", statusColors[status])}>
                        {status}
                    </Badge>
                );
            },
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id));
            },
        },
        {
            accessorKey: "source",
            header: "Source",
        },
        {
            id: "actions",
            cell: ({ row }) => {
                const { openModal } = useUIStore.getState();
                const lead = row.original;
                return (
                    <div className="text-right">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openModal('lead-profile', { lead })}>
                                    <User className="mr-2 h-4 w-4" />
                                    View Profile
                                </DropdownMenuItem>
                                {lead.status !== 'Converted' && (
                                    <DropdownMenuItem onClick={() => onMarkAs(lead, 'Converted')}>
                                        <GraduationCap className="mr-2 h-4 w-4" />
                                        Convert to Student
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-destructive" onClick={() => onDelete(lead)}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Lead
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        },
    ];