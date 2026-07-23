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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { MoreHorizontal, ArrowUpDown, Edit, Trash2, Check, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Application } from "@/lib/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

export type ApplicationWithStudentInfo = Application & {
    studentId: string;
    studentName: string;
    studentEmail: string;
    assignedCounselorName?: string;
};

export const statusColors: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
    "Started & Submitted For Options": "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
    Accepted: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
    Rejected: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
};

export const getColumns = (
    onEdit: (application: ApplicationWithStudentInfo) => void,
    onDelete: (application: ApplicationWithStudentInfo) => void,
    onStatusUpdate: (studentId: string, applicationId: string, newStatus: string) => void
): ColumnDef<ApplicationWithStudentInfo>[] => [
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
            id: "referenceId",
            header: "ID",
            cell: ({ row }) => {
                const refId = (row.original as any).referenceId || `APP-${row.original.id.slice(0, 5).toUpperCase()}`;
                return (
                    <Badge variant="secondary" className="font-mono text-xs font-bold rounded-lg px-2 py-0.5 bg-muted/60 text-muted-foreground border border-border/40">
                        {refId}
                    </Badge>
                );
            },
        },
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
            accessorKey: "assignedCounselorName",
            header: "Assigned To",
            cell: ({ row }) => {
                const staff = (row.original as any).assignedStaff;
                const counselorName = staff?.name || row.original.assignedCounselorName || null;
                if (!counselorName) return <span className="text-muted-foreground font-mono">—</span>;
                const initials = counselorName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                return (
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-black text-[10px] flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <span className="text-xs font-semibold text-foreground truncate max-w-[120px]">
                            {counselorName}
                        </span>
                    </div>
                );
            },
            filterFn: (row, id, value) => {
                const counselorName = row.getValue(id) as string | undefined;
                if (!Array.isArray(value) || value.length === 0) {
                    return true;
                }
                return value.includes(counselorName || 'unassigned');
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const application = row.original;
                const status = application.status;
                const applicationStatuses = Object.keys(statusColors);

                return (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("font-semibold h-auto py-0.5 px-2", statusColors[status] || "bg-gray-100 text-gray-800")}>
                                {status}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="p-0 w-56" align="start">
                            <Command>
                                <CommandInput placeholder="Change status..." />
                                <CommandList>
                                    <CommandEmpty>No results found.</CommandEmpty>
                                    <CommandGroup>
                                        {applicationStatuses.map((s) => (
                                            <CommandItem
                                                key={s}
                                                onSelect={() => onStatusUpdate(application.studentId, application.id, s)}
                                            >
                                                <Check className={cn("mr-2 h-4 w-4", s === status ? "opacity-100" : "opacity-0")} />
                                                {s}
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                );
            },
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id));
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
                            <DropdownMenuItem asChild>
                                <Link href={`/dashboard/leads-management/profile/?id=${application.studentId}`}>
                                    <User className="mr-2 h-4 w-4" /> View Profile
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onEdit(application)}><Edit className="mr-2 h-4 w-4" /> Edit Application</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => onDelete(application)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];